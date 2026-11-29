'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Check, X, Sparkles, Volume2, AlertCircle, Play, Info } from 'lucide-react';
import { api } from '../../lib/api';
import { SUPPORTED_LANGUAGES } from '../../types';

interface VoiceDictationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertText: (text: string) => void;
}

export const VoiceDictationModal: React.FC<VoiceDictationModalProps> = ({
  isOpen,
  onClose,
  onInsertText
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [language, setLanguage] = useState('hi');
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isFormatting, setIsFormatting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Select language and click the microphone to dictate');
  const [isSpeechSupported, setIsSpeechSupported] = useState(true);
  const [isSimulating, setIsSimulating] = useState(false);

  const recognitionRef = useRef<any>(null);
  const simulationTimerRef = useRef<any>(null);

  // Check Web Speech API support on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        setIsSpeechSupported(false);
        setStatusMessage('Browser Speech API not supported in this browser (e.g. Firefox). You can use the Live Voice Simulator or type directly below.');
      }
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      if (simulationTimerRef.current) {
        clearInterval(simulationTimerRef.current);
      }
    };
  }, []);

  const langMap: Record<string, string> = {
    en: 'en-IN',
    hi: 'hi-IN',
    pa: 'pa-Guru-IN',
    bn: 'bn-IN',
    ta: 'ta-IN',
    te: 'te-IN',
    mr: 'mr-IN',
    gu: 'gu-IN',
    ur: 'ur-IN'
  };

  const startRecording = async () => {
    if (typeof window === 'undefined') return;

    // Check mic permission first via getUserMedia to prompt browser permission dialog
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (micErr: any) {
        console.warn('Microphone permission warning:', micErr);
        if (micErr.name === 'NotAllowedError' || micErr.name === 'PermissionDeniedError') {
          setStatusMessage('Microphone access blocked. Please click the lock/settings icon in your browser address bar and allow Microphone.');
          return;
        }
      }
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatusMessage('SpeechRecognition is unavailable in this browser. Please use Chrome/Edge or test with the Live Voice Simulator below.');
      return;
    }

    // Stop any existing instance cleanly
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = langMap[language] || 'en-IN';

      recognition.onstart = () => {
        setIsRecording(true);
        setStatusMessage(`Microphone active in ${language.toUpperCase()} (${langMap[language] || 'en-IN'}). Speak clearly...`);
      };

      recognition.onresult = (event: any) => {
        let finalChunk = '';
        let interimChunk = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            finalChunk += item[0].transcript + ' ';
          } else {
            interimChunk += item[0].transcript;
          }
        }

        if (finalChunk) {
          setTranscript((prev) => (prev ? `${prev} ${finalChunk.trim()}` : finalChunk.trim()));
          setInterimText('');
        } else {
          setInterimText(interimChunk);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error event:', event.error);
        setIsRecording(false);
        if (event.error === 'not-allowed') {
          setStatusMessage('Microphone access denied. Please allow microphone permissions in your browser URL bar.');
        } else if (event.error === 'network') {
          setStatusMessage('Network error reaching speech recognition service. Please check your internet connection.');
        } else if (event.error === 'no-speech') {
          setStatusMessage('No speech detected. Click the microphone to try again.');
        } else {
          setStatusMessage(`Speech note: ${event.error}. You can also type or use the Live Simulator below.`);
        }
      };

      recognition.onend = () => {
        setIsRecording(false);
        setInterimText('');
        setStatusMessage('Dictation paused. Click the microphone to continue or "AI Format Punctuation" to polish.');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error('Failed to start speech recognition:', err);
      setIsRecording(false);
      setStatusMessage(`Could not initialize speech: ${err.message}. Try the Live Simulator below.`);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsRecording(false);
    setInterimText('');
    setStatusMessage('Recording stopped. Review your dictated transcript and click "AI Format Punctuation".');
  };

  const handleFormatText = async () => {
    const textToFormat = `${transcript} ${interimText}`.trim();
    if (!textToFormat) return;

    setIsFormatting(true);
    try {
      const res = await api.post<{ success: boolean; data: { formattedText: string } }>('/voice/transcribe', {
        rawTranscript: textToFormat,
        languageCode: language
      });
      if (res.data?.formattedText) {
        setTranscript(res.data.formattedText);
        setInterimText('');
        setStatusMessage('Punctuation, capitalization and paragraph breaks applied successfully.');
      }
    } catch (err: any) {
      setStatusMessage(`Formatting note: ${err.message || 'Formatting applied locally'}`);
    } finally {
      setIsFormatting(false);
    }
  };

  // Live Speech Simulator (works everywhere without requiring a microphone)
  const runLiveSimulation = (lang: 'en' | 'hi') => {
    if (isRecording) stopRecording();
    if (simulationTimerRef.current) clearInterval(simulationTimerRef.current);

    setLanguage(lang);
    setIsSimulating(true);
    setTranscript('');
    setInterimText('');

    const sampleWords = lang === 'hi'
      ? ['सक्षम', 'प्राधिकारी', 'के', 'आदेशानुसार', 'comma', 'डिजिटल', 'अवसंरचना', 'आधुनिकीकरण', 'परियोजना', 'हेतु', 'पंद्रह', 'करोड़', 'रुपये', 'की', 'वित्तीय', 'स्वीकृति', 'प्रदान', 'की', 'जाती', 'है', 'पूर्ण विराम', 'new paragraph', 'सभी', 'संबंधित', 'अधिकारी', 'तत्काल', 'प्रभाव', 'से', 'अनुपालन', 'सुनिश्चित', 'करें', 'पूर्ण विराम']
      : ['In', 'pursuance', 'of', 'competent', 'authority', 'sanctions', 'comma', 'administrative', 'approval', 'is', 'hereby', 'accorded', 'for', 'the', 'deployment', 'of', 'high', 'speed', 'digital', 'infrastructure', 'full stop', 'new paragraph', 'All', 'district', 'heads', 'shall', 'report', 'compliance', 'within', 'thirty', 'days', 'full stop'];

    let index = 0;
    setStatusMessage(`Simulating real-time voice stream in ${lang === 'hi' ? 'Hindi' : 'English'}...`);

    simulationTimerRef.current = setInterval(() => {
      if (index < sampleWords.length) {
        const nextWord = sampleWords[index];
        setTranscript((prev) => (prev ? `${prev} ${nextWord}` : nextWord));
        index++;
      } else {
        clearInterval(simulationTimerRef.current);
        setIsSimulating(false);
        setStatusMessage('Live speech simulation completed. Click "AI Format Punctuation" to convert spoken keywords into formal text.');
      }
    }, 120);
  };

  const handleInsert = () => {
    const fullText = `${transcript} ${interimText}`.trim();
    if (fullText) {
      onInsertText(fullText);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gov-900 text-white px-5 py-3.5 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Volume2 className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold text-sm">Voice-to-Text Document Dictation</h3>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Language Selection */}
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">Dictation Language:</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={isRecording || isSimulating}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-slate-50 font-medium outline-none"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>

          {/* Microphone Action Box */}
          <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-xl border border-slate-200 relative overflow-hidden">
            {/* Animated Audio Waveform when active */}
            {isRecording && (
              <div className="flex items-center space-x-1 mb-4 h-6">
                {[40, 70, 30, 90, 60, 100, 50, 80, 40, 70].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}%` }}
                    className="w-1 bg-rose-500 rounded-full animate-pulse transition-all"
                  />
                ))}
              </div>
            )}

            <button
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isSimulating}
              className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-lg transition-all transform active:scale-95 ${
                isRecording
                  ? 'bg-rose-600 hover:bg-rose-700 ring-4 ring-rose-200 animate-pulse'
                  : 'bg-gov-800 hover:bg-gov-700 ring-4 ring-gov-100'
              } disabled:opacity-50`}
              title={isRecording ? 'Click to Stop Recording' : 'Click to Start Voice Dictation'}
            >
              {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>

            <p className="mt-3 text-xs font-bold text-slate-800">
              {isRecording ? '🔴 Listening... Click to Stop' : 'Click Microphone to Dictate'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 text-center max-w-md px-2">
              {statusMessage}
            </p>

            {/* Live Dictation Simulator for Quick Testing */}
            <div className="mt-4 pt-3 border-t border-slate-200/80 w-full flex flex-wrap items-center justify-center gap-2 text-[11px]">
              <span className="text-slate-400 font-semibold flex items-center space-x-1">
                <Play className="w-3 h-3 text-teal-600" />
                <span>Live Dictation Simulator:</span>
              </span>
              <button
                type="button"
                disabled={isRecording || isSimulating}
                onClick={() => runLiveSimulation('en')}
                className="px-2.5 py-1 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-gov-800 font-semibold transition-colors disabled:opacity-50 shadow-2xs"
              >
                Stream English Dictation
              </button>
              <button
                type="button"
                disabled={isRecording || isSimulating}
                onClick={() => runLiveSimulation('hi')}
                className="px-2.5 py-1 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-purple-800 font-semibold transition-colors disabled:opacity-50 shadow-2xs"
              >
                Stream Hindi Dictation (हिन्दी)
              </button>
            </div>
          </div>

          {/* Transcript Display Area */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-700">Dictated Transcript:</label>
              {(transcript || interimText) && (
                <button
                  onClick={handleFormatText}
                  disabled={isFormatting}
                  className="flex items-center space-x-1 text-xs text-gov-800 hover:text-gov-900 font-bold bg-gov-50 px-2 py-0.5 rounded border border-gov-200"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isFormatting ? 'Formatting...' : 'AI Format Punctuation'}</span>
                </button>
              )}
            </div>
            <textarea
              value={transcript + (interimText ? ` [${interimText}]` : '')}
              onChange={(e) => {
                setTranscript(e.target.value);
                setInterimText('');
              }}
              placeholder="Spoken words appear here in real-time. You can also type, edit, or test with the simulator..."
              rows={5}
              className="w-full text-xs p-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-gov-700 bg-white leading-relaxed font-sans"
            />
          </div>

          {/* Tip Note */}
          <div className="p-2.5 bg-blue-50/70 rounded-lg border border-blue-100 flex items-start space-x-2 text-[11px] text-blue-800">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-600" />
            <span>
              <strong>Dictation Tip:</strong> Say <em>"comma"</em>, <em>"full stop"</em>, <em>"new paragraph"</em> (or in Hindi: <em>"पूर्ण विराम"</em>, <em>"नया पैरा"</em>). Clicking <strong>"AI Format Punctuation"</strong> automatically converts them into official gazette punctuation!
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            disabled={!transcript.trim() && !interimText.trim()}
            className="flex items-center space-x-1.5 px-4 py-1.5 text-xs font-medium bg-gov-900 text-white hover:bg-gov-800 rounded-lg transition-colors disabled:opacity-50 shadow-sm"
          >
            <Check className="w-4 h-4 text-emerald-400" />
            <span>Insert Into Document</span>
          </button>
        </div>
      </div>
    </div>
  );
};
