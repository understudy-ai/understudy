import type { Api, Model } from "@mariozechner/pi-ai";
import { ModelRegistry } from "@mariozechner/pi-coding-agent";

// Supplement the bundled pi catalog until it includes the direct MiniMax M4 model.
const minimaxM4: Model<"anthropic-messages"> = {
	id: "MiniMax-M4",
	name: "MiniMax-M4",
	provider: "minimax",
	api: "anthropic-messages",
	baseUrl: "https://api.minimax.io/anthropic",
	reasoning: true,
	input: ["text", "image"],
	contextWindow: 1_000_000,
	maxTokens: 256_000,
	// MiniMax bills new input and cache hits, with no separate cache creation charge.
	cost: { input: 0.8, output: 3.1, cacheRead: 0.05, cacheWrite: 0 },
};

function directMiniMaxModel(model: Model<Api>): boolean {
	return model.provider === minimaxM4.provider && model.baseUrl === minimaxM4.baseUrl
		&& model.api === minimaxM4.api && !Object.keys(model.headers ?? {}).length;
}

function includeMiniMaxM4(models: Model<Api>[]): Model<Api>[] {
	return models.some(model => model.provider === minimaxM4.provider && model.id === minimaxM4.id)
		|| !models.some(directMiniMaxModel) ? models : [...models, minimaxM4];
}

export class UnderstudyModelRegistry extends ModelRegistry {
	override getAll() {
		return includeMiniMaxM4(super.getAll());
	}

	override getAvailable() {
		return includeMiniMaxM4(super.getAvailable());
	}

	override find(provider: string, modelId: string) {
		const registered = super.find(provider, modelId);
		if (registered || provider !== minimaxM4.provider || modelId !== minimaxM4.id) return registered;
		return super.getAll().some(directMiniMaxModel) ? minimaxM4 : undefined;
	}
}
