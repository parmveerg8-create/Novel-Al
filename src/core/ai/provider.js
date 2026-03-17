/**
 * Base class for AI Providers.
 * This abstraction allows swapping between local and remote models seamlessly.
 */
export class AIProvider {
    constructor(config = {}) {
        this.config = config;
        this.isReady = false;
    }

    async init() {
        throw new Error('init() must be implemented');
    }

    async generate(prompt, options = {}) {
        throw new Error('generate() must be implemented');
    }

    async analyze(text, type = 'general') {
        throw new Error('analyze() must be implemented');
    }

    getStatus() {
        return this.isReady ? 'ready' : 'initializing';
    }
}
