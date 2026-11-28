import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import * as sdk from "../src/index.js";

const src = join(import.meta.dirname, "..", "src");

function walk(dir: string): string[] {
	return readdirSync(join(src, dir), { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return entry.name === "generated" ? [] : walk(path);
		return entry.name.endsWith(".ts") ? [path] : [];
	});
}

describe("giriş noktası", () => {
	it("kök export'lar", () => {
		for (const name of [
			"createClient", "defaultClient", "numbers", "emails", "captchas", "webhooks", "account",
			"verifyWebhookSignature", "constructWebhookEvent", "signWebhookPayload",
			"ClearanceRestError", "ConfigurationError", "NetworkError", "RequestTimeoutError", "RequestAbortedError", "WebhookSignatureError",
			"ApiError", "ValidationError", "AuthenticationError", "InsufficientBalanceError", "SpendLimitExceededError", "PermissionError",
			"NotFoundError", "ConflictError", "PreconditionFailedError", "RateLimitError", "ProviderUnavailableError", "PriceLimitExceededError", "ServerError", "WaitTimeoutError",
		]) {
			expect(name in sdk, name).toBe(true);
		}
		for (const removed of ["flush", "resolveOutcome", "stampRequestId", "with_labels"]) expect(removed in sdk, removed).toBe(false);
	});

	it("istemci yüzeyi PHP SDK'sıyla aynı metod adlarını sunar", () => {
		const client = sdk.createClient({ apiKey: "k" });
		expect(Object.keys(client).sort()).toEqual(["account", "captchas", "emails", "numbers", "webhooks"]);
		expect(Object.keys(client.numbers).sort()).toEqual([
			"catalogAvailable", "catalogCountries", "catalogOperators", "catalogPrices", "catalogServices", "deviceClaim", "deviceClaimTicket", "getItem", "iterateItems", "listItems",
			"releaseItem", "rent", "resendItem", "updateItemMetadata", "waitForSms",
		]);
		expect(Object.keys(client.emails).sort()).toEqual([
			"cloudflareDomains", "createAuthLink", "createCloudflareAccount", "disconnectAccount", "getAccount", "getAttachment", "getAuthLink",
			"iterateAccounts", "iterateAuthLinks", "listAccounts", "listAuthLinks", "oauthResult", "oauthStart", "revokeAuthLink", "updateAccountMetadata", "wait",
		]);
		expect(Object.keys(client.captchas).sort()).toEqual(["resolve", "types"]);
		expect(Object.keys(client.webhooks).sort()).toEqual([
			"constructEvent", "createEndpoint", "deleteEndpoint", "eventTypes", "getDelivery", "getEndpoint", "iterateDeliveries", "listDeliveries",
			"listEndpoints", "retryDelivery", "rotateSecret", "signPayload", "testEndpoint", "updateEndpoint", "verifySignature",
		]);
		expect(Object.keys(client.account)).toEqual(["balance"]);
	});
});

// Workers / tarayıcıda yüklenecek kaynaklar Node'a özgü hiçbir şeye bağımlı olmamalı. `index.ts` ortam
// değişkenini yalnızca `globalThis.process` üzerinden, korumalı okur.
describe("çalışma zamanı bağımsızlığı (statik)", () => {
	const forbidden: Array<[RegExp, string]> = [
		[/\bprocess\./, "process"],
		[/\bBuffer\b/, "Buffer"],
		[/from\s+["']node:/, "node: import"],
		[/(?:from|require\()\s*["'](fs|os|path|crypto|async_hooks|http|https|net|tls|child_process|stream|util)["']/, "Node core module"],
		[/@inspector-rest\/sdk/, "inspector paketi"],
	];

	for (const file of walk(".")) {
		it(file, () => {
			const code = readFileSync(join(src, file), "utf8").replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
			for (const [pattern, label] of forbidden) {
				if (file === "index.ts" && label === "process") continue;
				expect(pattern.test(code), `${file}: ${label}`).toBe(false);
			}
		});
	}
});
