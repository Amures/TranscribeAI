/**
 * Groq Whisper API — Free account (no credit card), very generous limits
 * Model: whisper-large-v3-turbo
 * Sign up: https://console.groq.com (email only, no credit card)
 */

const GROQ_TRANSCRIPTION_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';

/**
 * Transcribes an audio/video file using Groq's hosted Whisper model.
 * @param {File} file - The audio/video file to transcribe
 * @param {string|null} language - ISO 639-1 language code (e.g. "en") or null for auto-detect
 * @returns {Promise<string>} - The transcribed text
 */
export async function transcribeAudio(file, language = null) {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey || apiKey === 'your_groq_api_key_here') {
        throw new Error(
            'Missing Groq API key. Get a free key (no credit card) at console.groq.com, then add it to your .env as VITE_GROQ_API_KEY.'
        );
    }

    const formData = new FormData();
    formData.append('file', file, file.name);
    formData.append('model', 'whisper-large-v3-turbo');
    formData.append('response_format', 'json');

    if (language) {
        formData.append('language', language);
    }

    const response = await fetch(GROQ_TRANSCRIPTION_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
        },
        body: formData,
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const message = err?.error?.message || `Transcription failed (${response.status})`;
        throw new Error(message);
    }

    const data = await response.json();
    return data.text || '';
}
