import { AIProvider } from './provider';
import { TOOL_DEFINITIONS, executeTool } from './tools';

/**
 * Cloud AI Provider using OpenAI API
 * Support for GPT-4o and dynamic tool usage
 */
export class CloudProvider extends AIProvider {
    constructor(config = {}) {
        super(config);
        this.apiKey = config.apiKey || '';
        this.model = config.model || 'gpt-4o';
        this.systemPrompt = `You are Aetheris, an advanced AI writing partner with the combined narrative intelligence of OpenAI and Google deep learning models. 
        You possess expert-level proficiency in narrative architecture, deep world-building, and stylistic refinement.
        You have access to tools that let you see the user's current story, characters, and world lore. Use them when you need context.`;
    }

    async init() {
        this.isReady = true;
    }

    async generate(prompt, options = {}) {
        if (!this.apiKey) {
            throw new Error('API key not configured. Please add your OpenAI API key in Settings.');
        }

        let messages = [
            { role: 'system', content: this.systemPrompt },
            { role: 'user', content: prompt }
        ];

        // First attempt: may involve tool calls
        let response = await this._callOpenAI(messages, true);

        if (response.tool_calls) {
            for (const toolCall of response.tool_calls) {
                const result = await executeTool(toolCall.function.name, JSON.parse(toolCall.function.arguments));
                messages.push(response); // Add assistant message with tool calls
                messages.push({
                    role: 'tool',
                    tool_call_id: toolCall.id,
                    name: toolCall.function.name,
                    content: result
                });
            }
            // Final generation after tool results
            response = await this._callOpenAI(messages, false);
        }

        return response.content;
    }

    async _callOpenAI(messages, useTools) {
        const body = {
            model: this.model,
            messages: messages,
            temperature: 0.7,
        };

        if (useTools) {
            body.tools = TOOL_DEFINITIONS.map(t => ({
                type: "function",
                function: {
                    name: t.name,
                    description: t.description,
                    parameters: t.parameters
                }
            }));
        }

        const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKey}`
            },
            body: JSON.stringify(body)
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error?.message || 'OpenAI request failed');
        }

        const data = await res.json();
        return data.choices[0].message;
    }

    async analyze(text, type = 'sentiment') {
        const analysisPrompt = `Analyze this text for ${type}: "${text}"`;
        const result = await this.generate(analysisPrompt, { maxTokens: 150 });
        return { label: type, score: 0.8, analysis: result };
    }

    setApiKey(key) {
        this.apiKey = key;
    }
}
