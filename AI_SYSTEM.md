## Aetheris AI System

### Overview
Aetheris uses **SmolLM-135M-Instruct**, a highly optimized instruction-tuned language model that runs entirely in your browser using Transformers.js and WebAssembly/WebGPU.

### Key Features
- **100% Local**: After the initial download (~50MB), the AI works completely offline
- **Privacy-First**: Your conversations never leave your device
- **Fast & Efficient**: Optimized for Apple Silicon and modern CPUs
- **Unrestricted**: Responds to any prompt, creative or analytical

### Model Details
- **Name**: SmolLM-135M-Instruct (ONNX optimized)
- **Size**: ~50MB download
- **Speed**: 10-30 tokens/second on modern hardware
- **Context**: Supports up to 2048 tokens
- **Capabilities**: Creative writing, brainstorming, character development, plot assistance

### First-Time Setup
1. **Initial Download**: The first time you use Aetheris, it will download the AI model from Hugging Face CDN
2. **Progress Tracking**: Watch the download progress in the Aetheris panel header
3. **Automatic Caching**: The model is cached in your browser, so subsequent uses are instant
4. **No Internet Required**: After setup, Aetheris works completely offline

### Usage Tips
- **Be Specific**: The more context you provide, the better the responses
- **Experiment**: Try different temperatures in Settings for varied creativity
- **Patience**: First response may take a few seconds as the model initializes
- **Fallback**: If the model fails to load, check your internet connection for the initial setup

### Technical Architecture
```
User Input → AetherisCore.jsx → AIManager → LocalProvider → Transformers.js → ONNX Runtime → WebGPU/WASM → Response
```

### Troubleshooting
- **"Neural Link Interrupted"**: Ensure internet connection for first-time download
- **Slow Responses**: Close other browser tabs to free up memory
- **Model Won't Load**: Clear browser cache and restart the app
- **WebGPU Errors**: The system automatically falls back to CPU mode

### Future Enhancements
- [ ] Model selection (GPT-2, Phi-2, Llama variants)
- [ ] Fine-tuning on your writing style
- [ ] Offline voice input/output
- [ ] Multi-modal support (images, diagrams)
