import React, { useState, useEffect, useRef } from 'react';
import {
  Send, Bot, User, FileText,
  Database, Activity, RefreshCw, AlertCircle, CheckCircle2, Menu, X
} from 'lucide-react';

import headRobot from './assets/head-robot.png';
import fullRobot from './assets/full-robot.png';

function formatSourceName(source) {
  if (!source) return "Unknown document";

  return source
    .replace(/\.pdf$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState({
    status: 'offline',
    vector_database_loaded: false,
    llm_loaded: false,
    indexed_sources: []
  });
  const messagesEndRef = useRef(null);

  const API_URL = "http://54.197.5.215:8000";

  const formatSourceName = (filename) => {
    if (!filename) return 'Unknown Document';

    return filename
      .replace(/\.pdf$/i, '')
      .replace(/^\d{4}\.\d{2}-/, '')
      .replace(/Guidance-Guidance-Note-8-/i, '')
      .replace(/Guidance-Note-7B-–-?/i, '')
      .replace(/ML_TF_PF_/i, '')
      .replace(/Sector_Risk_Assessment_/i, '')
      .replace(/---/g, ' – ')
      .replace(/--/g, ' – ')
      .replace(/-/g, ' ')
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const checkHealth = async () => {
    try {
      const res = await fetch(`${API_URL}/health`);
      if (res.ok) {
        const data = await res.json();
        setHealth({
          ...data,
          status: 'online',
          indexed_sources: data.indexed_sources || []
        });
      } else {
        setHealth({ status: 'error', vector_database_loaded: false, llm_loaded: false });
      }
    } catch {
      setHealth({ status: 'offline', vector_database_loaded: false, llm_loaded: false });
    }
  };

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userQuery = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userQuery }]);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: userQuery }),
      });

      if (response.ok) {
        const data = await response.json();
        const uniqueSources = Array.from(
          new Set(data.sources.map(s => `${s.source_file}::${s.page_number}`))
        ).map(str => {
          const [source_file, page_number] = str.split('::');
          return { source_file, page_number };
        });

        setMessages(prev => [...prev, {
          role: 'assistant',
          content: data.answer,
          sources: uniqueSources
        }]);
      } else {
        const errData = await response.json();
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `⚠️ Error: ${errData.detail || 'Failed to fetch analysis.'}`,
          sources: []
        }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ Connection error: Could not reach backend server at ${API_URL}.`,
        sources: []
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#090410] text-[#F3E8FF] font-sans overflow-hidden">

      {/* SIDEBAR */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-[85vw] max-w-80 bg-[#120822] border-r border-[#3B185F]/50 flex flex-col justify-between transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="md:hidden flex justify-end p-4">
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-xl bg-[#170A28] border border-[#3B185F] text-[#E9D5FF]"
            aria-label="Close system panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          {/* Header with head-robot image */}
          <div className="p-6 flex items-center space-x-3 border-b border-[#3B185F]/50">
            <img
              src={headRobot}
              alt="Compliance Bot"
              className="w-12 h-12 rounded-2xl border border-[#FF4FA3]/40 shadow-lg shadow-[#FF4FA3]/10 object-cover"
            />
            <div>
              <h1 className="font-bold text-base tracking-tight text-[#FFFFFF]">Compliance Vault</h1>
              <p className="text-xs text-[#A78BFA]">Secure Enterprise RAG</p>
            </div>
          </div>

          {/* System Telemetry */}
          <div className="p-6 space-y-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#A78BFA]">System Telemetry</h2>

            <div className="bg-[#0D0517] p-4 rounded-2xl border border-[#3B185F]/60 space-y-3 shadow-inner">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#A78BFA] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#8B5CF6]" /> API Gateway
                </span>
                {health.status === 'online' ? (
                  <span className="flex items-center text-[#E9D5FF] text-xs font-medium gap-1 bg-[#2E1065] px-2.5 py-0.5 rounded-full border border-[#7C3AED]/40">
                    <CheckCircle2 className="w-3 h-3 text-[#EC4899]" /> Connected
                  </span>
                ) : (
                  <span className="flex items-center text-[#F43F5E] text-xs font-medium gap-1 bg-[#4C0519] px-2.5 py-0.5 rounded-full border border-[#9F1239]/50">
                    <AlertCircle className="w-3 h-3" /> Offline
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#A78BFA] flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#8B5CF6]" /> Vector Store
                </span>
                <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${health.vector_database_loaded ? 'text-[#E9D5FF] bg-[#2E1065] border-[#7C3AED]/40' : 'text-[#F43F5E] bg-[#4C0519] border-[#9F1239]/50'}`}>
                  {health.vector_database_loaded ? 'Ready' : 'Not Loaded'}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-[#A78BFA] flex items-center gap-2">
                  <Bot className="w-4 h-4 text-[#8B5CF6]" /> AI Engine
                </span>
                <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${health.llm_loaded ? 'text-[#E9D5FF] bg-[#2E1065] border-[#7C3AED]/40' : 'text-[#A78BFA] bg-[#1A0C2E] border-[#3B185F]'}`}>
                  {health.llm_loaded ? 'Gemma-2 Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
          {/* Indexed Documents List */}
          <div className="px-4 sm:px-6 py-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-[#A78BFA]">
                Indexed Sources
              </h2>

              <span className="text-[10px] text-[#7C6A91]">
                {health.indexed_sources?.length || 0} PDFs
              </span>
            </div>

            <div className="space-y-2 text-xs max-h-[45vh] overflow-y-auto pr-1">
              {health.indexed_sources?.length > 0 ? (
                health.indexed_sources.map((source, index) => (
                  <div
                    key={`${source}-${index}`}
                    title={source}
                    className="flex items-start gap-2.5 text-[#E9D5FF] bg-[#170A28] p-2.5 rounded-xl border border-[#3B185F]/50 hover:border-[#7C3AED]/50 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#EC4899] shrink-0 mt-0.5" />

                    <span className="leading-4 break-words">
                      {formatSourceName(source)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-[#7C6A91] text-xs py-2">
                  No indexed documents found.
                </div>
              )}
            </div>
          </div>


        {/* Footer Note */}
        <div className="p-6 border-t border-[#3B185F]/50 text-xs text-[#A78BFA] flex items-center justify-between">
          <span>Enterprise Compliance Intelligence</span>
          <span className="w-2 h-2 rounded-full bg-[#EC4899] animate-pulse"></span>
        </div>
        </div>
      </aside>

      {/* MAIN CHAT AREA */}
      <main className="flex-1 min-w-0 flex flex-col bg-[#090410]">

        <div className="md:hidden flex items-center justify-between px-4 py-3 bg-[#120822] border-b border-[#3B185F]/50">
          <div className="flex items-center gap-3">
            <img
              src={headRobot}
              alt="Compliance Bot"
              className="w-9 h-9 rounded-xl object-cover"
            />
            <div>
              <h1 className="font-bold text-sm text-white">
                Compliance Vault
              </h1>
              <p className="text-[10px] text-[#A78BFA]">
                Enterprise RAG
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl bg-[#170A28] border border-[#3B185F] text-[#E9D5FF]"
            aria-label="Open system panel"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Top Navbar */}
        <header className="h-16 border-b border-[#3B185F]/50 px-6 flex items-center justify-between bg-[#0F061D]">
          <div className="flex items-center space-x-3">
            <img src={headRobot} alt="Bot" className="w-7 h-7 rounded-xl object-cover md:hidden border border-[#FF4FA3]/50" />
            <h2 className="font-semibold text-[#FFFFFF]">Enterprise Regulatory Advisor</h2>
          </div>
          <button
            onClick={checkHealth}
            className="flex items-center space-x-1.5 text-xs bg-[#1A0C2E] hover:bg-[#251042] text-[#E9D5FF] px-3.5 py-2 rounded-xl transition border border-[#3B185F] shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#EC4899]" />
            <span>Refresh Status</span>
          </button>
        </header>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-4">
              {/* Full Robot Illustration */}
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] rounded-3xl blur opacity-25 group-hover:opacity-60 transition duration-500"></div>
                <img
                  src={fullRobot}
                  alt="Assistant Robot"
                  className="relative w-32 h-32 rounded-3xl object-cover border-2 border-[#7C3AED]/40 shadow-2xl"
                />
              </div>

              <h3 className="text-xl font-semibold text-[#FFFFFF]">How can I assist with compliance today?</h3>
              <p className="text-sm text-[#A78BFA] max-w-md">
                Ask questions regarding banking regulations, directives, risk assessments, or institutional guidelines securely.
              </p>
              <div className="grid grid-cols-1 gap-2 w-full pt-2 text-left">
                <button
                  onClick={() => setInput("What are the regulatory requirements for establishing a representative office for a foreign banking institution?")}
                  className="p-3.5 bg-[#120822] hover:bg-[#1A0C2E] border border-[#3B185F]/60 rounded-2xl text-xs text-[#E9D5FF] transition text-left shadow-md flex items-center gap-3 group"
                >
                  <span className="text-[#EC4899] text-base group-hover:scale-110 transition-transform">💡</span>
                  <span>What are the regulatory requirements for establishing a representative office for a foreign banking institution?</span>
                </button>
              </div>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div key={index} className={`flex items-start space-x-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <img src={headRobot} alt="Bot" className="w-9 h-9 rounded-2xl object-cover shrink-0 border border-[#FF4FA3]/40 shadow-md" />
                )}

                <div className={`max-w-2xl rounded-2xl p-5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#DB2777] to-[#7C3AED] text-white shadow-xl shadow-[#DB2777]/10 rounded-tr-none'
                    : 'bg-[#120822] border border-[#3B185F]/60 text-[#F3E8FF] rounded-tl-none shadow-xl'
                }`}>
                  <div className="whitespace-pre-wrap">{msg.content}</div>

                  {/* Source Citations Badges */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[#3B185F]/50">
                      <p className="text-xs font-semibold text-[#A78BFA] mb-2">Verified Source References:</p>
                      <div className="flex flex-wrap gap-2">
                        {msg.sources.map((src, idx) => (
                          <span key={idx} className="inline-flex items-center space-x-1.5 text-xs bg-[#090410] text-[#F472B6] px-3 py-1.5 rounded-xl border border-[#3B185F]/80 font-medium shadow-sm">
                            <FileText className="w-3.5 h-3.5 text-[#EC4899]" />
                            <span className="truncate max-w-[200px] text-[#E9D5FF]">{src.source_file}</span>
                            <span className="text-[#6D28D9]">|</span>
                            <span className="text-[#FFFFFF] font-semibold">p. {src.page_number}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-9 h-9 rounded-2xl bg-[#1A0C2E] flex items-center justify-center text-[#E9D5FF] shrink-0 border border-[#3B185F] shadow-md">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-center justify-center py-6 px-4">
              <div className="flex flex-col items-center justify-center gap-3">

                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-4 border-[#3B185F]"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#EC4899] border-r-[#7C3AED] animate-spin"></div>
                  <div className="absolute inset-2 rounded-full bg-[#120822] flex items-center justify-center">
                    <Bot className="w-4 h-4 text-[#EC4899] animate-pulse" />
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-sm font-medium text-[#E9D5FF]">
                    Analyzing...
                  </p>
                  <p className="text-[10px] text-[#A78BFA]/70 mt-1">
                    Searching compliance vault and generating response
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#EC4899] animate-bounce"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#A78BFA] animate-bounce [animation-delay:150ms]"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] animate-bounce [animation-delay:300ms]"></span>
                </div>

              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Footer */}
        <div className="p-4 md:p-6 border-t border-[#3B185F]/50 bg-[#0F061D]">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a compliance or regulatory question..."
              className="w-full bg-[#07020C] border border-[#3B185F] focus:border-[#EC4899] rounded-2xl py-4 pl-5 pr-14 text-sm text-[#FFFFFF] placeholder-[#A78BFA]/50 focus:outline-none shadow-inner transition"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={loading ? "Processing request" : "Send message"}
              className="absolute right-3 w-10 h-10 bg-gradient-to-r from-[#DB2777] to-[#7C3AED] hover:opacity-90 disabled:opacity-30 text-white rounded-xl transition flex items-center justify-center shadow-lg shadow-[#DB2777]/20"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
          <p className="text-center text-[10px] text-[#A78BFA]/60 mt-3">
            Secure RAG Pipeline • LLM Generation • Citations verified against stored enterprise documents
          </p>
        </div>

      </main>

    </div>
  );
}

export default App;
