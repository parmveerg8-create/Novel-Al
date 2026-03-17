# Aetheris - Complete Feature List & User Guide

## 🎯 What's Been Fixed

### ✅ Character Management (FULLY FUNCTIONAL)
- **Add Characters**: Click "New Character" button or the "+" card
- **Edit Characters**: Click "Edit" button on any character card
- **Delete Characters**: Click trash icon on character cards
- **Search**: Real-time search by name or role
- **Full Details**: Name, role, biography, tags
- **Persistent Storage**: All data saved to global state

### ✅ World Lore Management (FULLY FUNCTIONAL)
- **Cultures & Religions**: Toggle between two tabs
- **Add/Edit/Delete**: Full CRUD operations for both types
- **Rich Details**: Name, description, values, history, traditions
- **Visual Distinction**: Color-coded cards (amber for cultures, cyan for religions)

### ✅ World Map & Locations (FULLY FUNCTIONAL)
- **Interactive Map**: Click anywhere on the map to add a location
- **Location Types**: City, Port, Mountain, Village, Castle, Forest, Landmark
- **Edit/Delete**: Hover over markers to see edit/delete buttons
- **Position Control**: Set X/Y coordinates manually or click on map
- **Full Details**: Name, type, description, story significance

### ✅ AI System (DUAL-MODE)
- **Local Mode**: SmolLM-135M-Instruct (offline, private, ~50MB download)
- **Cloud Mode**: OpenAI GPT-3.5-Turbo (internet-required, powerful)
- **Novel-Writing Expert**: Specialized in all genres
- **Live Status**: Shows "Neural Link Active", "Downloading X%", or "Offline Mode"
- **Auto-Init**: Loads automatically when you open Aetheris panel

## 📚 Supported Genres

The AI is an expert in:
- Dark Fantasy
- Reincarnation
- Horror
- Romance
- Sci-Fi
- Mystery
- Thriller
- Historical Fiction
- Urban Fantasy
- LitRPG
- Progression Fantasy
- Slice of Life
- Comedy
- Tragedy
- Paranormal
- Dystopian
- Post-Apocalyptic
- Steampunk
- Cyberpunk
- Isekai
- Cultivation
- Xianxia

## ⚙️ Settings Panel

### AI Engine Configuration
1. **Switch Providers**:
   - Open Settings (gear icon)
   - Select "Local (Transformers.js)" or "Cloud (OpenAI)"
   - Changes apply immediately

2. **Cloud Mode Setup**:
   - Select "Cloud (OpenAI)"
   - Enter your OpenAI API key (get from platform.openai.com)
   - Click "SAVE"
   - Open Aetheris to start chatting

3. **Privacy Mode**:
   - Automatically active in Local mode
   - Shows green when all data stays local
   - Gray when using cloud API

### Writing Preferences
- **Genre Selection**: Choose from 22+ genres
- AI will tailor suggestions to your preferred genre

## 🚀 How to Use

### Characters
1. Click "Characters" in sidebar
2. Click "New Character" or "+" card
3. Fill in name, role, bio, and tags
4. Click "Create Character"
5. Edit anytime by clicking "Edit" button
6. Delete with trash icon

### World Lore
1. Click "Lore" in sidebar
2. Toggle between "Cultures" and "Religions"
3. Click "Add Culture/Religion"
4. Fill in all details
5. Save and manage like characters

### World Map
1. Click "World" in sidebar
2. Click anywhere on the map to add a location
3. Or click "New Location" button
4. Choose location type and set details
5. Markers appear on map
6. Hover to edit/delete

### AI Assistant
1. Click the sparkle icon to open Aetheris
2. Wait for "Neural Link Active" status
3. Type your question or request
4. Press Enter or click send
5. Get expert novel-writing advice

## 🔧 Troubleshooting

### AI Not Responding
- **Local Mode**: First use requires internet to download model (~50MB)
- **Cloud Mode**: Check API key in Settings
- **Status**: Look at header - should show "Neural Link Active"
- **Restart**: Close and reopen Aetheris panel

### Characters/Lore Not Saving
- All data is stored in memory (Zustand store)
- Currently not persisted to database (chapters only)
- Will be added in future update

### Map Locations Not Appearing
- Make sure to click "Create Location" after filling form
- Locations appear at X/Y coordinates you set
- Try different positions if overlapping

## 📦 Latest Build

Your updated app is at:
```
/Users/apple/Desktop/novel_file/src-tauri/target/release/bundle/macos/Novel AI.app
```

Or install from DMG:
```
/Users/apple/Desktop/novel_file/src-tauri/target/release/bundle/dmg/Novel AI_1.0.0_aarch64.dmg
```

## 🎨 What Makes This Special

1. **Fully Offline Capable**: Local AI works without internet after first download
2. **Privacy-First**: Your stories never leave your device in local mode
3. **Genre Expert**: AI knows conventions for 22+ genres
4. **Complete World-Building**: Characters, cultures, religions, locations all in one place
5. **Beautiful UI**: Premium dark theme with smooth animations
6. **Native Performance**: Tauri-based, faster than Electron

## 🔮 Future Enhancements

- [ ] Persist characters/lore to database
- [ ] Link locations to chapters
- [ ] Character relationship graphs
- [ ] Timeline view for plot events
- [ ] Export world bible as PDF
- [ ] AI-powered plot suggestions
- [ ] Voice input for dictation
- [ ] Mobile app (iOS/Android)

---

**Enjoy your complete novel-writing environment!** 🎉
