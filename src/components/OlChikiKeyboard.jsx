import React, { useState } from 'react';
import { Delete, CornerDownLeft, Space, Eye, EyeOff, X } from 'lucide-react';
import {
  OLCHIKI_LETTER_ROWS,
  OLCHIKI_MODIFIERS,
  OLCHIKI_DIGITS,
  OLCHIKI_VOWELS,
} from '../data/olchiki.js';
import { UI_TEXT } from '../data/i18n.js';

export function OlChikiKeyboard({
  isOpen,
  onClose,
  onInsert,
  onBackspace,
  onSend,
  showHints,
  onToggleHints,
  canSend,
}) {
  const [activeTab, setActiveTab] = useState('letters');

  if (!isOpen) return null;

  return (
    <section
      id="olchiki-keyboard"
      className="kb-drawer"
      aria-label="Ol Chiki on-screen keyboard"
    >
      <div className="kb-header">
        <div className="kb-tabs" role="tablist" aria-label="Keyboard sections">
          <button
            id="kb-tab-letters"
            type="button"
            role="tab"
            aria-selected={activeTab === 'letters'}
            className={`kb-tab ${activeTab === 'letters' ? 'active' : ''}`}
            onClick={() => setActiveTab('letters')}
          >
            <span className="font-olchiki">{UI_TEXT.keyboardTabs.letters.olchiki}</span>
            <span className="kb-tab-roman">{UI_TEXT.keyboardTabs.letters.roman}</span>
          </button>
          <button
            id="kb-tab-modifiers"
            type="button"
            role="tab"
            aria-selected={activeTab === 'modifiers'}
            className={`kb-tab ${activeTab === 'modifiers' ? 'active' : ''}`}
            onClick={() => setActiveTab('modifiers')}
          >
            <span className="font-olchiki">{UI_TEXT.keyboardTabs.modifiers.olchiki}</span>
            <span className="kb-tab-roman">{UI_TEXT.keyboardTabs.modifiers.roman}</span>
          </button>
          <button
            id="kb-tab-digits"
            type="button"
            role="tab"
            aria-selected={activeTab === 'digits'}
            className={`kb-tab ${activeTab === 'digits' ? 'active' : ''}`}
            onClick={() => setActiveTab('digits')}
          >
            <span className="font-olchiki">{UI_TEXT.keyboardTabs.digits.olchiki}</span>
            <span className="kb-tab-roman">{UI_TEXT.keyboardTabs.digits.roman}</span>
          </button>
        </div>

        <div className="kb-header-actions">
          <button
            id="kb-toggle-hints"
            type="button"
            className={`kb-icon-btn ${showHints ? 'active' : ''}`}
            onClick={onToggleHints}
            aria-pressed={showHints}
            title="Toggle phonetic hints"
          >
            {showHints ? <Eye size={14} /> : <EyeOff size={14} />}
            <span className="kb-hints-label">{UI_TEXT.controls.phoneticHints.roman}</span>
          </button>
          <button
            id="kb-close-btn"
            type="button"
            className="kb-icon-btn"
            onClick={onClose}
            aria-label="Hide Ol Chiki keyboard"
            title={`${UI_TEXT.controls.hideKeyboard.olchiki} · ${UI_TEXT.controls.hideKeyboard.roman}`}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="kb-body">
        {activeTab === 'letters' && (
          <div className="kb-matrix" role="group" aria-label="Ol Chiki 30 letters">
            {OLCHIKI_LETTER_ROWS.map((row, rowIndex) => (
              <div className="kb-row" key={rowIndex}>
                {row.map((key) => {
                  const isVowel = OLCHIKI_VOWELS.includes(key.char);
                  return (
                    <button
                      key={key.char}
                      type="button"
                      className={`kb-key ${isVowel ? 'kb-key-vowel' : ''}`}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onInsert(key.char)}
                      aria-label={`Ol Chiki letter ${key.name} (${key.roman})`}
                      title={`${key.name} (${key.roman})`}
                    >
                      <span className="kb-glyph font-olchiki">{key.char}</span>
                      {showHints && <span className="kb-hint">{key.roman}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'modifiers' && (
          <div className="kb-grid-alt" role="group" aria-label="Ol Chiki modifiers and punctuation">
            {OLCHIKI_MODIFIERS.map((key) => (
              <button
                key={key.char}
                type="button"
                className="kb-key kb-key-alt"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onInsert(key.char)}
                aria-label={key.name}
                title={key.name}
              >
                <span className="kb-glyph font-olchiki">{key.char}</span>
                {showHints && <span className="kb-hint kb-hint-wide">{key.roman}</span>}
              </button>
            ))}
          </div>
        )}

        {activeTab === 'digits' && (
          <div className="kb-grid-digits" role="group" aria-label="Ol Chiki digits 0 to 9">
            {OLCHIKI_DIGITS.map((key) => (
              <button
                key={key.char}
                type="button"
                className="kb-key"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onInsert(key.char)}
                aria-label={`Ol Chiki digit ${key.name} (${key.roman})`}
                title={`${key.name} (${key.roman})`}
              >
                <span className="kb-glyph font-olchiki">{key.char}</span>
                {showHints && <span className="kb-hint">{key.roman}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="kb-action-row">
        <button
          id="kb-space-btn"
          type="button"
          className="kb-action-btn kb-action-space"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onInsert(' ')}
          aria-label="Insert space"
        >
          <Space size={15} />
          <span className="font-olchiki">{UI_TEXT.controls.space.olchiki}</span>
          <span className="kb-action-roman">{UI_TEXT.controls.space.roman}</span>
        </button>

        <button
          id="kb-backspace-btn"
          type="button"
          className="kb-action-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onBackspace}
          aria-label="Delete last character"
        >
          <Delete size={15} />
          <span className="font-olchiki">{UI_TEXT.controls.backspace.olchiki}</span>
        </button>

        <button
          id="kb-send-btn"
          type="button"
          className="kb-action-btn kb-action-send"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onSend}
          disabled={!canSend}
          aria-label="Send message"
        >
          <CornerDownLeft size={15} />
          <span className="font-olchiki">{UI_TEXT.controls.send.olchiki}</span>
        </button>
      </div>
    </section>
  );
}
