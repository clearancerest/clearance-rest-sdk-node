import { afterEach, describe, expect, it } from "vitest";
import { ConflictError, WaitTimeoutError } from "../src/index.js";
import { clientFor, errorBody, startServer } from "./helpers.js";
import type { TestServer } from "./helpers.js";

const account = (email: string) => ({ id: "a1", email, email_provider: "gmail", status: "CONNECTED", metadata: {}, metadata_version: 0 });
const link = (id: string) => ({ id, url: `https://links.example/${id}`, status: "active" });

let server: TestServer;
afterEach(() => server.close());

describe("emails.wait", () => {
	it("sorguyu, mark_as_read'i ve X-Service-Timeout'u gönderir", async () => {
		server = await startServer(() => ({
			body: { success: true, id: "e1", code: "123", from: "a@b.c", subject: "s", text: "t", html: "h", headers: [], attachments: [], price: 0.002, balance: 9, mark_as_read: "scheduled" },
		}));
		const out = await clientFor(server).emails.wait(
			{ emailAccount: "box@example.com", emailSender: "noreply@x.y", timestamp: 1700000000, matchRegex: "verify", codeRegex: "(\\d+)", markAsRead: true },
			{ timeout: 8000 },
		);
		expect(server.last.method).toBe("GET");
		expect(server.last.path).toBe("/emails/wait");
		expect(Object.fromEntries(server.last.query)).toEqual({
			email_account: "box@example.com",
			email_sender: "noreply@x.y",
			timestamp: "1700000000",
			match_regex: "verify",
			code_regex: "(\\d+)",
			mark_as_read: "true",
		});
		expect(server.last.headers["x-service-timeout"]).toBe("8000");
		expect(out.code).toBe("123");
		expect(out.mark_as_read).toBe("scheduled");
		expect(out.price).toBe(0.002);
	});

	it("parametresiz çağrı sorgu göndermez; mark_as_read=false açıkça gider", async () => {
		server = await startServer();
		await clientFor(server).emails.wait();
		expect(server.last.query.toString()).toBe("");
		await clientFor(server).emails.wait({ markAsRead: false });
		expect(server.last.query.get("mark_as_read")).toBe("false");
	});

	it("wait_timeout → WaitTimeoutError", async () => {
		server = await startServer(() => ({ body: errorBody("wait_timeout", "timed out") }));
		await expect(clientFor(server).emails.wait({}, { timeout: 1000 })).rejects.toBeInstanceOf(WaitTimeoutError);
	});
});

describe("emails.getAttachment", () => {
	it("ikili veriyi, içerik türünü ve dosya adını döner", async () => {
		const bytes = new Uint8Array([0, 1, 2, 250, 255]);
		server = await startServer(() => ({ raw: bytes, headers: { "content-type": "application/pdf", "content-disposition": 'attachment; filename="invoice 1.pdf"' } }));
		const out = await clientFor(server).emails.getAttachment("0190_1_invoice 1.pdf");
		expect(server.last.path).toBe("/emails/attachments/0190_1_invoice%201.pdf");
		expect(Array.from(out.data)).toEqual([0, 1, 2, 250, 255]);
		expect(out.contentType).toBe("application/pdf");
		expect(out.fileName).toBe("invoice 1.pdf");
	});

	it("filename* (UTF-8) çözülür; başlık yoksa fileName null", async () => {
		server = await startServer(() => ({ raw: "x", headers: { "content-type": "text/plain", "content-disposition": "attachment; filename*=UTF-8''r%C3%A9sum%C3%A9.txt" } }));
		expect((await clientFor(server).emails.getAttachment("k")).fileName).toBe("résumé.txt");
		await server.close();
		server = await startServer(() => ({ raw: "x", headers: { "content-type": "text/plain" } }));
		expect((await clientFor(server).emails.getAttachment("k")).fileName).toBeNull();
	});

	it("404 attachment_not_found JSON hata zarfı tipli hata olur", async () => {
		server = await startServer(() => ({ status: 404, body: errorBody("attachment_not_found") }));
		const error = await clientFor(server).emails.getAttachment("nope").catch((e: unknown) => e);
		expect((error as { code: string }).code).toBe("attachment_not_found");
		expect((error as { name: string }).name).toBe("NotFoundError");
	});
});

