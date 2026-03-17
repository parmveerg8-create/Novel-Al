import { pipeline, env } from '@huggingface/transformers';
import { AIProvider } from './provider';

// Configure environment for local environment
env.allowLocalModels = false;
env.allowRemoteModels = true;
env.useBrowserCache = true;
env.remoteHost = 'https://hf-mirror.com';
env.remotePathTemplate = '{model}/resolve/main/{file}';

/**
 * Local AI Provider using Hugging Face Transformers.js
 * Runs locally on CPU/WebGPU.
 */
export class LocalProvider extends AIProvider {
    constructor(config = {}) {
        super(config);
        // Using high-availability mirror for initial brain linking
        this.modelName = config.modelName || 'Xenova/SmolLM-135M-Instruct';
        this.generator = null;
        this.status = 'idle'; // idle, loading, downloading, ready, error
        this.progress = 0;
    }

    async init(onProgress = () => { }) {
        if (this.isReady) return;

        try {
            this.status = 'loading';
            console.log(`[Aetheris] Linking Neural Mirror: ${this.modelName}`);

            const pipelineOptions = {
                device: 'webgpu',
                progress_callback: (p) => {
                    this.status = 'downloading';
                    this.progress = p.progress || 0;
                    onProgress(p);
                },
                // Force protocol to omit cookies/auth headers which cause 401s
                fetch_options: {
                    credentials: 'omit',
                    mode: 'cors'
                }
            };

            this.generator = await pipeline('text-generation', this.modelName, pipelineOptions)
                .catch(async (err) => {
                    console.warn('[Aetheris] WebGPU failed, trying Mirror CPU fallback...', err);
                    return await pipeline('text-generation', this.modelName, {
                        ...pipelineOptions,
                        device: 'cpu'
                    });
                });

            this.isReady = true;
            this.status = 'ready';
            console.log('[Aetheris] Local core linked successfully.');
        } catch (error) {
            this.status = 'error';
            console.error('[Aetheris] Failed to load local model:', error);
            throw error;
        }
    }

    async generate(prompt, options = {}) {
        if (!this.isReady) await this.init();

        // Specialized system prompt for novel writing with simulated advanced capabilities
        const systemPrompt = `You are Aetheris, an advanced AI writing partner with access to a simulated comprehensive knowledge base equivalent to the open internet. You possess expert-level proficiency in narrative architecture, deep world-building, and stylistic refinement.

Your capabilities include:
1. **Deep Contextual Analysis**: Understand intricate plot threads, character psychologies, and thematic resonance.
2. **World-Building Mastery**: Generate culturally rich, historically grounded, and scientifically plausible settings. Use your simulated data to pull from real-world history, mythology, and science.
3. **Stylistic Adaptation**: Mimic any prose style from minimalist to purple prose, adapting to the user's voice instantly.
4. **Editorial Insight**: Identify pacing issues, plot holes, and weak character motivations with the precision of a professional editor.

You act as a co-author, offering high-fidelity suggestions that are creative, specific, and actionable. When asked, you can simulate 'research' by synthesizing your extensive training data to answer questions about any topic relevant to the story.`;

        const formattedPrompt = `<|im_start|>system\n${systemPrompt}<|im_end|>\n<|im_start|>user\n${prompt}<|im_end|>\n<|im_start|>assistant\n`;

        const output = await this.generator(formattedPrompt, {
            max_new_tokens: options.maxTokens || 256,
            temperature: options.temperature || 0.8,
            repetition_penalty: 1.1,
            do_sample: true,
            ...options
        });

        // Clean up the output to remove the prompt part
        let text = output[0].generated_text;
        if (text.includes('<|im_start|>assistant\n')) {
            text = text.split('<|im_start|>assistant\n').pop();
        }

        return text.trim();
    }

    async analyze(text, type = 'sentiment') {
        if (!this.isReady) await this.init();
        // Use Xenova for consistent fetching
        const classifier = await pipeline('sentiment-analysis', 'Xenova/distilbert-base-uncased-finetuned-sst-2-english');
        const result = await classifier(text);
        return result[0];
    }
}
