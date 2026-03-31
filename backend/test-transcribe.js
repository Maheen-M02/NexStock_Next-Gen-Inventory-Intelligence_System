// ─────────────────────────────────────────────────────────
// Test AWS Transcribe Streaming directly
// ─────────────────────────────────────────────────────────

require('dotenv').config();
const { TranscribeStreamingClient, StartStreamTranscriptionCommand } = require('@aws-sdk/client-transcribe-streaming');
const fs = require('fs');

// Try different region - Transcribe Streaming might not be available in ap-south-1
const region = 'us-east-1'; // Change to a region that definitely supports streaming

const transcribeClient = new TranscribeStreamingClient({
  region: region,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

// Create a simple test audio stream
function createTestAudioStream() {
  // Create a simple PCM audio buffer (silence)
  const sampleRate = 16000;
  const duration = 1; // 1 second
  const samples = sampleRate * duration;
  const buffer = Buffer.alloc(samples * 2); // 16-bit samples
  
  // Fill with a simple tone (optional)
  for (let i = 0; i < samples; i++) {
    const sample = Math.sin(2 * Math.PI * 440 * i / sampleRate) * 0.1; // 440Hz tone at low volume
    const intSample = Math.floor(sample * 32767);
    buffer.writeInt16LE(intSample, i * 2);
  }
  
  const chunkSize = 1024;
  const chunks = [];
  
  for (let i = 0; i < buffer.length; i += chunkSize) {
    chunks.push(buffer.slice(i, i + chunkSize));
  }
  
  return {
    [Symbol.asyncIterator]: async function* () {
      for (const chunk of chunks) {
        yield { AudioEvent: { AudioChunk: chunk } };
        await new Promise(resolve => setTimeout(resolve, 50)); // Small delay
      }
    },
  };
}

async function testTranscribe() {
  try {
    console.log(`🧪 Testing AWS Transcribe Streaming in region: ${region}...`);
    
    const audioStream = createTestAudioStream();
    
    const command = new StartStreamTranscriptionCommand({
      LanguageCode: 'en-US',
      MediaEncoding: 'pcm',
      MediaSampleRateHertz: 16000,
      AudioStream: audioStream,
      // Remove the NumberOfChannels parameter - it's causing the validation error
      ShowSpeakerLabel: false,
    });
    
    console.log('📡 Sending test audio to AWS Transcribe...');
    const response = await transcribeClient.send(command);
    
    console.log('✅ Connection successful! Listening for results...');
    
    let transcript = '';
    for await (const event of response.TranscriptResultStream) {
      if (event.TranscriptEvent) {
        console.log('📝 Received transcript event');
        const results = event.TranscriptEvent.Transcript.Results;
        for (const result of results) {
          if (!result.IsPartial && result.Alternatives.length > 0) {
            transcript += result.Alternatives[0].Transcript + ' ';
          }
        }
      }
    }
    
    console.log('🎯 Final transcript:', transcript || '(no speech detected - this is expected for test tone)');
    console.log(`✅ AWS Transcribe Streaming is working correctly in ${region}!`);
    console.log(`💡 Update your .env file to use AWS_REGION=${region} for voice features.`);
    
  } catch (err) {
    console.error('❌ AWS Transcribe test failed:');
    console.error('Error message:', err.message);
    console.error('Error code:', err.code);
    console.error('Status code:', err.$metadata?.httpStatusCode);
    console.error('Request ID:', err.$metadata?.requestId);
    
    if (err.code === 'UnrecognizedClientException') {
      console.log('\n💡 This error suggests invalid AWS credentials.');
      console.log('Please check your AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY in .env');
    } else if (err.code === 'AccessDeniedException') {
      console.log('\n💡 This error suggests insufficient permissions.');
      console.log('Please ensure your AWS user has TranscribeStreamingFullAccess policy.');
    } else if (err.message.includes('region')) {
      console.log('\n💡 This might be a region issue.');
      console.log('Try changing AWS_REGION to us-east-1 or us-west-2 in your .env file.');
    }
  }
}

testTranscribe();