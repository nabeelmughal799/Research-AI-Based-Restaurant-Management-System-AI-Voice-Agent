import React, { useState, useRef } from 'react';
import './AIAgentWidget.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function AIAgentWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isVoiceProcessing, setIsVoiceProcessing] = useState(false);
  const [voiceSessionId, setVoiceSessionId] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [voiceAgentText, setVoiceAgentText] = useState('');
  const [voiceAudioUrl, setVoiceAudioUrl] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const base64ToBlob = (base64, mimeType = 'audio/mpeg') => {
    const byteCharacters = atob(base64);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i += 1) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }

    return new Blob(byteArrays, { type: mimeType });
  };

  const blobToBase64 = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          const base64String = reader.result.split(',')[1];
          resolve(base64String);
        } else {
          reject(new Error('Unable to convert audio blob to Base64.'));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

  const playResponseAudio = async (audioBase64, audioMime = 'audio/mpeg') => {
    if (!audioBase64) return;
    try {
      const audioBlob = base64ToBlob(audioBase64, audioMime);
      const url = URL.createObjectURL(audioBlob);
      setVoiceAudioUrl(url);
      const audio = new Audio(url);
      await audio.play();
    } catch (err) {
      console.warn('Voice playback failed', err);
    }
  };

  const sendVoiceAgentPayload = async (audioBase64, mimeType) => {
    setIsVoiceProcessing(true);
    setVoiceError('');
    setVoiceTranscript('');
    setVoiceAgentText('');

    try {
      const response = await fetch(`${API_BASE}/orders/voice-agent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: voiceSessionId,
          audioBase64,
          mimeType,
          provider: 'groq',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.errors?.join(', ') || data.message || 'Voice agent request failed');
      }

      setVoiceSessionId(data.sessionId || voiceSessionId);
      setVoiceTranscript(data.transcript || '');
      setVoiceAgentText(data.agentText || data.ai_response || '');

      if (data.orderConfirmed === true) {
        alert(`Order placed successfully!\nYour Order ID: ${data.orderId || 'N/A'}`);
      }

      if (data.audioBase64) {
        await playResponseAudio(data.audioBase64, data.audioMimeType || 'audio/mpeg');
      } else if (data.audio_url) {
        setVoiceAudioUrl(data.audio_url);
        const audio = new Audio(data.audio_url);
        audio.play().catch(() => {});
      }

      if (data.errors?.length) {
        setVoiceError(data.errors.join(' | '));
      }
    } catch (error) {
      setVoiceError(error?.message || 'Voice agent failed. Please try again.');
    } finally {
      setIsVoiceProcessing(false);
    }
  };

  const stopVoiceRecording = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    setIsVoiceRecording(false);
  };

  const startVoiceRecording = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setVoiceError('Microphone access is not supported by this browser.');
      setIsOpen(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorderOptions = { mimeType: 'audio/webm;codecs=opus' };
      const recorder = MediaRecorder.isTypeSupported(recorderOptions.mimeType)
        ? new MediaRecorder(stream, recorderOptions)
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data?.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const recordedChunks = audioChunksRef.current.filter((chunk) => chunk && chunk.size > 0);
        const blob = new Blob(recordedChunks, { type: recorder.mimeType || 'audio/webm' });

        if (!blob.size) {
          setVoiceError('No audio was captured. Please speak clearly into the microphone.');
          stream.getTracks().forEach((track) => track.stop());
          audioChunksRef.current = [];
          return;
        }

        try {
          const base64String = await blobToBase64(blob);
          await sendVoiceAgentPayload(base64String, blob.type || 'audio/webm;codecs=opus');
        } catch (error) {
          setVoiceError('Failed to process audio. Please retry.');
          console.error(error);
        }

        stream.getTracks().forEach((track) => track.stop());
        audioChunksRef.current = [];
      };

      recorder.start();
      setIsVoiceRecording(true);
      setIsOpen(true);
      setVoiceError('');
    } catch (error) {
      setVoiceError('Unable to access microphone. Please allow microphone permissions.');
      setIsOpen(true);
      console.error(error);
    }
  };

  const handleVoiceButtonClick = () => {
    if (isVoiceRecording) {
      stopVoiceRecording();
    } else {
      startVoiceRecording();
    }
  };

  const toggleOpen = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <div className="persistent-ai-widget" aria-label="AI Order Assistant">
      {/* Expanded Assistant Bubble */}
      {isOpen && (
        <div className="ai-widget-bubble">
          <div className="ai-widget-header">
            <div className="d-flex align-items-center gap-2">
              <span className="ai-status-dot" />
              <strong>Baithak AI Voice Agent</strong>
            </div>
            <button
              type="button"
              className="ai-widget-close"
              onClick={toggleOpen}
              aria-label="Close assistant panel"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>

          <div className="ai-widget-body">
            <div className="voice-agent-status">
              {isVoiceProcessing && <span className="voice-agent-pulse">Processing voice...</span>}
              {!isVoiceProcessing && isVoiceRecording && (
                <span className="voice-agent-pulse recording-pulse">Listening... Speak now</span>
              )}
              {!isVoiceProcessing && !isVoiceRecording && (
                <span>Tap the microphone button to place or customize your order by voice.</span>
              )}
            </div>

            {voiceTranscript && (
              <div className="voice-agent-text-block user-msg">
                <strong>You:</strong>
                <p>{voiceTranscript}</p>
              </div>
            )}

            {voiceAgentText && (
              <div className="voice-agent-text-block agent-msg">
                <strong>Agent:</strong>
                <p>{voiceAgentText}</p>
              </div>
            )}

            {voiceError && (
              <div className="voice-agent-error">
                <i className="bi bi-exclamation-circle me-1" />
                <span>{voiceError}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Control Buttons */}
      <div className="ai-widget-controls">
        <button
          type="button"
          className={`ai-widget-btn ${isVoiceRecording ? 'recording' : ''}`}
          onClick={handleVoiceButtonClick}
          aria-label={isVoiceRecording ? 'Stop Recording' : 'Call AI Order Agent'}
        >
          <span className="ai-mic-icon">
            <i className={`bi ${isVoiceRecording ? 'bi-mic-mute-fill' : 'bi-mic-fill'}`} />
          </span>
          <span className="ai-btn-text">
            {isVoiceRecording ? 'Stop Recording' : 'AI Order Agent'}
          </span>
        </button>

        {!isOpen && (voiceTranscript || voiceAgentText || voiceError) && (
          <button
            type="button"
            className="ai-widget-toggle-btn"
            onClick={toggleOpen}
            aria-label="View AI chat responses"
          >
            <i className="bi bi-chat-dots-fill" />
          </button>
        )}
      </div>
    </div>
  );
}

export default AIAgentWidget;
