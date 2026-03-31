// ─────────────────────────────────────────────────────────
// Voice Assistant Component  (components/VoiceAssistant.jsx)
// ─────────────────────────────────────────────────────────
// Lets the user speak or type commands to manage inventory.
// • Hold the mic button to record → sends to AWS Transcribe
// • Or type a command in the text box
// • Responses are spoken back via Amazon Polly (toggle-able)
// ─────────────────────────────────────────────────────────

import { useState, useRef, useEffect } from 'react';
import {
  FaMicrophone,
  FaPaperPlane,
  FaBoxOpen,
  FaSearch,
  FaClipboardList,
  FaExclamationTriangle,
  FaChartPie,
  FaTrash,
  FaEdit,
  FaQuestionCircle,
  FaRobot,
  FaUser,
  FaVolumeUp,
  FaVolumeMute,
} from 'react-icons/fa';
import { sendVoiceAudio, sendTextCommand, speakText, getPollyVoices } from '../services/api';

// ── Map action types to icons ────────────────────────────
const ACTION_ICONS = {
  add:       <FaBoxOpen />,
  search:    <FaSearch />,
  list:      <FaClipboardList />,
  low_stock: <FaExclamationTriangle />,
  summary:   <FaChartPie />,
  update:    <FaEdit />,
  delete:    <FaTrash />,
  unknown:   <FaQuestionCircle />,
};