describe("emails account inventory", () => {
	it("list sorgusu, get/updateMetadata/disconnect yolları (e-posta kodlanır)", async () => {
		server = await startServer((req) => {
			if (req.path === "/emails/accounts") return { body: { success: true, accounts: [], next_cursor: null } };
			return { body: { success: true, account: account("user@gmail.com") } };
		});
		const client = clientFor(server);
		await client.emails.listAccounts({ status: ["CONNECTED", "RENEWING"], emailProvider: "gmail", email: "u@g.com", metadata: { owner_id: "org" }, metadataAbsent: "x", limit: 5, cursor: "c" });
		expect(Object.fromEntries(server.last.query)).toEqual({
			status: "CONNECTED,RENEWING",
			email_provider: "gmail",
			email: "u@g.com",
			"metadata.owner_id": "org",
			metadata_absent: "x",
			limit: "5",
			cursor: "c",
		});

		await client.emails.getAccount("user@gmail.com");
		expect([server.last.method, server.last.path]).toEqual(["GET", "/emails/accounts/user%40gmail.com"]);

		await client.emails.updateAccountMetadata("user@gmail.com", { owner_id: "o", gone: null }, { ifMatch: 2 });
		expect([server.last.method, server.last.path]).toEqual(["PATCH", "/emails/accounts/user%40gmail.com"]);
		expect(server.last.json).toEqual({ metadata: { owner_id: "o", gone: null } });
		expect(server.last.headers["if-match"]).toBe('"2"');

		await client.emails.disconnectAccount("user@gmail.com");
		expect([server.last.method, server.last.path]).toEqual(["POST", "/emails/accounts/user%40gmail.com/disconnect"]);
	});

	it("iterate sayfaları dolaşır", async () => {
		server = await startServer((req) =>
			req.query.get("cursor") ? { body: { success: true, accounts: [account("b@x.y")], next_cursor: null } } : { body: { success: true, accounts: [account("a@x.y")], next_cursor: "n" } },
		);
		const emails: string[] = [];
		for await (const entry of clientFor(server).emails.iterateAccounts()) emails.push(entry.email);
		expect(emails).toEqual(["a@x.y", "b@x.y"]);
	});
});

describe("emails oauth / cloudflare / auth links", () => {
	it("oauth.start ve oauth.result", async () => {
		server = await startServer();
		const client = clientFor(server);
		await client.emails.oauthStart("outlook", { returnUrl: "https://app.example/done", clientState: "s1" });
		expect(server.last.path).toBe("/emails/outlook/oauth/start");
		expect(Object.fromEntries(server.last.query)).toEqual({ return_url: "https://app.example/done", client_state: "s1" });
		await client.emails.oauthResult("gmail", "tok");
		expect(server.last.path).toBe("/emails/gmail/oauth/result");
		expect(server.last.query.get("token")).toBe("tok");
	});

	it("cloudflare.domains ve createAccount", async () => {
		server = await startServer((req) => (req.method === "POST" ? { status: 201, body: { success: true, account: account("me@example.com") } } : { body: { success: true, domains: ["example.com"] } }));
		const client = clientFor(server);
		expect((await client.emails.cloudflareDomains()).domains).toEqual(["example.com"]);
		expect(server.last.path).toBe("/emails/cloudflare/domains");
		const created = await client.emails.createCloudflareAccount("me@example.com");
		expect([server.last.method, server.last.path]).toEqual(["POST", "/emails/cloudflare/accounts"]);
		expect(server.last.json).toEqual({ email: "me@example.com" });
		expect(created.account.email).toBe("me@example.com");
	});

	it("409 email_account_exists → ConflictError", async () => {
		server = await startServer(() => ({ status: 409, body: errorBody("email_account_exists") }));
		await expect(clientFor(server).emails.createCloudflareAccount("x@y.z")).rejects.toBeInstanceOf(ConflictError);
	});

	it("authLinks create / list / get / revoke / iterate", async () => {
		server = await startServer((req) => {
			if (req.method === "POST") return { status: 201, body: { success: true, ...link("l1") } };
			if (req.path === "/emails/auth-links") return req.query.get("cursor") ? { body: { success: true, links: [link("l2")], next_cursor: null } } : { body: { success: true, links: [link("l1")], next_cursor: "n" } };
			return { body: { success: true, ...link(req.path.split("/").pop() as string) } };
		});
		const client = clientFor(server);
		await client.emails.createAuthLink({ expiresIn: 3600, maxUses: 0, providers: ["gmail"], locale: "tr", branding: { name: "Acme" }, metadata: { k: "v" } });
		expect([server.last.method, server.last.path]).toEqual(["POST", "/emails/auth-links"]);
		expect(server.last.json).toEqual({ expires_in: 3600, max_uses: 0, providers: ["gmail"], locale: "tr", branding: { name: "Acme" }, metadata: { k: "v" } });

		await client.emails.createAuthLink();
		expect(server.last.json).toEqual({});

		await client.emails.listAuthLinks({ status: ["active", "revoked"], limit: 3 });
		expect(Object.fromEntries(server.last.query)).toEqual({ status: "active,revoked", limit: "3" });

		await client.emails.getAuthLink("l1");
		expect([server.last.method, server.last.path]).toEqual(["GET", "/emails/auth-links/l1"]);

		await client.emails.revokeAuthLink("l1");
		expect([server.last.method, server.last.path]).toEqual(["DELETE", "/emails/auth-links/l1"]);

		const ids: string[] = [];
		for await (const entry of client.emails.iterateAuthLinks()) ids.push(entry.id);
		expect(ids).toEqual(["l1", "l2"]);
	});
});
