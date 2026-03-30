import React, { useState } from 'react';
import Tabs from './components/Tabs';
import Translator from './components/Translator';
import Transcriber from './components/Transcriber';

export default function App() {
  const [activeTab, setActiveTab] = useState('translator');

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </div>
            <div>
              <h1 className="brand-name">TranscribeAI</h1>
              <p className="brand-tagline">Translate & Transcribe with AI</p>
            </div>
          </div>
          <div className="header-badges">
            <span className="badge">Free Translation</span>
            <span className="badge">Free Transcription</span>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          <Tabs activeTab={activeTab} onTabChange={setActiveTab} />
          <div className="tab-content" role="tabpanel">
            {activeTab === 'translator' ? <Translator /> : <Transcriber />}
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>Built with <a href="https://mymemory.translated.net" target="_blank" rel="noopener noreferrer">MyMemory</a> &amp; <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer">Groq Whisper</a></p>
        <p style={{ marginTop: '8px', opacity: 0.8, fontWeight: 500 }}>Made by Antonio Mures</p>
      </footer>
    </div>
  );
}
