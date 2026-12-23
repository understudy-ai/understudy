import { AuthStorage } from "@mariozechner/pi-coding-agent";
import { describe, expect, it } from "vitest";
import { UnderstudyModelRegistry } from "../model-registry.js";

const isM4 = (model: { provider: string; id: string }) =>
	model.provider === "minimax" && model.id === "MiniMax-M4";

describe("direct MiniMax M4", () => {
	it("resolves the international model and lists it with the provider's credentials", () => {
		const auth = AuthStorage.inMemory();
		const registry = new UnderstudyModelRegistry(auth);
		const model = registry.find("minimax", "MiniMax-M4");
		expect(model).toMatchObject({
			provider: "minimax", id: "MiniMax-M4", api: "anthropic-messages",
			baseUrl: "https://api.minimax.io/anthropic", contextWindow: 1_000_000,
		});
		expect(registry.getAll().filter(isM4)).toEqual([model]);
		auth.setRuntimeApiKey("minimax", "test-key");
		expect(registry.getAvailable().filter(isM4)).toEqual([model]);
		expect(registry.find("minimax", "MiniMax-M2.5")).toBeDefined();
		expect(registry.find("minimax-cn", "MiniMax-M4")).toBeUndefined();
	});

	it("does not add M4 to a custom endpoint or replace an explicit definition", () => {
		const registry = new UnderstudyModelRegistry(AuthStorage.inMemory());
		const baseUrl = "https://example.invalid/anthropic";
		registry.registerProvider("minimax", { baseUrl });
		expect(registry.find("minimax", "MiniMax-M4")).toBeUndefined();
		expect(registry.getAll().some(isM4)).toBe(false);
		const model = registry.find("minimax", "MiniMax-M2.5")!;
		registry.registerProvider("minimax", {
			baseUrl, apiKey: "test-key", models: [{ ...model, id: "MiniMax-M4", name: "Custom M4" }],
		});
		expect(registry.find("minimax", "MiniMax-M4")).toMatchObject({ baseUrl, name: "Custom M4" });
		expect(registry.getAll().filter(isM4)).toHaveLength(1);
	});
});
