import { LocalProvider } from './local-provider';
import { CloudProvider } from './cloud-provider';
import { GeminiProvider } from './gemini-provider';

/**
 * Aetheris Neural Manager
 * Coordinates the 'Universal Brain' system.
 * Automatically connects to 'Neural Link' (Cloud) when internet is present.
 */
class AIManager {
    constructor() {
        this.providers = {
            local: new LocalProvider(),
            openai: new CloudProvider(),
            gemini: new GeminiProvider(),
        };
        this.isOnline = navigator.onLine;
        this.setupConnectivityMonitor();
    }

    setupConnectivityMonitor() {
        window.addEventListener('online', () => {
            console.log('[Aetheris] Neural Link Restored (Online)');
            this.isOnline = true;
        });
        window.addEventListener('offline', () => {
            console.log('[Aetheris] Neural Link Interrupted (Offline Mode)');
            this.isOnline = false;
        });
    }

    async setProvider(name) {
        this.activeProvider = name;
        await this.providers[name]?.init();
    }

    /**
     * The Master Generation Method
     * Uses 'Universal Intelligence' logic to pick the best brain.
     */
    async generate(prompt, options) {
        // Determine the best available brain
        let brain = 'local';

        if (this.isOnline) {
            // Priority: Cloud Hybrid > Cloud Specific > Local
            const mode = this.activeProvider || 'openai';
            brain = mode === 'local' ? 'openai' : mode; // Upgrade local to openai if online
        }

        if (brain === 'hybrid' && this.isOnline) {
            console.log('[Aetheris] Neural Link: Running Hybrid Multi-Brain Analysis...');
            try {
                const analysis = await this.providers.gemini.generate(
                    `Deep Context Briefing for high-fidelity prose: ${prompt}`
                );
                return await this.providers.openai.generate(
                    `Neural Analysis: ${analysis}\n\nTask: ${prompt}`
                );
            } catch (err) {
                console.warn('[Aetheris] Hybrid Link failed, falling back to Primary Neural Link.');
                return await this.providers.openai.generate(prompt, options);
            }
        }

        const provider = this.isOnline ? this.providers[brain] : this.providers.local;

        try {
            return await provider.generate(prompt, options);
        } catch (error) {
            console.error(`[Aetheris] ${brain} brain failed:`, error);
            if (brain !== 'local') return await this.providers.local.generate(prompt, options);
            throw error;
        }
    }

    setApiKey(key, brain = 'openai') {
        if (this.providers[brain]) {
            this.providers[brain].setApiKey(key);
        }
    }

    getConnectivity() {
        return this.isOnline;
    }
}

export const aiManager = new AIManager();
