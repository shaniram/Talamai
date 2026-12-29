import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, Keyboard, AlertCircle, RefreshCw, Info } from 'lucide-react';
import { Header } from './components/Header.jsx';
import { WelcomeScreen } from './components/WelcomeScreen.jsx';
import { MessageBubble } from './components/MessageBubble.jsx';
import { OlChikiKeyboard } from './components/OlChikiKeyboard.jsx';
import { ThinkingGlyphs } from './components/SantalMotifs.jsx';
import { UI_TEXT, TEXT_SIZES } from './data/i18n.js';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const STORAGE_KEYS = {
  theme: 'talamai-theme',
  displayMode: 'talamai-display-mode',
  textSize: 'talamai-text-size',
  kbHints: 'talamai-kb-hints',
};

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialDisplayMode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.displayMode);
    if (saved === 'olchiki' || saved === 'roman' || saved === 'both') return saved;
  } catch {
    // ignore storage errors
  }
  return 'both';
}

function getInitialTextSize() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.textSize);
    if (raw === null) return 1; // Medium
    const saved = Number(raw);
    if (Number.isInteger(saved) && saved >= 0 && saved < TEXT_SIZES.length) return saved;
  } catch {
    // ignore storage errors
  }
  return 1; // Medium
}

function getInitialKbHints() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.kbHints);
    if (saved === 'false') return false;
  } catch {
    // ignore storage errors
  }
  return true;
}

