import { GoogleGenerativeAI } from "@google/generative-ai";
import { AIProvider } from './provider';
import { TOOL_DEFINITIONS } from './tools';

/**
 * Gemini Provider using Google Generative AI SDK
 */
export class GeminiProvider extends AIProvider {
    constructor(config = {}) {
        super(config);
        this.apiKey = config.apiKey || '';
        this.modelName = config.model || 'gemini-1.5-pro';
        this.client = null;
    }

    async init() {
        if (!this.apiKey) return;
        this.genAI = new GoogleGenerativeAI(this.apiKey);
        this.isReady = true;
    }

    async generate(prompt, options = {}) {
        if (!this.apiKey) {
            throw new Error('Gemini API key not configured. Please add your key in Settings.');
        }

        const model = this.genAI.getGenerativeModel({
            model: this.modelName,
            tools: [{
                functionDeclarations: TOOL_DEFINITIONS.map(t => ({
                    name: t.name,
                    description: t.description,
                    parameters: t.parameters
                }))
            }],
        });

        const chat = model.startChat();
        let result = await chat.sendMessage(prompt);
        let response = result.response;

        // Tool-calling loop
        const calls = response.functionCalls();
        if (calls && calls.length > 0) {
            const toolResults = [];
            for (const call of calls) {
                // Execute tool
                const { executeTool } = await import('./tools');
                const toolOutput = await executeTool(call.name, call.args);

                toolResults.push({
                    functionResponse: {
                        name: call.name,
                        response: { content: toolOutput }
                    }
                });
            }

            // Send results back to AI
            result = await chat.sendMessage(toolResults);
            response = result.response;
        }

        return response.text();
    }

    /**
     * Advanced generation with tool support
     */
    async generateWithTools(prompt, onToolCall) {
        if (!this.apiKey) throw new Error("Gemini API key is required.");

        const model = this.genAI.getGenerativeModel({
            model: this.modelName,
            tools: [{
                functionDeclarations: TOOL_DEFINITIONS.map(t => ({
                    name: t.name,
                    description: t.description,
                    parameters: t.parameters
                }))
            }],
        });

        const chat = model.startChat();
        let result = await chat.sendMessage(prompt);
        let response = result.response;

        // Check for function calls
        const calls = response.functionCalls();
        if (calls && calls.length > 0) {
            const toolResults = [];
            for (const call of calls) {
                if (onToolCall) onToolCall(call.name, call.args);
                const toolOutput = await executeTool(call.name, call.args);
                toolResults.push({
                    functionResponse: {
                        name: call.name,
                        response: { content: toolOutput }
                    }
                });
            }

            // Send tool results back
            result = await chat.sendMessage(toolResults);
            response = result.response;
        }

        return response.text();
    }

    setApiKey(key) {
        this.apiKey = key;
        this.init();
    }
}
