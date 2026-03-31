// ─────────────────────────────────────────────────────────
// Voice Assistant Route  (routes/voice.js)
// ─────────────────────────────────────────────────────────
// Receives audio from the frontend, sends it to AWS
// Transcribe for speech-to-text, then parses the text
// into an inventory command and executes it.
// Also supports Amazon Polly text-to-speech.
// ─────────────────────────────────────────────────────────

const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const fs      = require('fs');
const path    = require('path');

const { TranscribeStreamingClient, StartStreamTranscriptionCommand } = require('@aws-sdk/client-transcribe-streaming');
const { PollyClient, SynthesizeSpeechCommand } = require('@aws-sdk/client-polly');
const { parseVoiceCommand, executeCommand } = require('../helpers/commandParser');
const { createInventoryVocabulary, checkVocabularyStatus } = require('../helpers/customVocabulary');

// ── Multer config — store audio in /tmp ──────────────────
const upload = multer({
  dest: path.join(__dirname, '..', 'tmp'),
  limits: { fileSize: 10 * 1024 * 1024 },    // 10 MB max
});

// ── AWS clients ──────────────────────────────────────────
const awsCredentials = {
  accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
};

const transcribeClient = new TranscribeStreamingClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: awsCredentials,
});

const pollyClient = new PollyClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: awsCredentials,
});

// Initialize custom vocabulary on startup
let customVocabularyName = null;
(async () => {
  try {
    customVocabularyName = await createInventoryVocabulary();
    if (customVocabularyName) {
      console.log('🎯 Custom vocabulary initialized for better recognition');
    }
  } catch (err) {
    console.log('⚠️  Custom vocabulary not available, using default recognition');
  }
})();

// ────────────────────────────────────────────────────────
// Helper: create an async iterable of audio chunks
// ────────────────────────────────────────────────────────
function createAudioStream(filePath) {
  const audioData = fs.readFileSync(filePath);
  const chunkSize = 1024; // Smaller chunks for better streaming
  const chunks    = [];

  for (let i = 0; i < audioData.length; i += chunkSize) {
    chunks.push(audioData.slice(i, i + chunkSize));
  }

  return {
    [Symbol.asyncIterator]: async function* () {
      for (const chunk of chunks) {
        yield { AudioEvent: { AudioChunk: chunk } };
        // Small delay to prevent overwhelming the stream
        await new Promise(resolve => setTimeout(resolve, 10));
      }
    },
  };
}

// ────────────────────────────────────────────────────────
// POST /voice/transcribe
// ────────────────────────────────────────────────────────
router.post('/transcribe', upload.single('audio'), async (req, res) => {
  let tmpPath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    tmpPath = req.file.path;
    console.log('🎤 Audio received:', req.file.originalname, `(${(req.file.size / 1024).toFixed(1)} KB)`);

    // ── Transcribe with AWS ──────────────────────────────
    const audioStream = createAudioStream(tmpPath);

    // Simplified command without problematic parameters
    const command = new StartStreamTranscriptionCommand({
      LanguageCode:         'en-US',
      MediaEncoding:        'pcm',
      MediaSampleRateHertz: 16000,
      AudioStream:          audioStream,
      // Remove problematic parameters that cause validation errors
      ShowSpeakerLabel: false,
      EnablePartialResultsStabilization: true,
      PartialResultsStability: 'medium',
    });

    console.log('🔄 Starting transcription...');
    const response = await transcribeClient.send(command);

    // Collect transcript from stream
    let transcript = '';
    for await (const event of response.TranscriptResultStream) {
      if (event.TranscriptEvent) {
        const results = event.TranscriptEvent.Transcript.Results;
        for (const result of results) {
          if (!result.IsPartial && result.Alternatives.length > 0) {
            transcript += result.Alternatives[0].Transcript + ' ';
          }
        }
      }
    }

    transcript = transcript.trim();
    console.log('📝 Transcript:', transcript);

    if (!transcript) {
      return res.json({
        success: true,
        transcript: '',
        message:    'Could not understand the audio. Please try again.',
        action:     null,
      });
    }

    // ── Parse command & execute ──────────────────────────
    const parsed = parseVoiceCommand(transcript);
    let result   = null;

    if (parsed.action !== 'unknown') {
      result = await executeCommand(parsed);
    }

    return res.json({
      success:    true,
      transcript,
      command:    parsed,
      result,
    });

  } catch (err) {
    console.error('❌ Voice processing error:', err);
    console.error('Error details:', {
      message: err.message,
      code: err.code,
      statusCode: err.$metadata?.httpStatusCode,
      requestId: err.$metadata?.requestId,
    });
    
    return res.status(500).json({
      error:   'Voice processing failed',
      details: err.message,
      code: err.code || 'UNKNOWN_ERROR',
    });
  } finally {
    // Clean up temp file
    if (tmpPath && fs.existsSync(tmpPath)) {
      fs.unlinkSync(tmpPath);
    }
  }
});

