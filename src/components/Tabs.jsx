import React from 'react';

export default function Tabs({ activeTab, onTabChange }) {
    return (
        <div className="tab-navigation" role="tablist">
            <button
                role="tab"
                aria-selected={activeTab === 'translator'}
                className={`tab-btn ${activeTab === 'translator' ? 'active' : ''}`}
                onClick={() => onTabChange('translator')}
            >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 8 6 6" />
                    <path d="m4 14 6-6 2-3" />
                    <path d="M2 5h12" />
                    <path d="M7 2h1" />
                    <path d="m22 22-5-10-5 10" />
                    <path d="M14 18h6" />
                </svg>
                Text Translator
            </button>
            <button
                role="tab"
                aria-selected={activeTab === 'transcriber'}
                className={`tab-btn ${activeTab === 'transcriber' ? 'active' : ''}`}
                onClick={() => onTabChange('transcriber')}
            >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                    <line x1="8" y1="22" x2="16" y2="22" />
                </svg>
                File Transcriber
            </button>
        </div>
    );
}
