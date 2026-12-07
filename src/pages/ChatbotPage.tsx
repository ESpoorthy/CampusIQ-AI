import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  AlertCircle,
  BookMarked,
  Check,
  Copy,
  Eraser,
  MessageSquarePlus,
  Search,
  Send,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import {
  askChatbotApi,
  embedQueryApi,
  fetchApiHealth,
  rankChunksHybrid,
} from '../services/api';
import {
  addChatMessage,
  clearChatMessages,
  createChatSession,
  deleteChatSession,
  listChatMessages,
  listChatSessions,
  listKbChunks,
  setChatMessageFeedback,
  updateChatSessionMeta,
} from '../services/firestoreData';
import type { ChatMessage, ChatSession, KbChunk } from '../types/campusiq';

const SUGGESTED_PROMPTS = [
  'What are the attendance requirements?',
  'When is the next examination?',
  'How can I apply for an internship?',
  'What scholarships are available?',
  'Explain the placement process.',
  'Where can I find academic resources?',
];

export function ChatbotPage() {
  const { firebaseUser, profile } = useAuth();
  const { theme } = useTheme();
  const { notify } = useToast();

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [kbChunks, setKbChunks] = useState<KbChunk[]>([]);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetchApiHealth()
      .then((res) => setAiConfigured(res.aiConfigured))
      .catch(() => setAiConfigured(false));

    listKbChunks()
      .then(setKbChunks)
      .catch((err) => console.warn('Could not load KB chunks:', err));
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;
    setLoadingSessions(true);
    listChatSessions(firebaseUser.uid)
      .then(async (list) => {
        setSessions(list);
        if (list.length > 0) {
          setActiveSessionId(list[0].id);
        } else {
          const newId = await createChatSession(firebaseUser.uid, 'Campus Assistant');
          const refreshed = await listChatSessions(firebaseUser.uid);
          setSessions(refreshed);
          setActiveSessionId(newId);
        }
      })
      .catch((err) => {
        notify(
          'Chat history error',
          err instanceof Error ? err.message : 'Unable to load conversations.',
          'error',
        );
      })
      .finally(() => setLoadingSessions(false));
  }, [firebaseUser]);

  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }
    listChatMessages(activeSessionId)
      .then(setMessages)
      .catch((err) => console.warn('Could not load messages:', err));
  }, [activeSessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.lastMessagePreview || '').toLowerCase().includes(q),
    );
  }, [sessions, searchQuery]);

  const handleNewChat = async () => {
    if (!firebaseUser) return;
    const newId = await createChatSession(firebaseUser.uid, 'New Conversation');
    const updated = await listChatSessions(firebaseUser.uid);
    setSessions(updated);
    setActiveSessionId(newId);
    setMessages([]);
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!firebaseUser) return;
    await deleteChatSession(sessionId);
    const updated = await listChatSessions(firebaseUser.uid);
    setSessions(updated);
    if (activeSessionId === sessionId) {
      if (updated.length > 0) {
        setActiveSessionId(updated[0].id);
      } else {
        const freshId = await createChatSession(firebaseUser.uid, 'New Conversation');
        const nextList = await listChatSessions(firebaseUser.uid);
        setSessions(nextList);
        setActiveSessionId(freshId);
      }
    }
    notify('Conversation deleted', undefined, 'info');
  };

  const handleClearMessages = async () => {
    if (!activeSessionId) return;
    await clearChatMessages(activeSessionId);
    setMessages([]);
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId ? { ...s, lastMessagePreview: '', messageCount: 0 } : s,
      ),
    );
    notify('Conversation cleared', undefined, 'info');
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      notify('Copy failed', 'Clipboard permissions unavailable.', 'error');
    }
  };

  const handleFeedback = async (msg: ChatMessage, vote: 'up' | 'down') => {
    if (!activeSessionId) return;
    const nextVote = msg.feedback === vote ? 'none' : vote;
    await setChatMessageFeedback({
      sessionId: activeSessionId,
      messageId: msg.id,
      feedback: nextVote,
    });
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, feedback: nextVote } : m)),
    );
  };

  const sendMessage = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || !firebaseUser || !activeSessionId || sending) return;

    setInput('');
    setSending(true);

    try {
      const userMsgId = await addChatMessage({
        sessionId: activeSessionId,
        userId: firebaseUser.uid,
        role: 'user',
        content: text,
      });

      const optimisticUser: ChatMessage = {
        id: userMsgId,
        sessionId: activeSessionId,
        userId: firebaseUser.uid,
        role: 'user',
        content: text,
        createdAt: new Date(),
      };
      setMessages((prev) => [...prev, optimisticUser]);

      // 1. Embed query (only when KB chunks exist) + Rank verified KB chunks
      let queryEmbedding: number[] = [];
      if (kbChunks.length > 0) {
        try {
          const embRes = await embedQueryApi(text);
          queryEmbedding = embRes.embedding;
        } catch {
          // Fall back to lexical chunk ranking if semantic query embedding is unavailable
          queryEmbedding = [];
        }
      }
      const rankedChunks =
        kbChunks.length > 0 ? rankChunksHybrid(text, queryEmbedding, kbChunks) : [];

      // 2. Ask server-side Gemini RAG endpoint
      const historyPayload = messages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      let assistantContent = '';
      let confidence: 'high' | 'medium' | 'low' = 'low';
      let citations: { docTitle: string; category: string; score: number }[] = [];

      try {
        const aiResult = await askChatbotApi({
          message: text,
          history: historyPayload,
          retrievedChunks: rankedChunks,
          studentDepartment: profile?.department,
        });
        assistantContent = aiResult.answer;
        confidence = aiResult.confidence;
        citations = aiResult.citations;
        setAiConfigured(aiResult.aiConfigured);
      } catch (aiErr) {
        const errMsg = aiErr instanceof Error ? aiErr.message : 'AI service unavailable.';
        assistantContent = `**AI Service Unavailable**\n\n${errMsg}`;
        notify('AI Response Error', errMsg, 'error');
      }

      const assistantMsgId = await addChatMessage({
        sessionId: activeSessionId,
        userId: firebaseUser.uid,
        role: 'assistant',
        content: assistantContent,
        sources: citations,
        confidence,
        feedback: 'none',
      });

      const assistantMsg: ChatMessage = {
        id: assistantMsgId,
        sessionId: activeSessionId,
        userId: firebaseUser.uid,
        role: 'assistant',
        content: assistantContent,
        sources: citations,
        confidence,
        feedback: 'none',
        createdAt: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      const currentSession = sessions.find((s) => s.id === activeSessionId);
      const isDefaultTitle =
        !currentSession ||
        currentSession.title === 'New Conversation' ||
        currentSession.title === 'Campus Assistant';
      const nextTitle = isDefaultTitle ? text.slice(0, 60) : currentSession.title;
      const nextCount = messages.length + 2;

      await updateChatSessionMeta({
        sessionId: activeSessionId,
        title: nextTitle,
        lastMessagePreview: assistantContent.slice(0, 140),
        messageCount: nextCount,
      });

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                title: nextTitle,
                lastMessagePreview: assistantContent.slice(0, 140),
                messageCount: nextCount,
              }
            : s,
        ),
      );
    } catch (err) {
      notify(
        'Message failed',
        err instanceof Error ? err.message : 'Unable to process chat turn.',
        'error',
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-8.5rem)] min-h-[560px]">
      {/* Left Conversation History Sidebar */}
      <aside className="lg:col-span-3 rounded-xl bg-[#111A2E] border border-slate-400/15 flex flex-col overflow-hidden">
        <div className="p-3.5 border-b border-slate-400/15 space-y-2.5">
          <button
            type="button"
            onClick={handleNewChat}
            className="w-full py-2.5 px-3.5 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
          >
            <MessageSquarePlus className="w-4 h-4" />
            New Conversation
          </button>

          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats..."
              aria-label="Search conversations"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0B1020] border border-slate-400/15 text-xs text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {loadingSessions ? (
            <p className="p-3 text-xs text-[#94A3B8]">Loading conversations...</p>
          ) : filteredSessions.length === 0 ? (
            <p className="p-3 text-xs text-[#94A3B8]">No matching conversations.</p>
          ) : (
            filteredSessions.map((session) => {
              const active = session.id === activeSessionId;
              return (
                <div
                  key={session.id}
                  className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg transition-colors ${
                    active
                      ? 'bg-[#16213A] border border-[#8B5CF6]/40 text-[#F8FAFC]'
                      : 'hover:bg-[#16213A]/60 text-[#94A3B8] border border-transparent'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveSessionId(session.id)}
                    className="flex-1 min-w-0 text-left"
                  >
                    <p className="text-xs font-medium text-[#F8FAFC] truncate">{session.title}</p>
                    <p className="text-[11px] text-[#94A3B8] truncate mt-0.5">
                      {session.messageCount} messages
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSession(session.id)}
                    className="opacity-70 group-hover:opacity-100 p-1 rounded text-[#94A3B8] hover:text-red-400 transition-colors"
                    aria-label="Delete conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="p-3 border-t border-slate-400/15 text-[11px] text-[#94A3B8] flex items-center justify-between">
          <span>Verified KB Chunks</span>
          <span className="font-mono text-[#22D3EE] tabular-nums">{kbChunks.length}</span>
        </div>
      </aside>

      {/* Main Chat Panel */}
      <section className="lg:col-span-9 rounded-xl bg-[#111A2E] border border-slate-400/15 flex flex-col overflow-hidden">
        {/* Top Chat Toolbar */}
        <div className="px-5 py-3.5 border-b border-slate-400/15 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm sm:text-base font-semibold text-[#F8FAFC]">
              CampusIQ Grounded Assistant
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Answers prioritize verified college handbooks &amp; notices
            </p>
          </div>
          <button
            type="button"
            onClick={handleClearMessages}
            disabled={messages.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1020] hover:bg-[#16213A] disabled:opacity-40 border border-slate-400/15 text-xs text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
          >
            <Eraser className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        </div>

        {aiConfigured === false && (
          <div className="mx-5 mt-4 p-3.5 rounded-lg bg-amber-500/10 border border-amber-400/30 flex items-start gap-2.5 text-xs text-amber-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
            <span>
              Live Gemini AI responses require <code className="font-mono">GEMINI_API_KEY</code> to
              be configured in the server environment (Settings &gt; Secrets).
            </span>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto py-8 space-y-6">
              <div className="text-center space-y-2">
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Ask anything about campus policies, academics, or services
                </h3>
                <p className="text-sm text-[#94A3B8]">
                  Select a prompt below or write your own question. Verified document citations
                  appear below each response.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="text-left p-3.5 rounded-xl bg-[#0B1020] hover:bg-[#16213A] border border-slate-400/15 hover:border-[#8B5CF6]/40 text-xs sm:text-sm text-[#F8FAFC] transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 ${
                    msg.role === 'user'
                      ? 'bg-[#8B5CF6] text-white'
                      : 'bg-[#0B1020] border border-slate-400/15 text-[#F8FAFC]'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  ) : (
                    <div className="space-y-3">
                      <div
                        className={`prose ${
                          theme === 'dark' ? 'prose-invert' : ''
                        } prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-[#111A2E] prose-pre:border prose-pre:border-slate-400/15 prose-code:text-[#22D3EE]`}
                      >
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                      </div>

                      {/* Confidence & Source Citations */}
                      <div className="pt-3 border-t border-slate-400/15 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                          <span>
                            Confidence:{' '}
                            <strong
                              className={
                                msg.confidence === 'high'
                                  ? 'text-[#22C55E]'
                                  : msg.confidence === 'medium'
                                    ? 'text-[#22D3EE]'
                                    : 'text-amber-300'
                              }
                            >
                              {msg.confidence === 'high'
                                ? 'High (Verified KB Match)'
                                : msg.confidence === 'medium'
                                  ? 'Medium (Partial KB Match)'
                                  : 'Low (Limited / Unverified in KB)'}
                            </strong>
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="p-1 rounded hover:bg-[#16213A] text-[#94A3B8] hover:text-[#F8FAFC]"
                              aria-label="Copy response"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFeedback(msg, 'up')}
                              className={`p-1 rounded hover:bg-[#16213A] ${
                                msg.feedback === 'up' ? 'text-[#22C55E]' : 'text-[#94A3B8]'
                              }`}
                              aria-label="Helpful response"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFeedback(msg, 'down')}
                              className={`p-1 rounded hover:bg-[#16213A] ${
                                msg.feedback === 'down' ? 'text-red-400' : 'text-[#94A3B8]'
                              }`}
                              aria-label="Unhelpful response"
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {msg.sources && msg.sources.length > 0 && (
                          <div className="text-[11px] text-[#94A3B8] flex items-start gap-1.5">
                            <BookMarked className="w-3.5 h-3.5 text-[#C4B5FD] shrink-0 mt-0.5" />
                            <span>
                              Sources:{' '}
                              {msg.sources
                                .map((s) => `${s.docTitle} (${s.category})`)
                                .join(' · ')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-[#0B1020] border border-slate-400/15 px-4 py-3 text-xs text-[#94A3B8]">
                Searching verified documents and drafting response...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-slate-400/15 bg-[#0B1020]/60"
        >
          <div className="flex items-end gap-3">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Ask about attendance rules, exam schedules, scholarships, placements..."
              className="flex-1 resize-none rounded-xl bg-[#0B1020] border border-slate-400/20 px-4 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#8B5CF6]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-4 py-3 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-50 text-white transition-colors shrink-0 flex items-center gap-2 text-sm font-medium"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
