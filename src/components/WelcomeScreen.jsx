import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { UI_TEXT, SUGGESTED_PROMPTS } from '../data/i18n.js';
import { SantalEmblem } from './SantalMotifs.jsx';

export function WelcomeScreen({ onSelectPrompt, disabled }) {
  return (
    <section className="welcome-screen" aria-label="Welcome">
      <div className="welcome-hero">
        <SantalEmblem size={60} className="welcome-emblem" />
        <h2 className="welcome-title font-olchiki" lang="sat-Olck">
          {UI_TEXT.welcomeTitle.olchiki}
        </h2>
        <p className="welcome-title-roman" lang="sat-Latn">
          {UI_TEXT.welcomeTitle.roman}
        </p>

        <p className="welcome-desc font-olchiki" lang="sat-Olck">
          {UI_TEXT.welcomeBody.olchiki}
        </p>
        <p className="welcome-desc-roman" lang="sat-Latn">
          {UI_TEXT.welcomeBody.roman}
        </p>

        <div className="lang-tags" aria-label="Supported input languages">
          {UI_TEXT.acceptedLanguages.map((label) => (
            <span key={label} className="lang-tag">
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="suggestions-section">
        <p className="suggestions-heading">
          <span className="font-olchiki">{UI_TEXT.suggestedHeading.olchiki}</span>
          <span aria-hidden="true">·</span>
          <span>{UI_TEXT.suggestedHeading.roman}</span>
        </p>
        <div className="suggestions-grid">
          {SUGGESTED_PROMPTS.map((item) => (
            <button
              key={item.id}
              id={`prompt-${item.id}`}
              type="button"
              className="suggestion-card"
              onClick={() => onSelectPrompt(item.sendText)}
              disabled={disabled}
            >
              <div className="suggestion-top">
                <span className="suggestion-hint">{item.hint}</span>
                <ArrowUpRight size={15} className="suggestion-arrow" aria-hidden="true" />
              </div>
              <span className="suggestion-olchiki font-olchiki">{item.olchiki}</span>
              <span className="suggestion-roman">{item.roman}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
