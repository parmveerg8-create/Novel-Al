# Aetheris Official Native Architecture

This application has been rebuilt as a standalone native application using **Tauri 2.0** and **Rust**, completely independent of the bulky Electron framework.

## Core Pillars
1. **Performance**: Rust-powered backend for blazing-fast local processing.
2. **Privacy**: Zero external dependencies. All data (SQLite) and AI (Transformers.js) stay on your machine.
3. **Cross-Platform**: Unified codebase for macOS, Windows, Linux, and Mobile (iOS/Android).

## Tech Stack
- **Frontend**: React 19 + Vite 7 + Tailwind CSS v4.
- **Backend (Native)**: Rust (Tauri 2.0).
- **Database**: SQLite (managed via Rust `rusqlite` for persistence).
- **AI Engine**: Local Transformers.js + Rust bridge.
- **State Management**: Zustand (Native Tauri Invoke sync).

## Data Flow
1. User interacts with React UI.
2. UI calls Tauri `invoke()` which bridges to high-performance Rust commands.
3. Rust manages the local `novel.db` SQLite file in the application's data directory.
4. AI responses are generated locally via the browser-based neural engine (webgpu/cpu).

## Build Instructions
1. Install Rust: `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`
2. Run Dev: `npm run app`
3. Build Production: `npm run build-app`
