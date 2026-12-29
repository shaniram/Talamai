import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Trash2, Minus, Plus } from 'lucide-react';
import { UI_TEXT, TEXT_SIZES } from '../data/i18n.js';
import { SohraiFrieze, SantalEmblem } from './SantalMotifs.jsx';

export function Header({
  theme,
  onToggleTheme,
  displayMode,
  onChangeDisplayMode,
  textSizeIndex,
  onChangeTextSize,
  hasMessages,
  onClearChat,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!confirmOpen) return;
    const handleOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setConfirmOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setConfirmOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [confirmOpen]);

  const modes = [
    { id: 'olchiki', ...UI_TEXT.displayModes.olchiki },
    { id: 'roman', ...UI_TEXT.displayModes.roman },
    { id: 'both', ...UI_TEXT.displayModes.both },
  ];

  const currentSize = TEXT_SIZES[textSizeIndex] || TEXT_SIZES[1];

  return (
    <header className="app-header">
      <SohraiFrieze />
      <div className="header-inner">
        <div className="brand">
          <SantalEmblem size={36} className="brand-emblem" />
          <div className="brand-text">
            <h1 className="brand-title">
              <span className="font-olchiki">{UI_TEXT.appName.olchiki}</span>
              <span className="brand-title-roman">{UI_TEXT.appName.roman}</span>
            </h1>
          </div>
        </div>

        <div className="header-controls">
          {/* Script view toggle */}
          <div
            className="segmented-toggle"
            role="radiogroup"
            aria-label="Reply script display mode"
          >
            {modes.map((m) => (
              <button
                key={m.id}
                id={`mode-${m.id}`}
                type="button"
                role="radio"
                aria-checked={displayMode === m.id}
                className={`seg-btn ${displayMode === m.id ? 'active' : ''}`}
                onClick={() => onChangeDisplayMode(m.id)}
              >
                <span className={m.id === 'roman' ? 'font-roman' : 'font-olchiki'}>
                  {m.id === 'roman' ? m.roman : m.olchiki}
                </span>
                {m.id === 'both' && <span className="seg-sub">Both</span>}
              </button>
            ))}
          </div>

          {/* Utility controls */}
          <div className="utility-group">
            {/* Text size stepper */}
            <div className="size-stepper" role="group" aria-label="Adjust text size">
              <button
                id="size-decrease-btn"
                type="button"
                className="icon-btn"
                onClick={() => onChangeTextSize(Math.max(0, textSizeIndex - 1))}
                disabled={textSizeIndex <= 0}
                aria-label="Decrease text size"
                title={`${UI_TEXT.controls.textSize.olchiki} · Decrease`}
              >
                <Minus size={14} />
              </button>
              <span className="size-indicator" aria-live="polite" title={currentSize.name}>
                {currentSize.label}
              </span>
              <button
                id="size-increase-btn"
                type="button"
                className="icon-btn"
                onClick={() => onChangeTextSize(Math.min(TEXT_SIZES.length - 1, textSizeIndex + 1))}
                disabled={textSizeIndex >= TEXT_SIZES.length - 1}
                aria-label="Increase text size"
                title={`${UI_TEXT.controls.textSize.olchiki} · Increase`}
              >
                <Plus size={14} />
              </button>
            </div>

            {/* Theme toggle */}
            <button
              id="theme-toggle-btn"
              type="button"
              className="icon-btn"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={
                theme === 'dark'
                  ? `${UI_TEXT.controls.lightMode.olchiki} · ${UI_TEXT.controls.lightMode.roman}`
                  : `${UI_TEXT.controls.darkMode.olchiki} · ${UI_TEXT.controls.darkMode.roman}`
              }
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            {/* Clear chat with inline popover */}
            <div className="clear-wrap" ref={popoverRef}>
              <button
                id="clear-chat-btn"
                type="button"
                className="icon-btn clear-btn"
                onClick={() => hasMessages && setConfirmOpen((v) => !v)}
                disabled={!hasMessages}
                aria-label="Clear conversation"
                aria-expanded={confirmOpen}
                title={`${UI_TEXT.controls.clear.olchiki} · ${UI_TEXT.controls.clear.roman}`}
              >
                <Trash2 size={16} />
                <span className="clear-label">{UI_TEXT.controls.clear.roman}</span>
              </button>

              {confirmOpen && (
                <div className="confirm-popover" role="alertdialog" aria-labelledby="clear-dialog-title">
                  <p id="clear-dialog-title" className="confirm-title">
                    <span className="font-olchiki">{UI_TEXT.controls.clearConfirmTitle.olchiki}</span>
                    <span className="confirm-title-roman">{UI_TEXT.controls.clearConfirmTitle.roman}</span>
                  </p>
                  <p className="confirm-desc">
                    <span className="font-olchiki">{UI_TEXT.controls.clearConfirmDesc.olchiki}</span>
                    <br />
                    <span>{UI_TEXT.controls.clearConfirmDesc.roman}</span>
                  </p>
                  <div className="confirm-actions">
                    <button
                      id="clear-cancel-btn"
                      type="button"
                      className="btn-ghost"
                      onClick={() => setConfirmOpen(false)}
                    >
                      {UI_TEXT.controls.confirmNo.roman}
                    </button>
                    <button
                      id="clear-confirm-btn"
                      type="button"
                      className="btn-danger"
                      onClick={() => {
                        setConfirmOpen(false);
                        onClearChat();
                      }}
                    >
                      {UI_TEXT.controls.confirmYes.roman}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
