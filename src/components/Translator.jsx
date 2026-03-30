import React, { useState, useCallback, useEffect, useRef } from 'react';
import { LANGUAGES } from '../constants';
import { detectLanguage, translateText } from '../api/translateApi';

function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
}

function wordCount(text) {
    return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function Translator() {
    const [sourceText, setSourceText] = useState('');
    const [targetText, setTargetText] = useState('');
    const [sourceLang, setSourceLang] = useState('auto');
    const [detectedLang, setDetectedLang] = useState(null);
    const [targetLang, setTargetLang] = useState('es');
    const [isTranslating, setIsTranslating] = useState(false);
    const [isDetecting, setIsDetecting] = useState(false);
    const [error, setError] = useState('');
    const [copiedSource, setCopiedSource] = useState(false);
    const [copiedTarget, setCopiedTarget] = useState(false);

    const debouncedSourceText = useDebounce(sourceText, 600);
    const translationController = useRef(null);

    // Auto-detect language when source text changes
    useEffect(() => {
        if (!debouncedSourceText || sourceLang !== 'auto') {
            setDetectedLang(null);
            return;
        }
        let cancelled = false;
        const detect = async () => {
            try {
                setIsDetecting(true);
                const lang = await detectLanguage(debouncedSourceText);
                if (!cancelled) setDetectedLang(lang);
            } catch {
                // silently ignore detection errors
            } finally {
                if (!cancelled) setIsDetecting(false);
            }
        };
        detect();
        return () => { cancelled = true; };
    }, [debouncedSourceText, sourceLang]);

    // Auto-translate on input/language change
    useEffect(() => {
        if (!debouncedSourceText.trim()) {
            setTargetText('');
            setError('');
            return;
        }

        if (translationController.current) {
            translationController.current.abort();
        }

        const effectiveSrc = sourceLang === 'auto' ? (detectedLang || 'en') : sourceLang;
        if (effectiveSrc === targetLang) {
            setTargetText(debouncedSourceText);
            return;
        }

        const controller = new AbortController();
        translationController.current = controller;

        const doTranslate = async () => {
            try {
                setIsTranslating(true);
                setError('');
                const result = await translateText(debouncedSourceText, effectiveSrc, targetLang);
                if (!controller.signal.aborted) setTargetText(result);
            } catch (err) {
                if (!controller.signal.aborted) setError(err.message || 'Translation failed.');
            } finally {
                if (!controller.signal.aborted) setIsTranslating(false);
            }
        };

        doTranslate();
        return () => controller.abort();
    }, [debouncedSourceText, sourceLang, targetLang, detectedLang]);

    const handleSwap = () => {
        const newSrc = targetLang;
        const newTgt = sourceLang === 'auto' ? (detectedLang || 'en') : sourceLang;
        setSourceText(targetText);
        setTargetText(sourceText);
        setSourceLang(newSrc);
        setTargetLang(newTgt);
        setDetectedLang(null);
    };

    const handleCopy = async (text, type) => {
        try {
            await navigator.clipboard.writeText(text);
            if (type === 'source') {
                setCopiedSource(true);
                setTimeout(() => setCopiedSource(false), 2000);
            } else {
                setCopiedTarget(true);
                setTimeout(() => setCopiedTarget(false), 2000);
            }
        } catch {
            setError('Could not copy to clipboard.');
        }
    };

    const getDetectedLangName = () => {
        if (!detectedLang) return null;
        return LANGUAGES.find(l => l.code === detectedLang)?.name || detectedLang;
    };

    return (
        <div className="translator">
            {/* Language selectors */}
            <div className="lang-bar">
                <div className="lang-bar-side">
                    <select
                        className="lang-select"
                        value={sourceLang}
                        onChange={(e) => setSourceLang(e.target.value)}
                        aria-label="Source language"
                    >
                        <option value="auto">Auto-detect</option>
                        {LANGUAGES.map(lang => (
                            <option key={lang.code} value={lang.code}>{lang.name}</option>
                        ))}
                    </select>
                    {sourceLang === 'auto' && detectedLang && (
                        <span className="detected-badge">
                            Detected: {getDetectedLangName()}
                            {isDetecting && <span className="mini-spinner"></span>}
                        </span>
                    )}
                    {sourceLang === 'auto' && isDetecting && !detectedLang && (
                        <span className="detected-badge muted">Detecting...</span>
                    )}
                </div>

                <button className="swap-btn" onClick={handleSwap} title="Swap languages" disabled={!targetText}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m16 3 4 4-4 4" />
                        <path d="M20 7H4" />
                        <path d="m8 21-4-4 4-4" />
                        <path d="M4 17h16" />
                    </svg>
                </button>

                <div className="lang-bar-side lang-bar-right">
                    <select
                        className="lang-select"
                        value={targetLang}
                        onChange={(e) => setTargetLang(e.target.value)}
                        aria-label="Target language"
                    >
                        {LANGUAGES.map(lang => (
                            <option key={lang.code} value={lang.code}>{lang.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {error && (
                <div className="error-banner" role="alert">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {error}
                </div>
            )}

            {/* Text areas */}
            <div className="text-panels">
                {/* Source Panel */}
                <div className="text-panel source-panel">
                    <div className="panel-header">
                        <span className="panel-label">Source Text</span>
                        {sourceText && (
                            <button
                                className="icon-btn"
                                onClick={() => handleCopy(sourceText, 'source')}
                                title="Copy source text"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                                {copiedSource ? 'Copied!' : 'Copy'}
                            </button>
                        )}
                        {sourceText && (
                            <button
                                className="icon-btn clear-btn"
                                onClick={() => { setSourceText(''); setTargetText(''); setError(''); }}
                                title="Clear"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        )}
                    </div>
                    <textarea
                        className="text-area"
                        value={sourceText}
                        onChange={(e) => setSourceText(e.target.value)}
                        placeholder="Type or paste your text here…"
                        spellCheck={false}
                        aria-label="Source text input"
                    />
                    <div className="panel-footer">
                        <span>{wordCount(sourceText)} words</span>
                        <span>{sourceText.length} chars</span>
                    </div>
                </div>

                {/* Target Panel */}
                <div className="text-panel target-panel">
                    <div className="panel-header">
                        <span className="panel-label">Translation</span>
                        {targetText && (
                            <button
                                className="icon-btn"
                                onClick={() => handleCopy(targetText, 'target')}
                                title="Copy translation"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                                {copiedTarget ? 'Copied!' : 'Copy'}
                            </button>
                        )}
                    </div>
                    <div className="text-area-output" aria-live="polite" aria-label="Translation output">
                        {isTranslating ? (
                            <div className="translating-indicator">
                                <span className="spinner small"></span>
                                <span>Translating…</span>
                            </div>
                        ) : targetText ? (
                            <p>{targetText}</p>
                        ) : (
                            <p className="placeholder-text">
                                {sourceText ? 'Translation will appear here…' : 'Your translation will appear here'}
                            </p>
                        )}
                    </div>
                    <div className="panel-footer">
                        <span>{wordCount(targetText)} words</span>
                        <span>{targetText.length} chars</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
