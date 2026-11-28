const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config/env');

/**
 * Strip markdown code fences (```json ... ``` or ``` ... ```) from LLM output.
 */
function stripMarkdownFences(text) {
    if (typeof text !== 'string') return '';
    let cleaned = text.trim();
    if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(?:json|html|text)?\s*\r?\n?/i, '');
        cleaned = cleaned.replace(/\r?\n?\s*```$/, '');
    }
    return cleaned.trim();
}

function logTokenUsage(provider, model, usage) {
    if (!usage) return;
    if (provider === 'gemini') {
        const promptTokens = usage.promptTokenCount ?? '?';
        const outputTokens = usage.candidatesTokenCount ?? '?';
        const totalTokens = usage.totalTokenCount ?? '?';
        console.log(`🪙 LLM [${provider}/${model}] tokens: prompt=${promptTokens}, output=${outputTokens}, total=${totalTokens}`);
    } else if (provider === 'ollama') {
        const promptTokens = usage.prompt_tokens ?? '?';
        const outputTokens = usage.completion_tokens ?? '?';
        const totalTokens = usage.total_tokens ?? '?';
        console.log(`🪙 LLM [${provider}/${model}] tokens: prompt=${promptTokens}, output=${outputTokens}, total=${totalTokens}`);
    }
}

async function callGemini(prompt, { schema = null, expectJson = false, temperature = 0.2, modelName } = {}) {
    if (!config.gemini.apiKey) {
        throw new Error('GEMINI_API_KEY is missing. Set it in .env or switch LLM_PROVIDER=ollama.');
    }

    const activeModel = modelName || config.llm.geminiModel || 'gemini-2.5-flash';
    const genAI = new GoogleGenerativeAI(config.gemini.apiKey);

    const generationConfig = { temperature };
    if (expectJson) {
        generationConfig.responseMimeType = 'application/json';
        if (schema) {
            generationConfig.responseSchema = schema;
        }
    }

    const model = genAI.getGenerativeModel({
        model: activeModel,
        generationConfig,
    });

    const result = await model.generateContent(prompt);
    const response = result.response;
    logTokenUsage('gemini', activeModel, response.usageMetadata);
    return response.text();
}

async function callOllama(prompt, { expectJson = false, temperature = 0.2, modelName } = {}) {
    if (!config.ollama.apiKey && config.ollama.baseUrl.includes('api.ollama.ai')) {
        throw new Error('OLLAMA_API_KEY is missing for remote Ollama endpoint.');
    }

    const activeModel = modelName || config.ollama.model;
    const headers = { 'Content-Type': 'application/json' };
    if (config.ollama.apiKey) {
        headers.Authorization = `Bearer ${config.ollama.apiKey}`;
    }

    const body = {
        model: activeModel,
        messages: [{ role: 'user', content: prompt }],
        temperature,
    };
    if (expectJson) {
        body.response_format = { type: 'json_object' };
    }

    const response = await fetch(`${config.ollama.baseUrl}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw new Error(`Ollama API error: ${response.status} ${response.statusText} ${errText}`.trim());
    }

    const data = await response.json();
    logTokenUsage('ollama', activeModel, data.usage);
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
        throw new Error('Ollama returned an empty response');
    }
    return content;
}

async function invokeProvider(prompt, options = {}) {
    const provider = (options.provider || config.llm.provider || 'gemini').toLowerCase();
    if (typeof options.customCaller === 'function') {
        return await options.customCaller(prompt, options);
    }
    if (provider === 'ollama') {
        return await callOllama(prompt, options);
    }
    if (provider === 'gemini') {
        return await callGemini(prompt, options);
    }
    throw new Error(`Unsupported LLM_PROVIDER "${provider}". Expected "gemini" or "ollama".`);
}

/**
 * Generate plain text from the configured LLM provider.
 */
async function generateText(prompt, options = {}) {
    const raw = await invokeProvider(prompt, { ...options, expectJson: false });
    return stripMarkdownFences(raw);
}

/**
 * Generate and parse strict JSON from the configured LLM provider.
 * Strips markdown fences and retries once if the first response is not valid JSON.
 */
async function generateJSON(prompt, schema = null, options = {}) {
    const firstRaw = await invokeProvider(prompt, { ...options, schema, expectJson: true });
    const firstCleaned = stripMarkdownFences(firstRaw);

    try {
        return JSON.parse(firstCleaned);
    } catch (firstErr) {
        const repairPrompt = `${prompt}\n\nYour previous response was invalid JSON (${firstErr.message}). Return ONLY a valid JSON object or array with no markdown fences and no extra commentary.`;
        const retryRaw = await invokeProvider(repairPrompt, { ...options, schema, expectJson: true });
        const retryCleaned = stripMarkdownFences(retryRaw);
        try {
            return JSON.parse(retryCleaned);
        } catch (retryErr) {
            throw new Error(`LLM returned invalid JSON after retry: ${retryErr.message}`);
        }
    }
}

module.exports = {
    generateText,
    generateJSON,
    stripMarkdownFences,
};
