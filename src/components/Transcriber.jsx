import React, { useState, useCallback, useRef } from 'react';
import { LANGUAGES, ACCEPTED_FILE_TYPES, MAX_FILE_SIZE_MB, MAX_FILE_SIZE_BYTES } from '../constants';
import { transcribeAudio } from '../api/transcribeApi';
import { translateText } from '../api/translateApi';

const TRANSCRIPTION_STEPS = [
    'Uploading audio...',
    'Analysing audio...',
    'Processing with Whisper...',
    'Finalising transcription...',
];

export default function Transcriber() {
    const [file, setFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [sourceLang, setSourceLang] = useState('auto');
    const [enableTranslation, setEnableTranslation] = useState(false);
    const [targetLang, setTargetLang] = useState('en');
    const [transcription, setTranscription] = useState('');
    const [translation, setTranslation] = useState('');
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [isTranslating, setIsTranslating] = useState(false);
    const [progressStep, setProgressStep] = useState(0);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);
    const fileInputRef = useRef(null);
    const progressIntervalRef = useRef(null);

    const handleFileSelect = useCallback((selectedFile) => {
        setError('');
        setTranscription('');
        setTranslation('');
        if (!selectedFile) return;

        const isValidType = ACCEPTED_FILE_TYPES.split(',').some(ext =>
            selectedFile.name.toLowerCase().endsWith(ext)
        );

        if (!isValidType) {
            setError('Unsupported file type. Please use MP3, MP4, WAV, M4A, WebM, or OGG.');
            setFile(null);
            return;
        }

        if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
            setError(`File is too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.`);
            setFile(null);
            return;
        }

        setFile(selectedFile);
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const dropped = e.dataTransfer.files[0];
        handleFileSelect(dropped);
    }, [handleFileSelect]);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setIsDragging(false);
    }, []);

    const startProgressSimulation = () => {
        setProgressStep(0);
        let step = 0;
        progressIntervalRef.current = setInterval(() => {
            step++;
            if (step < TRANSCRIPTION_STEPS.length) {
                setProgressStep(step);
            } else {
                clearInterval(progressIntervalRef.current);
            }
        }, 4000);
    };

    const stopProgressSimulation = () => {
        if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
        }
        setProgressStep(TRANSCRIPTION_STEPS.length - 1);
    };

    const handleTranscribe = async () => {
        if (!file) return;
        setError('');
        setTranscription('');
        setTranslation('');
        setIsTranscribing(true);
        startProgressSimulation();

        try {
            const lang = sourceLang === 'auto' ? null : sourceLang;
            const result = await transcribeAudio(file, lang);
            stopProgressSimulation();
            setTranscription(result);

            if (enableTranslation && result) {
                setIsTranslating(true);
                try {
                    // Detect source language for translation (use detected or selected)
                    const detectedLang = sourceLang === 'auto' ? 'en' : sourceLang;
                    const translated = await translateText(result, detectedLang, targetLang);
                    setTranslation(translated);
                } catch (transErr) {
                    setError(`Transcription succeeded but translation failed: ${transErr.message}`);
                } finally {
                    setIsTranslating(false);
                }
            }
        } catch (err) {
            stopProgressSimulation();
            setError(err.message || 'Transcription failed. Please try again.');
        } finally {
            setIsTranscribing(false);
        }
    };

    const handleCopy = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setError('Could not copy to clipboard.');
        }
    };

    const handleDownload = (text, suffix = '') => {
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transcription${suffix ? `_${suffix}` : ''}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const outputText = enableTranslation && translation ? translation : transcription;
    const outputLabel = enableTranslation && translation ? 'Translation' : 'Transcription';

    return (
        <div className="transcriber">
            {/* File Upload */}
            <section className="upload-section">
                <div
                    className={`drop-zone ${isDragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => !file && fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    aria-label="Upload audio or video file"
                    onKeyDown={(e) => e.key === 'Enter' && !file && fileInputRef.current?.click()}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={ACCEPTED_FILE_TYPES}
                        onChange={(e) => handleFileSelect(e.target.files[0])}
                        style={{ display: 'none' }}
                    />
                    {!file ? (
                        <div className="drop-zone-content">
                            <div className="drop-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="17 8 12 3 7 8" />
                                    <line x1="12" y1="3" x2="12" y2="15" />
                                </svg>
                            </div>
                            <p className="drop-title">Drop your audio or video file here</p>
                            <p className="drop-subtitle">or <span className="link-text">click to browse</span></p>
                            <p className="drop-formats">MP3, MP4, WAV, M4A, WebM, OGG · Max {MAX_FILE_SIZE_MB}MB</p>
                        </div>
                    ) : (
                        <div className="file-info">
                            <div className="file-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 18V5l12-2v13" />
                                    <circle cx="6" cy="18" r="3" />
                                    <circle cx="18" cy="16" r="3" />
                                </svg>
                            </div>
                            <div className="file-details">
                                <span className="file-name">{file.name}</span>
                                <span className="file-size">{formatFileSize(file.size)}</span>
                            </div>
                            <button
                                className="remove-file-btn"
                                onClick={(e) => { e.stopPropagation(); setFile(null); setTranscription(''); setTranslation(''); setError(''); }}
                                aria-label="Remove file"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Settings */}
            <section className="transcriber-settings">
                <div className="setting-group">
                    <label htmlFor="source-lang-select" className="setting-label">Audio Language</label>
                    <select
                        id="source-lang-select"
                        className="lang-select"
                        value={sourceLang}
                        onChange={(e) => setSourceLang(e.target.value)}
                    >
                        <option value="auto">Auto-detect</option>
                        {LANGUAGES.map(lang => (
                            <option key={lang.code} value={lang.code}>{lang.name}</option>
                        ))}
                    </select>
                </div>

                <div className="setting-group toggle-group">
                    <label className="toggle-label" htmlFor="translate-toggle">
                        <span className="setting-label">Translate after transcription</span>
                        <div className="toggle-wrapper">
                            <input
                                type="checkbox"
                                id="translate-toggle"
                                className="toggle-input"
                                checked={enableTranslation}
                                onChange={(e) => setEnableTranslation(e.target.checked)}
                            />
                            <span className="toggle-slider"></span>
                        </div>
                    </label>
                </div>

                {enableTranslation && (
                    <div className="setting-group">
                        <label htmlFor="target-lang-select" className="setting-label">Translate to</label>
                        <select
                            id="target-lang-select"
                            className="lang-select"
                            value={targetLang}
                            onChange={(e) => setTargetLang(e.target.value)}
                        >
                            {LANGUAGES.map(lang => (
                                <option key={lang.code} value={lang.code}>{lang.name}</option>
                            ))}
                        </select>
                    </div>
                )}
            </section>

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

            <button
                className="transcribe-btn"
                onClick={handleTranscribe}
                disabled={!file || isTranscribing}
            >
                {isTranscribing ? (
                    <>
                        <span className="spinner"></span>
                        Transcribing...
                    </>
                ) : (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                        Transcribe File
                    </>
                )}
            </button>

            {/* Progress bar */}
            {isTranscribing && (
                <div className="progress-container">
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${((progressStep + 1) / TRANSCRIPTION_STEPS.length) * 100}%` }}
                        ></div>
                    </div>
                    <p className="progress-step">{TRANSCRIPTION_STEPS[progressStep]}</p>
                </div>
            )}

            {/* Output */}
            {(transcription || isTranslating) && (
                <section className="transcription-output">
                    <div className="output-header">
                        <h3 className="output-title">{isTranslating ? 'Translating...' : outputLabel}</h3>
                        {outputText && (
                            <div className="output-actions">
                                <button className="action-btn" onClick={() => handleCopy(outputText)} title="Copy to clipboard">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                    </svg>
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                                <button className="action-btn" onClick={() => handleDownload(outputText, enableTranslation && translation ? 'translated' : '')} title="Download as .txt">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                        <polyline points="7 10 12 15 17 10" />
                                        <line x1="12" y1="15" x2="12" y2="3" />
                                    </svg>
                                    Download .txt
                                </button>
                            </div>
                        )}
                    </div>
                    {isTranslating ? (
                        <div className="output-loading">
                            <span className="spinner"></span>
                            <span>Translating transcription...</span>
                        </div>
                    ) : (
                        <div className="output-text">{outputText}</div>
                    )}
                    <div className="output-meta">
                        <span>{outputText.split(/\s+/).filter(Boolean).length} words</span>
                        <span>{outputText.length} characters</span>
                    </div>
                </section>
            )}
        </div>
    );
}
