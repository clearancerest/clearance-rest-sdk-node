// Tip düzeyi denetimler (`npm run typecheck` ile derlenir): OpenAPI'den türetilen yüzey `never`'a düşmemeli.
import { describe, expectTypeOf, it } from "vitest";
import type { Client } from "../src/index.js";
import type {
	Balance,
	CaptchaResolveRequest,
	CaptchaResolveResponse,
	EmailAccount,
	EmailMessage,
	NumberItem,
	SmsMessage,
	WebhookEvent,
} from "../src/index.js";

describe("tipler", () => {
	it("yanıt tipleri OpenAPI'den türetilir", () => {
		expectTypeOf<NumberItem["status"]>().toEqualTypeOf<"ACTIVE" | "OFFLINE" | "SIM_REMOVED" | "MOVED" | "RELEASED" | "EXPIRED" | "UNASSIGNED">();
		expectTypeOf<NumberItem["metadata_version"]>().toBeNumber();
		expectTypeOf<EmailAccount["email_provider"]>().toEqualTypeOf<"gmail" | "outlook" | "cloudflare">();
		expectTypeOf<EmailMessage["subject"]>().toBeString();
		expectTypeOf<SmsMessage["code"]>().toEqualTypeOf<string | null>();
		expectTypeOf<Balance["currency"]>().toEqualTypeOf<"USD">();
	});

	it("istemci metodları tiplidir", () => {
		expectTypeOf<Awaited<ReturnType<Client["numbers"]["rent"]>>["price"]>().toBeNumber();
		expectTypeOf<Awaited<ReturnType<Client["numbers"]["waitForSms"]>>>().toEqualTypeOf<SmsMessage>();
		expectTypeOf<Awaited<ReturnType<Client["captchas"]["resolve"]>>>().toEqualTypeOf<CaptchaResolveResponse>();
		expectTypeOf<Awaited<ReturnType<Client["emails"]["getAttachment"]>>["data"]>().toEqualTypeOf<Uint8Array>();
		expectTypeOf<Awaited<ReturnType<Client["webhooks"]["constructEvent"]>>>().toEqualTypeOf<WebhookEvent>();
	});

	it("captcha isteği type ile ayrışan kapalı bir birleşimdir", () => {
		expectTypeOf<CaptchaResolveRequest["type"]>().toEqualTypeOf<
			"recaptcha_v2" | "recaptcha_v3" | "turnstile" | "hcaptcha" | "geetest_v3" | "geetest_v4" | "aws_waf" | "mtcaptcha" | "funcaptcha" | "datadome" | "cloudflare_challenge" | "image_to_text" | "coordinates"
		>();
		expectTypeOf<{ type: "turnstile"; website_url: string; website_key: string }>().toExtend<CaptchaResolveRequest>();
		expectTypeOf<{ type: "turnstile"; website_url: string }>().not.toExtend<CaptchaResolveRequest>();
	});

	it("webhook olayları type ile daralır", () => {
		const event = {} as WebhookEvent;
		if (event.type === "number.renewal_failed") expectTypeOf(event.data.reason).toEqualTypeOf<"insufficient_balance" | "spend_limit_exceeded">();
	});
});