// ────────────────────────────────────────────────────────
// POST /voice/command   (text-based — for testing / demo)
// ────────────────────────────────────────────────────────
router.post('/command', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'No text provided' });

    console.log('💬 Text command:', text);
    const parsed = parseVoiceCommand(text);
    let result   = null;

    if (parsed.action !== 'unknown') {
      result = await executeCommand(parsed);
    }

    return res.json({
      success:    true,
      transcript: text,
      command:    parsed,
      result,
    });

  } catch (err) {
    console.error('❌ Command processing error:', err);
    return res.status(500).json({
      error:   'Command processing failed',
      details: err.message,
    });
  }
});

// ────────────────────────────────────────────────────────
// POST /voice/speak   (Amazon Polly text-to-speech)
// ────────────────────────────────────────────────────────
router.post('/speak', async (req, res) => {
  try {
    const { text, voice } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'No text provided' });
    }

    // Truncate to Polly's 3000 char limit
    const cleanText = text.slice(0, 3000);
    const voiceId   = voice || 'Joanna';

    console.log('🔊 Polly speaking:', cleanText.slice(0, 80) + (cleanText.length > 80 ? '…' : ''));

    // Try neural first, fall back to standard if not supported in this region
    let response;
    try {
      response = await pollyClient.send(new SynthesizeSpeechCommand({
        Text: cleanText, OutputFormat: 'mp3', VoiceId: voiceId,
        Engine: 'neural', TextType: 'text',
      }));
    } catch (neuralErr) {
      console.log('⚠️  Neural engine unavailable, falling back to standard');
      response = await pollyClient.send(new SynthesizeSpeechCommand({
        Text: cleanText, OutputFormat: 'mp3', VoiceId: voiceId,
        Engine: 'standard', TextType: 'text',
      }));
    }

    // Convert the stream to a buffer
    const chunks = [];
    for await (const chunk of response.AudioStream) {
      chunks.push(chunk);
    }
    const audioBuffer = Buffer.concat(chunks);

    res.set({
      'Content-Type':   'audio/mpeg',
      'Content-Length':  audioBuffer.length,
      'Cache-Control':  'no-cache',
    });

    return res.send(audioBuffer);

  } catch (err) {
    console.error('❌ Polly error:', err);

    // If Polly fails (wrong region, no permissions etc.) return JSON error
    return res.status(500).json({
      error:   'Text-to-speech failed',
      details: err.message,
    });
  }
});

// ────────────────────────────────────────────────────────
// GET /voice/voices  (list available Polly voices)
// ────────────────────────────────────────────────────────
router.get('/voices', (_req, res) => {
  // Return a curated list of popular Polly voices
  const voices = [
    { id: 'Joanna',  name: 'Joanna',  gender: 'Female', accent: 'US English' },
    { id: 'Matthew', name: 'Matthew', gender: 'Male',   accent: 'US English' },
    { id: 'Amy',     name: 'Amy',     gender: 'Female', accent: 'British' },
    { id: 'Brian',   name: 'Brian',   gender: 'Male',   accent: 'British' },
    { id: 'Kajal',   name: 'Kajal',   gender: 'Female', accent: 'Indian English' },
    { id: 'Aditi',   name: 'Aditi',   gender: 'Female', accent: 'Indian English' },
    { id: 'Ivy',     name: 'Ivy',     gender: 'Female', accent: 'US English' },
    { id: 'Kendra',  name: 'Kendra',  gender: 'Female', accent: 'US English' },
  ];
  res.json({ voices });
});

// ────────────────────────────────────────────────────────
// GET /voice/config  (voice configuration info)
// ────────────────────────────────────────────────────────
router.get('/config', async (_req, res) => {
  try {
    // Check if custom vocabulary is available
    let vocabularyStatus = 'NOT_AVAILABLE';
    if (customVocabularyName) {
      vocabularyStatus = await checkVocabularyStatus(customVocabularyName);
    }

    res.json({
      region: process.env.AWS_REGION || 'us-east-1',
      customVocabulary: {
        name: customVocabularyName,
        status: vocabularyStatus,
      },
      transcribeSettings: {
        languageCode: 'en-US',
        sampleRate: 16000,
        encoding: 'pcm',
        partialResultsStabilization: true,
      },
      tips: [
        'Speak clearly and at a normal pace',
        'Minimize background noise',
        'Use specific material names when possible',
        'Try the "test microphone" command to verify audio quality',
        'Hold the microphone button while speaking',
      ],
    });
  } catch (err) {
    console.error('❌ Config error:', err);
    res.status(500).json({ error: 'Failed to get voice configuration' });
  }
});

module.exports = router;