function VoiceAssistant({ onInventoryChange }) {
  const [isRecording, setIsRecording]   = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [textInput, setTextInput]       = useState('');
  const [conversation, setConversation] = useState([]);
  const [audioLevel, setAudioLevel]     = useState(0);

  // ── Polly state ────────────────────────────────────────
  const [speakerOn, setSpeakerOn]       = useState(true);
  const [isSpeaking, setIsSpeaking]     = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('Joanna');
  const [voices, setVoices]             = useState([]);
  const currentAudio = useRef(null);

  const mediaRecorder = useRef(null);
  const audioChunks   = useRef([]);
  const analyser      = useRef(null);
  const animFrame     = useRef(null);
  const chatEndRef    = useRef(null);
  const audioCtxRef   = useRef(null);
  const processorRef  = useRef(null);
  const streamRef     = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation]);

  // ── Load Polly voices ──────────────────────────────────
  useEffect(() => {
    getPollyVoices()
      .then((res) => setVoices(res.data.voices || []))
      .catch(() => {
        // Fallback list if endpoint not available yet
        setVoices([
          { id: 'Joanna',  name: 'Joanna',  gender: 'Female', accent: 'US English' },
          { id: 'Matthew', name: 'Matthew', gender: 'Male',   accent: 'US English' },
          { id: 'Amy',     name: 'Amy',     gender: 'Female', accent: 'British' },
        ]);
      });
  }, []);

  // ── Welcome message ────────────────────────────────────
  useEffect(() => {
    setConversation([
      {
        role: 'assistant',
        text: '👋 Hi! I\'m your AI inventory assistant. You can **speak** or **type** commands like:\n\n' +
              '• "Add 50 steel pipes"\n' +
              '• "How many cement bags do we have?"\n' +
              '• "Show low stock"\n' +
              '• "Give me a summary"\n' +
              '• "Delete steel pipes"\n\n' +
              '💡 **Tip**: For better voice recognition, speak clearly and avoid background noise. Try saying "test microphone" to check your audio quality.',
        timestamp: new Date(),
      },
    ]);
  }, []);

  // ── Start recording (raw PCM for AWS Transcribe) ───────
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { 
          sampleRate: 16000, 
          channelCount: 1, 
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          // Additional constraints for better quality
          sampleSize: 16,
          latency: 0.1,
        },
      });
      streamRef.current = stream;

      const audioCtx = new AudioContext({ sampleRate: 16000 });
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);

      // Analyser for visual feedback
      analyser.current = audioCtx.createAnalyser();
      analyser.current.fftSize = 256;
      source.connect(analyser.current);
      updateAudioLevel();

      // ScriptProcessor captures raw PCM float32 samples
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;
      audioChunks.current = [];

      processor.onaudioprocess = (e) => {
        const float32 = e.inputBuffer.getChannelData(0);
        
        // Apply simple noise gate to reduce background noise
        const threshold = 0.01; // Adjust based on environment
        const processedFloat32 = new Float32Array(float32.length);
        
        for (let i = 0; i < float32.length; i++) {
          processedFloat32[i] = Math.abs(float32[i]) > threshold ? float32[i] : 0;
        }
        
        // Convert Float32 → Int16 PCM with better precision
        const int16 = new Int16Array(processedFloat32.length);
        for (let i = 0; i < processedFloat32.length; i++) {
          const s = Math.max(-1, Math.min(1, processedFloat32[i]));
          int16[i] = s < 0 ? Math.floor(s * 0x8000) : Math.floor(s * 0x7FFF);
        }
        audioChunks.current.push(new Uint8Array(int16.buffer));
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);

      setIsRecording(true);
    } catch (err) {
      console.error('Mic error:', err);
      addMessage('assistant', '❌ Could not access your microphone. Please allow mic access and try again.');
    }
  };

  // ── Stop recording ─────────────────────────────────────
  const stopRecording = async () => {
    setIsRecording(false);

    // Stop processor & stream
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    cancelAnimationFrame(animFrame.current);
    setAudioLevel(0);

    if (audioChunks.current.length > 0) {
      // Merge all PCM chunks into one blob
      const totalLen = audioChunks.current.reduce((a, c) => a + c.length, 0);
      const merged = new Uint8Array(totalLen);
      let offset = 0;
      for (const chunk of audioChunks.current) {
        merged.set(chunk, offset);
        offset += chunk.length;
      }
      const pcmBlob = new Blob([merged], { type: 'audio/pcm' });
      await processAudio(pcmBlob);
    }

    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
  };

  // ── Audio level visualiser ─────────────────────────────
  const updateAudioLevel = () => {
    if (!analyser.current) return;
    const data = new Uint8Array(analyser.current.frequencyBinCount);
    analyser.current.getByteFrequencyData(data);
    const avg = data.reduce((a, b) => a + b, 0) / data.length;
    setAudioLevel(avg / 128); // normalise 0-2
    animFrame.current = requestAnimationFrame(updateAudioLevel);
  };

  // ── Process recorded audio ─────────────────────────────
  const processAudio = async (blob) => {
    setIsProcessing(true);
    addMessage('user', '🎤 (Voice command)');

    try {
      const formData = new FormData();
      formData.append('audio', blob, 'recording.pcm');

      const res = await sendVoiceAudio(formData);
      handleResponse(res.data);
    } catch (err) {
      console.error('Voice API error:', err);
      addMessage(
        'assistant',
        '❌ Voice processing failed. Make sure your AWS credentials are configured in the backend `.env` file. You can also type commands below!'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // ── Process text command ───────────────────────────────
  const handleTextSubmit = async (e) => {
    e.preventDefault();
    const text = textInput.trim();
    if (!text) return;

    addMessage('user', text);
    setTextInput('');
    setIsProcessing(true);

    try {
      const res = await sendTextCommand(text);
      handleResponse(res.data);
    } catch (err) {
      console.error('Command API error:', err);
      addMessage('assistant', '❌ Could not process command. Is the backend running?');
    } finally {
      setIsProcessing(false);
    }
  };

  // ── Handle response from backend ──────────────────────
  const handleResponse = (data) => {
    if (data.transcript && data.transcript !== '🎤 (Voice command)') {
      // Show what Transcribe heard (for voice commands)
      addMessage('assistant', `🎯 I heard: "${data.transcript}"`);
    }

    if (!data.command || data.command.action === 'unknown') {
      const msg = data.command?.message || data.message || 'I didn\'t understand that.';
      addMessage('assistant', msg);
      pollySpeak(msg);
      return;
    }

    const { command, result } = data;
    let text = result?.message || 'Done!';

    // Handle special test command
    if (command.action === 'test_microphone') {
      text = '🎤 Microphone test successful! Your audio quality sounds good. You can now use voice commands confidently.';
      addMessage('assistant', text);
      pollySpeak(text);
      return;
    }

    // If it was an add/update/delete, notify parent to refresh
    if (['add', 'update', 'delete'].includes(command.action)) {
      onInventoryChange?.();
    }

    addMessage('assistant', text, command.action, result);
    pollySpeak(text);
  };

  // ── Polly: speak text aloud ────────────────────────────
  const pollySpeak = async (text) => {
    if (!speakerOn || !text) return;

    // Stop any currently playing audio
    if (currentAudio.current) {
      currentAudio.current.pause();
      currentAudio.current = null;
    }

    try {
      setIsSpeaking(true);
      // Strip emojis / markdown for cleaner speech
      const cleanText = text
        .replace(/[^\w\s.,!?;:'"()-]/g, '')
        .replace(/\*\*/g, '')
        .trim();

      if (!cleanText) { setIsSpeaking(false); return; }

      const res = await speakText(cleanText, selectedVoice);
      const audioBlob = res.data;
      const audioUrl  = URL.createObjectURL(audioBlob);
      const audio     = new Audio(audioUrl);
      currentAudio.current = audio;

      audio.onended = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl);
        currentAudio.current = null;
      };
      audio.onerror = () => {
        setIsSpeaking(false);
        URL.revokeObjectURL(audioUrl);
        currentAudio.current = null;
      };

      await audio.play();
    } catch (err) {
      console.error('Polly playback error:', err);
      setIsSpeaking(false);
    }
  };

  // ── Stop speaking ──────────────────────────────────────
  const stopSpeaking = () => {
    if (currentAudio.current) {
      currentAudio.current.pause();
      currentAudio.current = null;
    }
    setIsSpeaking(false);
  };

  // ── Add message to conversation ────────────────────────
  const addMessage = (role, text, action, data) => {
    setConversation((prev) => [
      ...prev,
      { role, text, action, data, timestamp: new Date() },
    ]);
  };

  // ── Suggested quick commands ───────────────────────────
  const quickCommands = [
    { label: '🎤 Test mic',     cmd: 'test microphone' },
    { label: '📋 List all',    cmd: 'Show all materials' },
    { label: '🚨 Low stock',   cmd: 'Show low stock' },
    { label: '📊 Summary',     cmd: 'Show summary' },
  ];

  const handleQuickCommand = (cmd) => {
    setTextInput(cmd);
  };

  return (
    <div className="voice-assistant">
      {/* ── Header ── */}
      <div className="va-header">
        <div className="va-header-icon"><FaRobot /></div>
        <div>
          <h3>AI Voice Assistant</h3>
          <p>Speak or type to manage your inventory</p>
        </div>

        {/* ── Speaker controls ── */}
        <div className="va-speaker-controls">
          <select
            className="va-voice-select"
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            title="Polly voice"
          >
            {voices.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.gender} · {v.accent})
              </option>
            ))}
          </select>

          <button
            className={`va-speaker-btn ${speakerOn ? 'on' : 'off'} ${isSpeaking ? 'speaking' : ''}`}
            onClick={() => {
              if (isSpeaking) stopSpeaking();
              setSpeakerOn(!speakerOn);
            }}
            title={speakerOn ? 'Mute voice responses' : 'Enable voice responses'}
          >
            {speakerOn ? <FaVolumeUp /> : <FaVolumeMute />}
          </button>
        </div>

        <div className={`va-status ${isRecording ? 'recording' : isSpeaking ? 'speaking' : isProcessing ? 'processing' : 'idle'}`}>
          <span className="va-status-dot" />
          {isRecording ? 'Listening…' : isSpeaking ? 'Speaking…' : isProcessing ? 'Processing…' : 'Ready'}
        </div>
      </div>

      {/* ── Chat Area ── */}
      <div className="va-chat">
        {conversation.map((msg, i) => (
          <div key={i} className={`va-message va-message--${msg.role}`}>
            <div className="va-avatar">
              {msg.role === 'assistant' ? <FaRobot /> : <FaUser />}
            </div>
            <div className="va-bubble">
              {msg.action && (
                <span className="va-action-badge">
                  {ACTION_ICONS[msg.action]} {msg.action.replace('_', ' ')}
                </span>
              )}
              <p>{msg.text}</p>

              {/* Show material results as mini-table */}
              {msg.data?.materials && msg.data.materials.length > 0 && (
                <div className="va-result-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Qty</th>
                        <th>Min</th>
                      </tr>
                    </thead>
                    <tbody>
                      {msg.data.materials.slice(0, 8).map((m) => (
                        <tr key={m.id}>
                          <td>{m.name}</td>
                          <td>{m.category}</td>
                          <td className={m.quantity <= m.min_stock ? 'low' : ''}>{m.quantity}</td>
                          <td>{m.min_stock}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {msg.data.materials.length > 8 && (
                    <p className="va-more">…and {msg.data.materials.length - 8} more</p>
                  )}
                </div>
              )}

              {/* Show summary stats */}
              {msg.data?.stats && (
                <div className="va-stats-row">
                  <div className="va-stat"><strong>{msg.data.stats.totalMaterials}</strong><span>Materials</span></div>
                  <div className="va-stat"><strong>{msg.data.stats.totalQuantity}</strong><span>Total Qty</span></div>
                  <div className="va-stat"><strong>{msg.data.stats.categories}</strong><span>Categories</span></div>
                  <div className="va-stat"><strong>{msg.data.stats.lowStockAlerts}</strong><span>Low Stock</span></div>
                </div>
              )}

              <span className="va-time">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="va-message va-message--assistant">
            <div className="va-avatar"><FaRobot /></div>
            <div className="va-bubble va-typing">
              <span /><span /><span />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* ── Quick Commands ── */}
      <div className="va-quick">
        {quickCommands.map((q) => (
          <button key={q.cmd} className="va-quick-btn" onClick={() => handleQuickCommand(q.cmd)}>
            {q.label}
          </button>
        ))}
      </div>

      {/* ── Input Area ── */}
      <div className="va-input-area">
        <button
          className={`va-mic-btn ${isRecording ? 'active' : ''}`}
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onMouseLeave={isRecording ? stopRecording : undefined}
          onTouchStart={startRecording}
          onTouchEnd={stopRecording}
          disabled={isProcessing}
          title="Hold to record"
        >
          <FaMicrophone />
          {isRecording && (
            <span
              className="va-mic-ring"
              style={{ transform: `scale(${1 + audioLevel * 0.4})` }}
            />
          )}
        </button>

        <form className="va-text-form" onSubmit={handleTextSubmit}>
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder='Try "Add 50 steel pipes" or "Show summary"…'
            disabled={isProcessing || isRecording}
          />
          <button type="submit" disabled={!textInput.trim() || isProcessing} className="va-send-btn">
            <FaPaperPlane />
          </button>
        </form>
      </div>
    </div>
  );
}

export default VoiceAssistant;
