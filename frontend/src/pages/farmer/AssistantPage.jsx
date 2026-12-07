import React, { useState, useEffect, useRef } from 'react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Bot, Mic, MicOff, Send, Volume2, Sparkles, BookOpen, User } from 'lucide-react';

export default function AssistantPage() {
  const { language } = useAuth();
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: language === 'hi'
        ? 'नमस्ते किसान साथी! मैं किसानमित्र का कृषि विशेषज्ञ एआई सहायक हूँ। आप मुझसे फसल रोग, खाद की मात्रा, सिंचाई, या मौसम सम्बन्धी कोई भी सवाल पूछ सकते हैं।'
        : 'Hello Farmer! I am your KishanMitra AI Agricultural Assistant. You can ask me any question about crop health, fertilizer dosages, irrigation planning, or weather alerts.',
      citations: []
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [{
          sender: 'bot',
          text: language === 'hi'
            ? 'नमस्ते किसान साथी! मैं किसानमित्र का कृषि विशेषज्ञ एआई सहायक हूँ। आप मुझसे फसल रोग, खाद की मात्रा, सिंचाई, या मौसम सम्बन्धी कोई भी सवाल पूछ सकते हैं।'
            : 'Hello Farmer! I am your KishanMitra AI Agricultural Assistant. You can ask me any question about crop health, fertilizer dosages, irrigation planning, or weather alerts.',
          citations: []
        }];
      }
      return prev;
    });
  }, [language]);

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg = { sender: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest('/assistant/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: query,
          language: language
        })
      });

      const botMsg = {
        sender: 'bot',
        text: res.reply,
        citations: res.citations || [],
        provider: res.provider_used
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'माफ़ करें, उत्तर प्राप्त करने में समस्या हुई। कृपया पुनः प्रयास करें। (Error communicating with assistant)', citations: [] }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Text-To-Speech (SpeechSynthesis)
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Speech synthesis is not supported on this browser.');
    }
  };

  // Speech-To-Text (Web Speech API)
  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in this browser. Please use Chrome or Safari.');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = () => setIsListening(false);

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        handleSend(transcript);
      };

      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div className="pb-3 border-b border-surface-border flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Bot className="w-5 h-5 text-emerald-600" />
            Bilingual AI Farming Assistant (किसानमित्र एआई साथी)
          </h1>
          <p className="text-xs text-slate-500">
            Authoritative agronomic knowledge base grounded in ICAR, KVK, and IMD guidelines.
          </p>
        </div>
        <span className="text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full">
          RAG Verified Mode
        </span>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 bg-white rounded-2xl border border-surface-border shadow-2xs p-4 overflow-y-auto space-y-4">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'bot' && (
              <div className="w-8 h-8 rounded-full bg-forest-800 text-white flex items-center justify-center shrink-0 text-xs">
                <Bot className="w-4 h-4 text-emerald-400" />
              </div>
            )}

            <div className={`max-w-[80%] rounded-2xl p-4 text-xs ${m.sender === 'user' ? 'bg-forest-800 text-white rounded-tr-xs' : 'bg-slate-50 border border-slate-200/80 text-slate-800 rounded-tl-xs'}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-[11px] block opacity-75">
                  {m.sender === 'user' ? 'You (आप)' : 'KishanMitra AI'}
                </span>
                {m.sender === 'bot' && (
                  <button
                    onClick={() => speakText(m.text)}
                    className="p-1 hover:bg-slate-200/60 rounded-md text-slate-500 transition-colors"
                    title="Listen to response"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <p className="leading-relaxed whitespace-pre-line">{m.text}</p>

              {m.citations && m.citations.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-200/60 text-[10px] text-slate-500 space-y-1">
                  <span className="font-bold flex items-center gap-1 text-slate-700 mb-0.5">
                    <BookOpen className="w-3 h-3 text-emerald-600" /> Grounded Repository Citations:
                  </span>
                  {m.citations.map((c, i) => (
                    <div key={i} className="italic text-slate-600">
                      • {c.source_title} ({c.organization})
                    </div>
                  ))}
                  <div className="mt-1.5 p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                    {language === 'hi'
                      ? 'सावधानी: यह AI परामर्श सामान्य जानकारी के लिए है। किसी भी कीटनाशक छिड़काव या बड़े फैसले से पहले स्थानीय KVK या कृषि विशेषज्ञ से पुष्टि करें।'
                      : 'Note: AI guidance is for planning support. Confirm chemical dosages or urgent decisions with your local KVK or agronomist.'}
                  </div>
                </div>
              )}
            </div>

            {m.sender === 'user' && (
              <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 text-xs">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-400 italic p-2">
            <span className="animate-spin text-emerald-600">●</span> Consulting ICAR agricultural repositories...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="bg-white p-3 rounded-2xl border border-surface-border shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleListening}
            className={`p-2.5 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center ${isListening ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
            title="Speech-to-text (Voice Input)"
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={language === 'hi' ? 'अपनी फसल, बीमारी, खाद या मौसम के बारे में पूछें...' : 'Ask about crop health, fertilizer dosages, weather alerts...'}
            className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
          />

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="p-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold shadow-xs disabled:opacity-40 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
