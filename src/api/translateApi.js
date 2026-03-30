/**
 * MyMemory Translation API — completely free, no API key required
 * Docs: https://mymemory.translated.net/doc/spec.php
 * Limits: 5000 chars/day (anonymous), 50000 chars/day (with email)
 */

const MYMEMORY_URL = 'https://api.mymemory.translated.net';

// Language codes that MyMemory uses (mostly ISO 639-1)
// MyMemory uses "zh-CN" for Chinese, "pt-BR" for Portuguese, etc.
const LANG_CODE_MAP = {
  zh: 'zh-CN',
  pt: 'pt-BR',
  pl: 'pl-PL',
};

function toApiCode(code) {
  return LANG_CODE_MAP[code] || code;
}

/**
 * Detect the language of a given text using MyMemory.
 * MyMemory doesn't have a dedicated /detect endpoint, so we use a heuristic:
 * translate to English and read the detected source from the response.
 * @param {string} text
 * @returns {Promise<string>} ISO 639-1 language code (e.g. "es")
 */
export async function detectLanguage(text) {
  if (!text || !text.trim()) throw new Error('No text to detect.');

  const params = new URLSearchParams({
    q: text.slice(0, 300),
    langpair: 'autodetect|en',
  });

  const response = await fetch(`${MYMEMORY_URL}/get?${params}`);
  if (!response.ok) throw new Error(`Detection failed (${response.status})`);

  const data = await response.json();

  // MyMemory returns the detected language in responseData.detectedLanguage (format "en-GB" or "en")
  const detected =
    data?.responseData?.detectedLanguage ||
    (data?.matches?.[0]?.source) ||
    null;

  if (!detected) return 'en'; // fallback

  // Normalise to 2-letter code
  return detected.split('-')[0].toLowerCase();
}

/**
 * Translate text using MyMemory.
 * @param {string} text
 * @param {string} sourceLang - ISO 639-1 code or "autodetect"
 * @param {string} targetLang - ISO 639-1 code
 * @returns {Promise<string>} Translated text
 */
export async function translateText(text, sourceLang, targetLang) {
  if (!text || !text.trim()) return '';

  const src = sourceLang === 'auto' || !sourceLang ? 'autodetect' : toApiCode(sourceLang);
  const tgt = toApiCode(targetLang);

  // MyMemory has a 500-byte limit per request – chunk if needed
  const chunks = chunkText(text, 490);
  const results = await Promise.all(
    chunks.map(chunk => translateChunk(chunk, src, tgt))
  );

  return results.join(' ');
}

async function translateChunk(text, src, tgt) {
  const params = new URLSearchParams({
    q: text,
    langpair: `${src}|${tgt}`,
  });

  const response = await fetch(`${MYMEMORY_URL}/get?${params}`);
  if (!response.ok) {
    throw new Error(`Translation request failed (${response.status})`);
  }

  const data = await response.json();

  if (data.responseStatus === 403) {
    throw new Error('Daily translation limit reached (5,000 chars). Try again tomorrow.');
  }

  const translated = data?.responseData?.translatedText;
  if (!translated) throw new Error('Empty translation response.');
  return translated;
}

/**
 * Split text into chunks that fit within the byte limit.
 */
function chunkText(text, maxBytes) {
  const encoder = new TextEncoder();
  const words = text.split(' ');
  const chunks = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (encoder.encode(candidate).length > maxBytes) {
      if (current) chunks.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}
