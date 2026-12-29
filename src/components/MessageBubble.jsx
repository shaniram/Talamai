import React, { useState, useCallback } from 'react';
import { Copy, Check } from 'lucide-react';
import { UI_TEXT } from '../data/i18n.js';
import { SantalEmblem, DiamondDivider } from './SantalMotifs.jsx';

export function MessageBubble({ message, displayMode }) {
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = useCallback(async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  }, []);

  if (message.role === 'user') {
    return (
      <article className="msg-row msg-row-user" aria-label="Your message">
        <div className="msg-meta msg-meta-user">
          <span className="font-olchiki">{UI_TEXT.youLabel.olchiki}</span>
          <span aria-hidden="true">·</span>
          <span>{UI_TEXT.youLabel.roman}</span>
        </div>
        <div className="msg-bubble-user">
          <p className="msg-user-text">{message.text}</p>
        </div>
      </article>
    );
  }

  const showOlChiki = displayMode === 'both' || displayMode === 'olchiki';
  const showRoman = displayMode === 'both' || displayMode === 'roman';
  const combinedText = `${UI_TEXT.blockLabels.olchiki.olchiki}:\n${message.olchiki}\n\n${UI_TEXT.blockLabels.roman.roman}:\n${message.roman}`;

  return (
    <article className="msg-row msg-row-assistant" aria-label="Santali reply">
      <div className="msg-meta msg-meta-assistant">
        <SantalEmblem size={22} />
        <span className="font-olchiki">{UI_TEXT.assistantLabel.olchiki}</span>
        <span aria-hidden="true">·</span>
        <span>{UI_TEXT.assistantLabel.roman}</span>
      </div>

      <div className="msg-card-assistant">
        {showOlChiki && (
          <div className="script-block script-block-olchiki">
            <div className="script-block-header">
              <span className="script-label script-label-olchiki">
                <span className="script-dot script-dot-terracotta" aria-hidden="true" />
                <span className="font-olchiki">{UI_TEXT.blockLabels.olchiki.olchiki}</span>
                <span className="script-label-sub">· {UI_TEXT.blockLabels.olchiki.roman}</span>
              </span>
              <button
                type="button"
                className={`copy-chip ${copiedKey === 'olchiki' ? 'copied' : ''}`}
                onClick={() => handleCopy(message.olchiki, 'olchiki')}
                aria-label="Copy Ol Chiki reply"
              >
                {copiedKey === 'olchiki' ? <Check size={13} /> : <Copy size={13} />}
                <span>
                  {copiedKey === 'olchiki' ? UI_TEXT.controls.copied.roman : UI_TEXT.controls.copy.roman}
                </span>
              </button>
            </div>
            <p className="msg-text-olchiki font-olchiki" lang="sat-Olck">
              {message.olchiki}
            </p>
          </div>
        )}

        {showOlChiki && showRoman && <DiamondDivider />}

        {showRoman && (
          <div className="script-block script-block-roman">
            <div className="script-block-header">
              <span className="script-label script-label-roman">
                <span className="script-dot script-dot-forest" aria-hidden="true" />
                <span className="font-olchiki">{UI_TEXT.blockLabels.roman.olchiki}</span>
                <span className="script-label-sub">· {UI_TEXT.blockLabels.roman.roman}</span>
              </span>
              <button
                type="button"
                className={`copy-chip ${copiedKey === 'roman' ? 'copied' : ''}`}
                onClick={() => handleCopy(message.roman, 'roman')}
                aria-label="Copy Roman transliteration"
              >
                {copiedKey === 'roman' ? <Check size={13} /> : <Copy size={13} />}
                <span>
                  {copiedKey === 'roman' ? UI_TEXT.controls.copied.roman : UI_TEXT.controls.copy.roman}
                </span>
              </button>
            </div>
            <p className="msg-text-roman font-roman" lang="sat-Latn">
              {message.roman}
            </p>
          </div>
        )}

        {displayMode === 'both' && (
          <div className="msg-card-footer">
            <button
              type="button"
              className={`copy-both-btn ${copiedKey === 'both' ? 'copied' : ''}`}
              onClick={() => handleCopy(combinedText, 'both')}
              aria-label="Copy both Ol Chiki and Roman replies"
            >
              {copiedKey === 'both' ? <Check size={13} /> : <Copy size={13} />}
              <span className="font-olchiki">
                {copiedKey === 'both' ? UI_TEXT.controls.copied.olchiki : UI_TEXT.controls.copyBoth.olchiki}
              </span>
              <span className="copy-both-roman">
                · {copiedKey === 'both' ? UI_TEXT.controls.copied.roman : UI_TEXT.controls.copyBoth.roman}
              </span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
