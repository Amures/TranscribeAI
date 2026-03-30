# TranscribeAI 🌍🎙️

A powerful and elegant AI-powered web application for instant text translation and high-accuracy audio/video transcription.

**Live Demo**: [https://transcribe-ai-eight.vercel.app](https://transcribe-ai-eight.vercel.app)

---

## Features

### 🌐 Text Translator
- **Instant Translation**: Powered by the MyMemory API.
- **Auto-Language Detection**: Automatically identifies the source language as you type.
- **Optimized for Polish**: Accurate mapping and translation for Polish users.
- **Developer Friendly**: Real-time word and character counts with one-click copy.

### 🎙️ File Transcriber
- **Whisper AI**: Utilizes OpenAI's Whisper (v3-turbo) via Groq for ultra-fast transcription.
- **Multi-Format Support**: Handles `.mp3`, `.mp4`, `.wav`, `.m4a`, `.webm`, and `.ogg`.
- **Integrated Translation**: Option to translate transcriptions immediately after processing.
- **Export Options**: Download transcripts as `.txt` files or copy to clipboard.

### ✨ Premium UI/UX
- **Modern Design**: Clean indigo-themed interface inspired by DeepL and Otter.ai.
- **Responsiveness**: Fully optimized for mobile, tablet, and desktop views.
- **Glassmorphism & Animations**: Subtle micro-interactions for a polished experience.

---

## Tech Stack

- **Frontend**: React (Vite)
- **Styling**: Vanilla CSS (Custom Design System)
- **APIs**:
  - [MyMemory API](https://mymemory.translated.net/) (Translation)
  - [Groq Whisper API](https://console.groq.com/) (Transcription)

---

## Setup & Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/Amures/TranscribeAI.git
    cd TranscribeAI
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**:
    Create a `.env` file based on `.env.example`:
    ```env
    VITE_GROQ_API_KEY=your_api_key_here
    ```

4.  **Run Development Server**:
    ```bash
    npm run dev
    ```

---

**Made by Antonio Mures**