export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [displayMode, setDisplayMode] = useState(getInitialDisplayMode);
  const [textSizeIndex, setTextSizeIndex] = useState(getInitialTextSize);
  const [kbHints, setKbHints] = useState(getInitialKbHints);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState(null); // { code, lastPrompt }
  const [health, setHealth] = useState({
    checked: false,
    provider: 'nvidia',
    apiKeyConfigured: true,
    modelConfigured: true,
  });

  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Sync theme attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Sync display mode
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.displayMode, displayMode);
    } catch {
      // ignore
    }
  }, [displayMode]);

  // Sync adjustable font scale CSS custom property
  useEffect(() => {
    const scale = TEXT_SIZES[textSizeIndex]?.scale ?? 1;
    document.documentElement.style.setProperty('--chat-scale', String(scale));
    try {
      localStorage.setItem(STORAGE_KEYS.textSize, String(textSizeIndex));
    } catch {
      // ignore
    }
  }, [textSizeIndex]);

  // Sync keyboard hint preference
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.kbHints, String(kbHints));
    } catch {
      // ignore
    }
  }, [kbHints]);

  // Check backend configuration status on mount
  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/health`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setHealth({
          checked: true,
          provider: data?.provider || 'nvidia',
          apiKeyConfigured: Boolean(data?.apiKeyConfigured),
          modelConfigured: Boolean(data?.modelConfigured),
        });
      })
      .catch(() => {
        if (!active) return;
        setHealth({ checked: true, provider: 'nvidia', apiKeyConfigured: true, modelConfigured: true });
      });
    return () => {
      active = false;
    };
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    if (messages.length > 0 || isLoading || errorState) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isLoading, errorState]);

  // Auto-resize textarea smoothly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 150)}px`;
  }, [input]);

  // Send message to backend
  const sendMessage = useCallback(
    async (rawText, { isRetry = false } = {}) => {
      const text = rawText.trim();
      if (!text || isLoading) return;

      setErrorState(null);

      // Build history; when retrying, exclude the trailing user message already added
      const historyPayload = messages.map((msg) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        text: msg.role === 'user' ? msg.text : JSON.stringify({ olchiki: msg.olchiki, roman: msg.roman }),
      }));

      if (!isRetry) {
        const userMsg = {
          id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'user',
          text,
        };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
      }

      setIsLoading(true);
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch(`${API_BASE}/api/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: isRetry ? historyPayload.slice(0, -1) : historyPayload,
          }),
          signal: controller.signal,
        });

        let data = {};
        try {
          data = await response.json();
        } catch {
          data = {};
        }

        if (!response.ok) {
          setErrorState({
            code: data?.code || 'DEFAULT',
            lastPrompt: text,
          });
          return;
        }

        if (!data?.olchiki || !data?.roman) {
          setErrorState({
            code: 'INVALID_RESPONSE',
            lastPrompt: text,
          });
          return;
        }

        const assistantMsg = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          olchiki: data.olchiki,
          roman: data.roman,
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setErrorState({
          code: 'NETWORK_ERROR',
          lastPrompt: text,
        });
      } finally {
        setIsLoading(false);
        abortControllerRef.current = null;
        textareaRef.current?.focus();
      }
    },
    [isLoading, messages]
  );

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Cursor-aware insert for the on-screen Ol Chiki keyboard
  const handleInsertChar = useCallback((char) => {
    const el = textareaRef.current;
    if (!el) {
      setInput((prev) => prev + char);
      return;
    }
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const nextValue = el.value.slice(0, start) + char + el.value.slice(end);
    setInput(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const nextPos = start + char.length;
      el.setSelectionRange(nextPos, nextPos);
    });
  }, []);

  const handleBackspace = useCallback(() => {
    const el = textareaRef.current;
    if (!el) {
      setInput((prev) => Array.from(prev).slice(0, -1).join(''));
      return;
    }
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;

    let nextValue;
    let nextPos;
    if (start !== end) {
      nextValue = el.value.slice(0, start) + el.value.slice(end);
      nextPos = start;
    } else if (start > 0) {
      const beforeChars = Array.from(el.value.slice(0, start));
      const removed = beforeChars.pop() || '';
      nextValue = beforeChars.join('') + el.value.slice(end);
      nextPos = start - removed.length;
    } else {
      return;
    }

    setInput(nextValue);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextPos, nextPos);
    });
  }, []);

  const handleClearChat = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setMessages([]);
    setErrorState(null);
    setIsLoading(false);
    textareaRef.current?.focus();
  }, []);

  const activeError = errorState
    ? UI_TEXT.errorMessages[errorState.code] || UI_TEXT.errorMessages.DEFAULT
    : null;

  const needsSetup = health.checked && (!health.apiKeyConfigured || !health.modelConfigured);

  return (
    <div className="app-shell">
      <a href="#message-input" className="skip-link">
        Skip to message input
      </a>

      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        displayMode={displayMode}
        onChangeDisplayMode={setDisplayMode}
        textSizeIndex={textSizeIndex}
        onChangeTextSize={setTextSizeIndex}
        hasMessages={messages.length > 0}
        onClearChat={handleClearChat}
      />

      <main className="chat-main" aria-label="Chat conversation">
        <div className="chat-container">
          {needsSetup && (
            <aside className="setup-banner" role="status" aria-live="polite">
              <Info size={18} className="setup-banner-icon" aria-hidden="true" />
              <div className="setup-banner-content">
                <p className="setup-banner-title">
                  <span className="font-olchiki">{UI_TEXT.setupBanner.titleOlchiki}</span>
                  <span>·</span>
                  <span>{UI_TEXT.setupBanner.titleRoman}</span>
                </p>
                <p className="setup-banner-body font-olchiki">{UI_TEXT.setupBanner.bodyOlchiki}</p>
                <p className="setup-banner-body">
                  Add{' '}
                  <code>{health.provider === 'gemini' ? 'GEMINI_API_KEY' : 'NVIDIA_API_KEY'}</code>{' '}
                  and{' '}
                  <code>{health.provider === 'gemini' ? 'GEMINI_MODEL' : 'NVIDIA_MODEL'}</code> on
                  the backend server (see <code>.env.example</code>) and restart to start chatting.
                </p>
              </div>
            </aside>
          )}

          {messages.length === 0 ? (
            <WelcomeScreen
              onSelectPrompt={(prompt) => sendMessage(prompt)}
              disabled={isLoading}
            />
          ) : (
            <div className="msg-list" role="log" aria-live="polite" aria-relevant="additions">
              {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} displayMode={displayMode} />
              ))}
            </div>
          )}

          {isLoading && (
            <div className="msg-row msg-row-assistant" role="status" aria-live="polite">
              <div className="loading-card">
                <ThinkingGlyphs />
                <div className="loading-text">
                  <span className="loading-olchiki font-olchiki">{UI_TEXT.thinking.olchiki}</span>
                  <span className="loading-roman">{UI_TEXT.thinking.roman}</span>
                </div>
              </div>
            </div>
          )}

          {activeError && errorState && (
            <div className="error-banner" role="alert">
              <div className="error-content">
                <AlertCircle size={18} className="error-icon" aria-hidden="true" />
                <div>
                  <p className="error-olchiki font-olchiki">{activeError.olchiki}</p>
                  <p className="error-roman">{activeError.roman}</p>
                </div>
              </div>
              <button
                id="retry-btn"
                type="button"
                className="retry-btn"
                onClick={() => sendMessage(errorState.lastPrompt, { isRetry: true })}
              >
                <RefreshCw size={14} />
                <span>{UI_TEXT.controls.retry.roman}</span>
              </button>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="composer-dock">
        <div className="composer-inner">
          <OlChikiKeyboard
            isOpen={keyboardOpen}
            onClose={() => setKeyboardOpen(false)}
            onInsert={handleInsertChar}
            onBackspace={handleBackspace}
            onSend={handleSubmit}
            showHints={kbHints}
            onToggleHints={() => setKbHints((h) => !h)}
            canSend={Boolean(input.trim()) && !isLoading}
          />

          <form className="composer-form" onSubmit={handleSubmit}>
            <button
              id="keyboard-toggle-btn"
              type="button"
              className={`kb-toggle-btn ${keyboardOpen ? 'active' : ''}`}
              onClick={() => setKeyboardOpen((open) => !open)}
              aria-expanded={keyboardOpen}
              aria-controls="olchiki-keyboard"
              aria-label={keyboardOpen ? 'Hide Ol Chiki keyboard' : 'Open Ol Chiki keyboard'}
              title={`${UI_TEXT.controls.keyboard.olchiki} · ${UI_TEXT.controls.keyboard.roman}`}
            >
              <Keyboard size={18} />
            </button>

            <textarea
              id="message-input"
              ref={textareaRef}
              className="composer-input"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`${UI_TEXT.placeholder.olchiki}  ${UI_TEXT.placeholder.roman}`}
              aria-label="Message input (Santali, English, Bengali, or Hindi)"
              maxLength={4000}
              disabled={isLoading}
            />

            <button
              id="send-btn"
              type="submit"
              className="send-btn"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              title={`${UI_TEXT.controls.send.olchiki} · ${UI_TEXT.controls.send.roman}`}
            >
              <span className="send-label-text font-olchiki">{UI_TEXT.controls.send.olchiki}</span>
              <Send size={16} />
            </button>
          </form>

          <p className="footer-note">
            <span className="font-olchiki">{UI_TEXT.footerNote.olchiki}</span>
            <span>{UI_TEXT.footerNote.roman}</span>
          </p>
        </div>
      </footer>
    </div>
  );
}
