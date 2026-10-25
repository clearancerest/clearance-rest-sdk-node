// Bu dosya `npm run generate:types` ile OpenAPI belgesinden üretilir; elle düzenlenmez.
/* eslint-disable */
export interface paths {
    "/numbers/catalog/countries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the countries available for a number type */
        get: operations["numbers.catalogCountries"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/catalog/services": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the target services of temporary numbers
         * @description `q` narrows the list to services whose name or code contains the text (case-insensitive).
         */
        get: operations["numbers.catalogServices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/catalog/operators": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the operators of a country (temporary numbers) */
        get: operations["numbers.catalogOperators"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/catalog/prices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the price of a number
         * @description Returns your price (not the supplier cost). Temporary numbers: the price of one rental, which is also the first price a rental tries (sending it as `max_price` never fails with max_price_too_low). Monthly numbers: the monthly price.
         */
        get: operations["numbers.catalogPrices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/catalog/available": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the monthly numbers that can be rented */
        get: operations["numbers.catalogAvailable"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/rent": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rent a number
         * @description `temporary`: a short-lived number for receiving one verification SMS (service required); the price is held first (the cap, `max_price` or about twice the catalog price) and the hold is released when the rental fails; the amount charged is the actual rental price and the rest of the hold is returned. `monthly`: a number you keep for a month at a time; the first month is charged now and renewed every month.
         */
        post: operations["numbers.rent"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the numbers of the project
         * @description Every number the project has ever had stays in the list; `status` tells whether it is usable. Sorted by assigned_at (newest first). A page can hold fewer than `limit` items; the list ends when `next_cursor` is null. Filter on metadata values with `metadata.<key>=<string>` query parameters (top-level keys of letters, digits, `_` and `-`, up to 64 characters; the value is compared as a string; several filters must all match), and on missing keys with `metadata_absent=<key>,<key>` (comma-separated).
         */
        get: operations["numbers.listItems"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/items/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a number
         * @description The ETag header carries the metadata version.
         */
        get: operations["numbers.getItem"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update the metadata of a number
         * @description JSON Merge Patch (RFC 7396) on the project-scoped metadata. Send `If-Match: "<metadata_version>"` to update only when the version still matches; otherwise the response is 412 `metadata_version_mismatch` and `error.details.current_version` holds the current version.
         */
        patch: operations["numbers.updateItemMetadata"];
        trace?: never;
    };
    "/numbers/items/{id}/release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Release a number
         * @description Temporary numbers: released before any SMS arrived, the rental price is credited back. Monthly numbers: returned and no longer renewed. Device numbers: disconnected from the project.
         */
        post: operations["numbers.releaseItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/items/{id}/resend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Ask for the SMS again
         * @description Temporary numbers only. Free.
         */
        post: operations["numbers.resendItem"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/sms/wait": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Wait for an SMS
         * @description Long-poll: returns the newest matching SMS right away when one already arrived after `timestamp`, otherwise waits until one arrives (at most 5 minutes; `X-Service-Timeout` in milliseconds lowers the limit). Only messages delivered to your project match. When nothing arrives in time the response is 200 with `success: false` and `error.code: wait_timeout`.
         */
        get: operations["numbers.waitForSms"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/verify/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send a verification code to a phone number
         * @description Public and rate-limited: one per minute and five per hour per number, 200 per hour overall.
         */
        post: operations["numbers.deviceVerifyStart"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/verify/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirm the verification code
         * @description Returns the `mobile_number_secret` of the number (only once). Verifying a number again rotates its secret and keeps its project assignment.
         */
        post: operations["numbers.deviceVerifyConfirm"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/me/data": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Status of the device number */
        get: operations["numbers.deviceStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/me/assign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Connect the device number to a project
         * @description Consumes a claim token. The first month is charged to the project's team. An invalid token is 409 (never 403: the app forgets its secret on 401/403).
         */
        post: operations["numbers.deviceAssign"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/me/unassign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Disconnect the device number from its project */
        post: operations["numbers.deviceUnassign"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/me/heartbeat": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Report that the SIM is still present */
        post: operations["numbers.deviceHeartbeat"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/sms": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Forward an SMS received by the device number
         * @description Always 200 except for bad authentication or body: `delivered: false` tells the app to drop the message (inactive number, insufficient balance, system message).
         */
        post: operations["numbers.deviceSendSms"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/claim/rest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a QR token to connect a device number
         * @description The token is single-use and valid for 30 seconds; use the claim socket for a QR that refreshes itself. `preview=true` returns the QR as an SVG image.
         */
        post: operations["numbers.deviceClaim"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/claim/ticket": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a ticket for the claim socket
         * @description Browsers cannot send headers on a WebSocket and the API key must not reach the browser: a backend gets a single-use, 60-second ticket with its key and hands it to the browser.
         */
        post: operations["numbers.deviceClaimTicket"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/numbers/device/download_apk": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Download the device app
         * @description No authentication: the phone that needs the app has no secret yet.
         */
        get: operations["numbers.deviceDownloadApk"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/wait": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Wait for an email
         * @description Returns the newest email that matches the filters. If a matching email already arrived the response is immediate; otherwise the request stays open until one arrives, the X-Service-Timeout (ms, at most 5 minutes) elapses (HTTP 200 with `success: false` and `error.code: wait_timeout`) or the client disconnects. Every delivered email is charged once.
         */
        get: operations["emails.wait"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/attachments/{key}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Download an attachment
         * @description Streams an attachment of one of the project's emails. The key comes from the `attachments` of the wait response.
         */
        get: operations["emails.getAttachment"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List email accounts
         * @description The project's Gmail, Outlook and Cloudflare addresses, newest first. Filter by status, provider, address and metadata. The status filter is applied after loading, so a page can contain fewer than `limit` items; a non-null `next_cursor` means the list continues. Filter on metadata values with `metadata.<key>=<string>` query parameters (top-level keys of letters, digits, `_` and `-`, up to 64 characters; the value is compared as a string; several filters must all match), and on missing keys with `metadata_absent=<key>,<key>` (comma-separated).
         */
        get: operations["emails.listAccounts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/accounts/{email}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an email account
         * @description The ETag header carries the metadata version.
         */
        get: operations["emails.getAccount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update the metadata of an email account
         * @description JSON Merge Patch (RFC 7396) on the account's metadata: keys set to null are removed, arrays are replaced. Send `If-Match: "<metadata_version>"` to update only if nobody changed it in between; otherwise the response is 412 `metadata_version_mismatch` and `error.details.current_version` holds the current version. Limits: 16 KB, 5 levels, keys up to 64 characters.
         */
        patch: operations["emails.updateAccountMetadata"];
        trace?: never;
    };
    "/emails/accounts/{email}/disconnect": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Disconnect an email account
         * @description Stops notifications and removes the account from the project. For a Cloudflare address nothing changes at Cloudflare; a new email to it registers it again as a new address.
         */
        post: operations["emails.disconnectAccount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/{email_provider}/oauth/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Start connecting a Gmail or Outlook mailbox
         * @description Call this from your backend and redirect the user's browser to `authorize_url`. After the consent screen the browser returns to `return_url` with `result_token` (and `client_state`); read the outcome once with the result endpoint. When the project has mark_as_read enabled the mailbox is asked for the permission to mark emails as read.
         */
        get: operations["emails.oauthStart"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/{email_provider}/oauth/result": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the outcome of a mailbox connection
         * @description Single use: the token is consumed by the first read and expires 10 minutes after the browser returned. A failed connection is a successful read with `status: failed` and an error code.
         */
        get: operations["emails.oauthResult"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/cloudflare/domains": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List domains available for Cloudflare addresses */
        get: operations["emails.cloudflareDomains"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/cloudflare/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add a Cloudflare address
         * @description Registers an address on one of the domains from /emails/cloudflare/domains for the project. No authorization is needed.
         */
        post: operations["emails.createCloudflareAccount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/auth-links": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List authorization links */
        get: operations["emails.listAuthLinks"];
        put?: never;
        /**
         * Create an authorization link
         * @description A public, expiring link that lets anyone connect a Gmail or Outlook mailbox to the project without an account. Share `url`. `metadata` is written to the metadata of every connected mailbox and delivered in the email_account.connected event. Free of charge.
         */
        post: operations["emails.createAuthLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/auth-links/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an authorization link
         * @description Includes the mailboxes connected with the link.
         */
        get: operations["emails.getAuthLink"];
        put?: never;
        post?: never;
        /**
         * Revoke an authorization link
         * @description The link stops working immediately; mailboxes already connected with it stay connected.
         */
        delete: operations["emails.revokeAuthLink"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/auth-links/public/{token}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read an authorization link (public)
         * @description Used by the link page: merged branding (project defaults overridden by the link), language, providers and status. Reveals nothing else about the project.
         */
        get: operations["emails.getPublicAuthLink"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/emails/auth-links/public/{token}/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start connecting a mailbox from an authorization link (public)
         * @description Returns the provider's consent URL. After the consent screen the browser returns to `<links>/<token>/result?status=connected|failed&email_provider=...&email=...&error=<code>`; `status=connected` carries `warning=subscription_failed` when the mailbox is connected but notifications could not be set up.
         */
        post: operations["emails.startPublicAuthLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/captchas/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Solve a captcha
         * @description Solves a captcha and waits for the result. The body is `type` plus the fields of that type (see `GET /captchas/types`); unknown fields are rejected. Only a solved captcha is charged; the amount is held up front. Add `mode: 'browser'` (hcaptcha) to solve in a real browser; it fails with 503 `provider_unavailable` when no browser worker is connected.
         */
        post: operations["captchas.resolve"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/captchas/types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List captcha types
         * @description Supported captcha types with their fields, the fields of the solution and the price of 1000 solved captchas.
         */
        get: operations["captchas.types"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/event-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List event types
         * @description Catalog of subscribable event types. Opt-in types are only delivered when subscribed to by exact name.
         */
        get: operations["webhooks.eventTypes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/endpoints": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List endpoints */
        get: operations["webhooks.listEndpoints"];
        put?: never;
        /**
         * Create an endpoint
         * @description A project can have at most 20 endpoints. The signing secret is returned only in this response and when it is rotated.
         */
        post: operations["webhooks.createEndpoint"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/endpoints/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an endpoint */
        get: operations["webhooks.getEndpoint"];
        put?: never;
        post?: never;
        /**
         * Delete an endpoint
         * @description The endpoint stops receiving events. Its delivery records are kept.
         */
        delete: operations["webhooks.deleteEndpoint"];
        options?: never;
        head?: never;
        /** Update an endpoint */
        patch: operations["webhooks.updateEndpoint"];
        trace?: never;
    };
    "/webhooks/endpoints/{id}/rotate-secret": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rotate the signing secret
         * @description The previous secret stops working immediately.
         */
        post: operations["webhooks.rotateSecret"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/endpoints/{id}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send a test event
         * @description Queues a `webhook.test` event for this endpoint only, regardless of its subscriptions.
         */
        post: operations["webhooks.testEndpoint"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/endpoints/{id}/deliveries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List deliveries of an endpoint
         * @description Newest first.
         */
        get: operations["webhooks.listDeliveries"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/deliveries/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a delivery
         * @description Includes the event envelope that was sent as `payload`.
         */
        get: operations["webhooks.getDelivery"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/deliveries/{id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retry a failed delivery
         * @description Queues a failed delivery again with its attempt counter reset.
         */
        post: operations["webhooks.retryDelivery"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/balance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the balance
         * @description Team balance plus the project's spend today and this month (UTC) and its spend limits.
         */
        get: operations["account.balance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /** @description A public link that lets anyone connect a mailbox to the project. */
        AuthLink: {
            id: string;
            /** @description The page to share, e.g. https://links.clearance.rest/<token>. */
            url: string;
            /** @enum {string} */
            status: "active" | "expired" | "revoked" | "exhausted";
            /** @description UTC timestamp (ISO 8601). */
            expires_at: string;
            max_uses: number;
            use_count: number;
            providers: ("gmail" | "outlook")[];
            /** @enum {string} */
            locale: "en" | "tr";
            return_url: string | null;
            branding: components["schemas"]["AuthLinkBranding"];
            metadata: components["schemas"]["Metadata"];
            project_id: string;
            created_by: string | null;
            /** @description UTC timestamp (ISO 8601). */
            created_at: string;
            last_used_at: string | null;
            revoked_at: string | null;
        };
        /** @description Branding of the link page (project defaults overridden by the link); null fields use the default look. */
        AuthLinkBranding: {
            name: string | null;
            logo_url: string | null;
            description: string | null;
            primary_color: string | null;
        };
        /** @description A mailbox that was connected with an authorization link. */
        AuthLinkUse: {
            email: string | null;
            email_provider: string | null;
            /** @description UTC timestamp (ISO 8601). */
            connected_at: string;
        };
        /** @description A monthly number that can be rented. */
        AvailableNumber: {
            phone_number: string;
            friendly_name: string;
            region: string | null;
            country: string;
            capabilities: {
                [key: string]: boolean;
            };
            /** @description Monthly price in USD. */
            price: number | null;
        };
        /**
         * @description Set to 'browser' to solve in a real browser. The request fails with 503 provider_unavailable when no browser worker is connected.
         * @enum {string}
         */
        CaptchaMode: "browser";
        /**
         * @description Captcha type.
         * @enum {string}
         */
        CaptchaType: "recaptcha_v2" | "recaptcha_v3" | "turnstile" | "hcaptcha" | "geetest_v3" | "geetest_v4" | "aws_waf" | "mtcaptcha" | "funcaptcha" | "datadome" | "cloudflare_challenge" | "image_to_text" | "coordinates";
        /** @description A supported captcha type with its request fields, the fields of its solution and its price. */
        CaptchaTypeInfo: {
            type: components["schemas"]["CaptchaType"];
            description: string;
            fields: {
                name: string;
                /** @enum {string} */
                kind: "string" | "boolean" | "number" | "object";
                /**
                 * @description hint fields are passed on when the chosen solver supports them and ignored otherwise.
                 * @enum {string}
                 */
                requirement: "required" | "optional" | "hint";
                description: string;
            }[];
            /** @description Fields of `solution` in a solved response. */
            solution_fields: string[];
            /** @description Values of `mode` this type accepts. */
            modes: components["schemas"]["CaptchaMode"][];
            /** @description Price of 1000 solved captchas in USD; null when the type is not priced yet. */
            price_per_1000: number | null;
        };
        /** @description Your price for a number type, country and service. */
        CatalogPrice: {
            /** @enum {string} */
            type: "temporary" | "monthly";
            country: string;
            service: string | null;
            line_type: ("local" | "mobile" | "national" | "toll_free") | null;
            /** @description Price in USD; null when it cannot be determined. */
            price: number | null;
            /** @description Numbers in stock (temporary only). */
            available: number | null;
            /**
             * @description temporary: price of one rental; monthly: price per month.
             * @enum {string}
             */
            period: "rental" | "month";
        };
        /** @description Cloudflare challenge clearance. */
        CloudflareChallengeSolution: {
            token?: string;
            cookies?: {
                [key: string]: string;
            };
            user_agent?: string;
        } & {
            [key: string]: unknown;
        };
        /** @description Cookies to set (AWS WAF, DataDome). */
        CookiesSolution: {
            cookies: {
                [key: string]: string;
            };
        } & {
            [key: string]: unknown;
        };
        /** @description Click coordinates. */
        CoordinatesSolution: {
            coordinates: ({
                x: number;
                y: number;
            } & {
                [key: string]: unknown;
            })[];
        } & {
            [key: string]: unknown;
        };
        /** @description Settings of a new authorization link. */
        CreateAuthLinkRequest: {
            /**
             * @description Lifetime in seconds (default 7 days, min 1 hour, max 30 days).
             * @default 604800
             */
            expires_in: number;
            /**
             * @description How many mailboxes can be connected with the link; 0 = unlimited.
             * @default 1
             */
            max_uses: number;
            /** @description Providers offered on the link page (default: gmail and outlook). */
            providers?: ("gmail" | "outlook")[];
            /**
             * @description Language of the link page.
             * @default en
             * @enum {string}
             */
            locale: "en" | "tr";
            /** @description Where the link page sends the user afterwards; its origin must be in the project's allowed return origins. */
            return_url?: string;
            /** @description Written to the metadata of every mailbox connected with the link. */
            metadata?: components["schemas"]["Metadata"];
            /** @description Overrides the project's branding field by field. */
            branding?: {
                name?: string;
                logo_url?: string;
                description?: string;
                primary_color?: string;
            };
        };
        /** @description A Gmail, Outlook or Cloudflare address connected to the project. */
        EmailAccount: {
            id: string;
            email: string;
            /**
             * @description Provider of an email account.
             * @enum {string}
             */
            email_provider: "gmail" | "outlook" | "cloudflare";
            /**
             * @description CONNECTED: notifications are active. RENEWING: the subscription expired or is not set up yet and will be renewed automatically. REAUTH_REQUIRED: the last token refresh or sync failed; the owner may need to authorize again. Cloudflare addresses are always CONNECTED.
             * @enum {string}
             */
            status: "CONNECTED" | "RENEWING" | "REAUTH_REQUIRED";
            last_error: string | null;
            subscription_expires_at: string | null;
            /** @description Whether the mailbox granted the permission needed for mark_as_read. */
            mark_as_read_authorized: boolean;
            project_id: string;
            metadata: components["schemas"]["Metadata"];
            /** @description Increases on every metadata change; use it in If-Match. */
            metadata_version: number;
            /** @description UTC timestamp (ISO 8601). */
            created_at: string;
            /** @description UTC timestamp (ISO 8601). */
            updated_at: string;
        };
        /** @description An attachment of a delivered email; download it with `emails.getAttachment`. */
        EmailAttachment: {
            key: string;
            file_name: string;
            content_type: string;
            size: number;
            /** @description Download URL (requires the API key). */
            url: string;
        };
        ErrorBody: {
            /** @description Machine-readable error code (snake_case). */
            code: string;
            /** @description Human-readable message. */
            message: string;
            /** @description Extra context for the error. */
            details?: {
                [key: string]: unknown;
            };
        };
        /** @description Error envelope returned by every JSON endpoint. */
        ErrorResponse: {
            /** @constant */
            success: false;
            error: components["schemas"]["ErrorBody"];
        };
        /** @description GeeTest v3 solution. */
        GeetestV3Solution: {
            challenge: string;
            validate: string;
            seccode: string;
        } & {
            [key: string]: unknown;
        };
        /** @description GeeTest v4 solution. */
        GeetestV4Solution: {
            captcha_id: string;
            lot_number: string;
            pass_token: string;
            gen_time: string;
            captcha_output: string;
        } & {
            [key: string]: unknown;
        };
        /** @description hCaptcha solution. */
        HcaptchaSolution: {
            token: string;
            resp_key?: string;
            user_agent?: string;
        } & {
            [key: string]: unknown;
        };
        /** @description Free-form JSON object (at most 16 KB, 5 levels deep, keys up to 64 characters). */
        Metadata: {
            [key: string]: unknown;
        };
        /** @description JSON Merge Patch (RFC 7396) of the metadata: keys set to null are removed, arrays are replaced. */
        MetadataPatchRequest: {
            metadata: components["schemas"]["Metadata"];
        };
        /** @description The If-Match version does not match the current metadata version. */
        MetadataVersionMismatchResponse: {
            /** @constant */
            success: false;
            error: {
                /** @enum {string} */
                code: "metadata_version_mismatch";
                message: string;
                details: {
                    /** @description The current metadata_version; read the resource again and retry. */
                    current_version: number;
                };
            };
        };
        /** @description Opaque cursor of the next page. */
        NextCursor: string;
        /** @description A number of the project with its status and metadata. */
        NumberItem: {
            id: string;
            phone_number: string;
            /** @enum {string} */
            type: "temporary" | "monthly" | "device";
            /** @enum {string} */
            status: "ACTIVE" | "OFFLINE" | "SIM_REMOVED" | "MOVED" | "RELEASED" | "EXPIRED" | "UNASSIGNED";
            status_reason: string | null;
            country: string | null;
            capabilities: {
                [key: string]: boolean;
            } | null;
            assigned_at: string | null;
            ended_at: string | null;
            /** @description temporary: end of the rental. */
            expires_at: string | null;
            /** @description monthly / device: next monthly charge. */
            renews_at: string | null;
            released_reason: string | null;
            /** @description UTC timestamp (ISO 8601). */
            created_at: string;
            /** @description UTC timestamp (ISO 8601). */
            updated_at: string;
            temporary: {
                service: string | null;
                operator: string | null;
                first_sms_at: string | null;
            } | null;
            device: {
                carrier_name: string | null;
                present: boolean;
                verified_at: string | null;
                last_seen_at: string | null;
                online: boolean;
            } | null;
            metadata: components["schemas"]["Metadata"] | null;
            /** @description Increases on every change; use it in If-Match. */
            metadata_version: number;
        };
        /** @description What to rent: a temporary number for a target service or a monthly number. */
        RentRequest: {
            /** @enum {string} */
            type: "temporary" | "monthly";
            /** @description ISO 3166-1 alpha-2 country code (e.g. US). */
            country: string;
            /** @description Target service code (temporary). */
            service?: string;
            /** @description Operator (temporary, optional). */
            operator?: string;
            /** @description A number from /numbers/catalog/available (monthly). */
            phone_number?: string;
            /**
             * @description Line type to search when phone_number is omitted (monthly, default local).
             * @enum {string}
             */
            line_type?: "local" | "mobile" | "national" | "toll_free";
            /** @description Highest price in USD you accept; the request fails with 409 max_price_too_low when it is below the current catalog price. Temporary numbers: the catalog price is tried first and higher prices only up to this value; without it the limit is about twice the catalog price. */
            max_price?: number;
            metadata?: components["schemas"]["Metadata"];
        };
        /** @description Request of type `aws_waf`: AWS WAF captcha. */
        ResolveAwsWafRequest: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "aws_waf";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy?: string;
            /** @description Site key of the captcha widget. */
            website_key?: string;
            /** @description AWS WAF iv value. */
            iv?: string;
            /** @description AWS WAF context value. */
            context?: string;
            /** @description URL of the AWS WAF challenge script. */
            challenge_script?: string;
            /** @description URL of the AWS WAF captcha script. */
            api_script?: string;
            /** @description AWS WAF problem URL. */
            problem_url?: string;
            /** @description AWS WAF api key. */
            api_key?: string;
            /** @description Existing AWS WAF token to renew. */
            existing_token?: string;
        };
        /** @description Result of a request of type `aws_waf`; `solution` is a CookiesSolution. */
        ResolveAwsWafResponse: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "aws_waf";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["CookiesSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `cloudflare_challenge`: Cloudflare challenge page (returns the clearance cookies). Requires a proxy. */
        ResolveCloudflareChallengeRequest: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "cloudflare_challenge";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy: string;
            /** @description User agent of the browser that will submit the solution. */
            user_agent?: string;
            /** @description HTML of the challenge page, when the solver needs it. */
            html?: string;
        };
        /** @description Result of a request of type `cloudflare_challenge`; `solution` is a CloudflareChallengeSolution. */
        ResolveCloudflareChallengeResponse: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "cloudflare_challenge";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["CloudflareChallengeSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `coordinates`: Click the requested points on an image. */
        ResolveCoordinatesRequest: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "coordinates";
            /** @description Captcha image as base64 (no data-URI prefix). */
            image: string;
            /** @description Instruction text for the solver, for example the text shown above the image. */
            comment?: string;
            /** @description Instruction image as base64 (no data-URI prefix). */
            instructions_image?: string;
            /** @description Minimum number of clicks. */
            min_clicks?: number;
            /** @description Maximum number of clicks. */
            max_clicks?: number;
        };
        /** @description Result of a request of type `coordinates`; `solution` is a CoordinatesSolution. */
        ResolveCoordinatesResponse: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "coordinates";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["CoordinatesSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `datadome`: DataDome slider captcha. Requires a proxy and the user agent that was blocked. */
        ResolveDatadomeRequest: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "datadome";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description URL of the captcha the page redirected to. */
            captcha_url: string;
            /** @description User agent of the browser that will submit the solution. */
            user_agent: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy: string;
            /** @description HTML of the challenge page, when the solver needs it. */
            html?: string;
        };
        /** @description Result of a request of type `datadome`; `solution` is a CookiesSolution. */
        ResolveDatadomeResponse: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "datadome";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["CookiesSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `funcaptcha`: Arkose Labs FunCaptcha. */
        ResolveFuncaptchaRequest: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "funcaptcha";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description Site key of the captcha widget. */
            website_key: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy?: string;
            /** @description User agent of the browser that will submit the solution. */
            user_agent?: string;
            /** @description Subdomain the FunCaptcha script is loaded from. */
            api_subdomain?: string;
            /** @description Custom data blob of the widget (JSON string). */
            data?: string;
        };
        /** @description Result of a request of type `funcaptcha`; `solution` is a TokenSolution. */
        ResolveFuncaptchaResponse: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "funcaptcha";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["TokenSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `geetest_v3`: GeeTest v3. */
        ResolveGeetestV3Request: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "geetest_v3";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description GeeTest gt value. */
            gt: string;
            /** @description GeeTest challenge value. */
            challenge: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy?: string;
            /** @description User agent of the browser that will submit the solution. */
            user_agent?: string;
            /** @description GeeTest API server subdomain. */
            api_server_subdomain?: string;
        };
        /** @description Result of a request of type `geetest_v3`; `solution` is a GeetestV3Solution. */
        ResolveGeetestV3Response: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "geetest_v3";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["GeetestV3Solution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `geetest_v4`: GeeTest v4. */
        ResolveGeetestV4Request: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "geetest_v4";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description GeeTest v4 captcha id. */
            captcha_id: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy?: string;
            /** @description User agent of the browser that will submit the solution. */
            user_agent?: string;
            /** @description GeeTest v4 risk type (slide, gobang, icon, ai). */
            risk_type?: string;
        };
        /** @description Result of a request of type `geetest_v4`; `solution` is a GeetestV4Solution. */
        ResolveGeetestV4Response: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "geetest_v4";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["GeetestV4Solution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `hcaptcha`: hCaptcha (including enterprise). Use mode 'browser' to solve in a real browser. */
        ResolveHcaptchaRequest: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "hcaptcha";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description Site key of the captcha widget. */
            website_key: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy?: string;
            /** @description True for the enterprise edition of the captcha. */
            enterprise?: boolean;
            /** @description rqdata value supplied by the page's widget configuration. */
            rqdata?: string;
            mode?: components["schemas"]["CaptchaMode"];
        };
        /** @description Result of a request of type `hcaptcha`; `solution` is a HcaptchaSolution. */
        ResolveHcaptchaResponse: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "hcaptcha";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["HcaptchaSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `image_to_text`: Text in an image. */
        ResolveImageToTextRequest: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "image_to_text";
            /** @description Captcha image as base64 (no data-URI prefix). */
            image: string;
            /** @description URL of the page that shows the captcha. */
            website_url?: string;
            /** @description The answer is case sensitive. */
            case_sensitive?: boolean;
            /** @description 0 = no preference, 1 = digits only, 2 = letters only, 3 = digits or letters, 4 = both. */
            numeric?: number;
            /** @description The image contains a math expression to calculate. */
            math?: boolean;
            /** @description The answer contains more than one word. */
            phrase?: boolean;
            /** @description Minimum answer length. */
            min_length?: number;
            /** @description Maximum answer length. */
            max_length?: number;
            /** @description Instruction text for the solver, for example the text shown above the image. */
            comment?: string;
            /** @description Language of the text in the image. */
            language?: string;
        };
        /** @description Result of a request of type `image_to_text`; `solution` is a TextSolution. */
        ResolveImageToTextResponse: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "image_to_text";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["TextSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `mtcaptcha`: MTCaptcha. */
        ResolveMtcaptchaRequest: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "mtcaptcha";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description Site key of the captcha widget. */
            website_key: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy?: string;
        };
        /** @description Result of a request of type `mtcaptcha`; `solution` is a TokenSolution. */
        ResolveMtcaptchaResponse: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "mtcaptcha";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["TokenSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `recaptcha_v2`: Google reCAPTCHA v2 (checkbox, invisible and enterprise). */
        ResolveRecaptchaV2Request: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "recaptcha_v2";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description Site key of the captcha widget. */
            website_key: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy?: string;
            /** @description User agent of the browser that will submit the solution. */
            user_agent?: string;
            /** @description Cookies of the page as 'name=value; name2=value2'. */
            cookies?: string;
            /** @description True for invisible reCAPTCHA. */
            invisible?: boolean;
            /** @description True for the enterprise edition of the captcha. */
            enterprise?: boolean;
            /** @description Extra enterprise parameters of the widget (for example the 's' value). Requires enterprise: true. */
            enterprise_payload?: {
                [key: string]: unknown;
            };
            /** @description Value of the data-s attribute of the widget. */
            data_s?: string;
            /** @description Action name passed to the reCAPTCHA execute call. */
            page_action?: string;
            /** @description Domain the reCAPTCHA script is loaded from (google.com or recaptcha.net). */
            api_domain?: string;
        };
        /** @description Result of a request of type `recaptcha_v2`; `solution` is a TokenSolution. */
        ResolveRecaptchaV2Response: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "recaptcha_v2";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["TokenSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Request of type `recaptcha_v3`: Google reCAPTCHA v3 (score based, including enterprise). */
        ResolveRecaptchaV3Request: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "recaptcha_v3";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description Site key of the captcha widget. */
            website_key: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy?: string;
            /** @description Action name passed to the reCAPTCHA execute call. */
            page_action?: string;
            /** @description True for the enterprise edition of the captcha. */
            enterprise?: boolean;
            /** @description Extra enterprise parameters of the widget (for example the 's' value). Requires enterprise: true. */
            enterprise_payload?: {
                [key: string]: unknown;
            };
            /** @description Domain the reCAPTCHA script is loaded from (google.com or recaptcha.net). */
            api_domain?: string;
            /** @description Minimum reCAPTCHA v3 score wanted (0.1 to 0.9). */
            min_score?: number;
        };
        /** @description Result of a request of type `recaptcha_v3`; `solution` is a TokenSolution. */
        ResolveRecaptchaV3Response: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "recaptcha_v3";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["TokenSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description `type` plus the fields of that type (see `captchas.types`). Unknown fields are rejected. */
        ResolveRequest: components["schemas"]["ResolveRecaptchaV2Request"] | components["schemas"]["ResolveRecaptchaV3Request"] | components["schemas"]["ResolveTurnstileRequest"] | components["schemas"]["ResolveHcaptchaRequest"] | components["schemas"]["ResolveGeetestV3Request"] | components["schemas"]["ResolveGeetestV4Request"] | components["schemas"]["ResolveAwsWafRequest"] | components["schemas"]["ResolveMtcaptchaRequest"] | components["schemas"]["ResolveFuncaptchaRequest"] | components["schemas"]["ResolveDatadomeRequest"] | components["schemas"]["ResolveCloudflareChallengeRequest"] | components["schemas"]["ResolveImageToTextRequest"] | components["schemas"]["ResolveCoordinatesRequest"];
        /** @description Result of a solve request. It carries its own `status`: solved (`solution` attached), failed (`error`) or timeout; the shape of `solution` depends on `type`. */
        ResolveResponse: components["schemas"]["ResolveRecaptchaV2Response"] | components["schemas"]["ResolveRecaptchaV3Response"] | components["schemas"]["ResolveTurnstileResponse"] | components["schemas"]["ResolveHcaptchaResponse"] | components["schemas"]["ResolveGeetestV3Response"] | components["schemas"]["ResolveGeetestV4Response"] | components["schemas"]["ResolveAwsWafResponse"] | components["schemas"]["ResolveMtcaptchaResponse"] | components["schemas"]["ResolveFuncaptchaResponse"] | components["schemas"]["ResolveDatadomeResponse"] | components["schemas"]["ResolveCloudflareChallengeResponse"] | components["schemas"]["ResolveImageToTextResponse"] | components["schemas"]["ResolveCoordinatesResponse"];
        /** @description Request of type `turnstile`: Cloudflare Turnstile widget. */
        ResolveTurnstileRequest: {
            /**
             * @description Captcha type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "turnstile";
            /** @description URL of the page that shows the captcha. */
            website_url: string;
            /** @description Site key of the captcha widget. */
            website_key: string;
            /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
            proxy?: string;
            /** @description User agent of the browser that will submit the solution. */
            user_agent?: string;
            /** @description Action value of the widget. */
            action?: string;
            /** @description cData value of the widget. */
            cdata?: string;
            /** @description chlPageData value of the widget. */
            page_data?: string;
        };
        /** @description Result of a request of type `turnstile`; `solution` is a TokenSolution. */
        ResolveTurnstileResponse: {
            /** @constant */
            success: true;
            /** @description Job id. */
            job_id: string;
            /**
             * @description Captcha type of the request; `solution` has the shape of this type. (enum property replaced by openapi-typescript)
             * @enum {string}
             */
            type: "turnstile";
            /** @description The mode that was requested, null for the default mode. */
            mode: components["schemas"]["CaptchaMode"] | null;
            /**
             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
             * @enum {string}
             */
            status: "solved" | "failed" | "timeout";
            solution?: components["schemas"]["TokenSolution"];
            /** @description Present when status is failed. */
            error?: {
                /** @description Failure code (snake_case). */
                code: string;
                /** @description Human-readable reason. */
                message: string;
            };
            /** @description Milliseconds spent on the request. */
            waited_ms: number;
            /** @description Amount charged for this request in USD (0 unless the captcha was solved). */
            price: number;
            /** @description Available team balance after the request in USD. */
            balance: number;
        };
        /** @description Spend in USD today and this month (UTC) with the configured limits. */
        SpendSummary: {
            /** @description Amount in USD. */
            spent_today: number;
            /** @description Amount in USD. */
            spent_this_month: number;
            /** @description null when no daily limit is set. */
            daily_limit: number | null;
            /** @description null when no monthly limit is set. */
            monthly_limit: number | null;
        };
        /** @description Recognized text. */
        TextSolution: {
            text: string;
        } & {
            [key: string]: unknown;
        };
        /** @description Token solution (reCAPTCHA, Turnstile, MTCaptcha, FunCaptcha). */
        TokenSolution: {
            token: string;
            user_agent?: string;
        } & {
            [key: string]: unknown;
        };
        /** @description Returned with HTTP 200 when nothing matched before the wait time ran out. */
        WaitTimeoutResponse: {
            /** @constant */
            success: false;
            error: {
                /**
                 * @description The wait ended without a match.
                 * @enum {string}
                 */
                code: "wait_timeout";
                /** @description Human-readable message. */
                message: string;
            };
        };
        /** @description One event queued or sent to an endpoint. */
        WebhookDelivery: {
            id: string;
            endpoint_id: string;
            event_id: string;
            /** @description Event type (see the event type catalog; `webhook.test` for test events). */
            event_type: string;
            /** @enum {string} */
            status: "pending" | "succeeded" | "failed";
            attempt: number;
            next_attempt_at: string | null;
            /** @description HTTP status of the last attempt; null when no response was received. */
            last_status_code: number | null;
            last_error: string | null;
            /** @description UTC timestamp (ISO 8601). */
            created_at: string;
            delivered_at: string | null;
        };
        /** @description A delivery including the event envelope that was sent. */
        WebhookDeliveryDetail: {
            id: string;
            endpoint_id: string;
            event_id: string;
            /** @description Event type (see the event type catalog; `webhook.test` for test events). */
            event_type: string;
            /** @enum {string} */
            status: "pending" | "succeeded" | "failed";
            attempt: number;
            next_attempt_at: string | null;
            /** @description HTTP status of the last attempt; null when no response was received. */
            last_status_code: number | null;
            last_error: string | null;
            /** @description UTC timestamp (ISO 8601). */
            created_at: string;
            delivered_at: string | null;
            payload: components["schemas"]["WebhookEvent"];
        };
        /** @description A webhook subscription of the project. */
        WebhookEndpoint: {
            id: string;
            url: string;
            description: string | null;
            /** @description Subscribed event types and patterns. */
            event_types: string[];
            enabled: boolean;
            /** @description Why the endpoint is disabled: `manual` (disabled through the API) or `failing` (disabled automatically after repeated failed deliveries); null while enabled. */
            disabled_reason: string | null;
            consecutive_failures: number;
            last_success_at: string | null;
            last_failure_at: string | null;
            /** @description UTC timestamp (ISO 8601). */
            created_at: string;
            /** @description UTC timestamp (ISO 8601). */
            updated_at: string;
        };
        /** @description A webhook subscription including its signing secret. */
        WebhookEndpointWithSecret: {
            id: string;
            url: string;
            description: string | null;
            /** @description Subscribed event types and patterns. */
            event_types: string[];
            enabled: boolean;
            /** @description Why the endpoint is disabled: `manual` (disabled through the API) or `failing` (disabled automatically after repeated failed deliveries); null while enabled. */
            disabled_reason: string | null;
            consecutive_failures: number;
            last_success_at: string | null;
            last_failure_at: string | null;
            /** @description UTC timestamp (ISO 8601). */
            created_at: string;
            /** @description UTC timestamp (ISO 8601). */
            updated_at: string;
            /** @description Signing secret (whsec_...). Returned only when the endpoint is created or its secret is rotated. */
            secret: string;
        };
        /** @description The event envelope that is POSTed to the endpoint as the request body. */
        WebhookEvent: {
            /** @description Event id (evt_...). Stays the same across redeliveries: deduplicate on it. */
            id: string;
            /**
             * @description Event type; the test endpoint sends `webhook.test`.
             * @enum {string}
             */
            type: "number.status_changed" | "number.rented" | "number.assigned" | "number.unassigned" | "number.metadata_updated" | "number.renewal_failed" | "number.sms_received" | "email_account.status_changed" | "email_account.assigned" | "email_account.unassigned" | "email_account.connected" | "email_account.metadata_updated" | "email.received" | "balance.low" | "webhook.test";
            /** @description When the event happened (UTC, ISO 8601). */
            created_at: string;
            /** @description Event data; its fields depend on `type` (see the event type catalog). */
            data: {
                [key: string]: unknown;
            };
        };
        /** @description A subscribable event type. */
        WebhookEventType: {
            type: string;
            description: string;
            /** @description Opt-in types are delivered only when subscribed to by exact name. */
            opt_in: boolean;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    "numbers.catalogCountries": {
        parameters: {
            query: {
                /** @description Number type. */
                type: "temporary" | "monthly";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        countries: {
                            /** @description ISO 3166-1 alpha-2 country code. */
                            code: string;
                            name: string;
                        }[];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.catalogServices": {
        parameters: {
            query?: {
                /** @description Limit the list to services offered in this country. */
                country?: string;
                /** @description Only services whose name or code contains this text (case-insensitive). */
                q?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        services: {
                            code: string;
                            name: string;
                        }[];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.catalogOperators": {
        parameters: {
            query: {
                /** @description ISO 3166-1 alpha-2 country code (e.g. US). */
                country: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        operators: string[];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.catalogPrices": {
        parameters: {
            query: {
                type: "temporary" | "monthly";
                /** @description ISO 3166-1 alpha-2 country code (e.g. US). */
                country: string;
                /** @description Target service code (required for temporary numbers). */
                service?: string;
                /** @description Line type for monthly numbers (default local). */
                line_type?: "local" | "mobile" | "national" | "toll_free";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        price: components["schemas"]["CatalogPrice"];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.catalogAvailable": {
        parameters: {
            query: {
                /** @description ISO 3166-1 alpha-2 country code (e.g. US). */
                country: string;
                /** @description Line type (default local). */
                line_type?: "local" | "mobile" | "national" | "toll_free";
                /** @description Restrict to an area code (where supported). */
                area_code?: string;
                /** @description Digits the number must contain. */
                contains?: string;
                /** @description Only numbers that can receive MMS. */
                mms?: boolean;
                /** @description Only numbers that can receive voice calls. */
                voice?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        numbers: components["schemas"]["AvailableNumber"][];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.rent": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RentRequest"];
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        item: components["schemas"]["NumberItem"];
                        /** @description Amount charged in USD. */
                        price: number;
                        /** @description Available balance after the charge in USD. */
                        balance: number;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.listItems": {
        parameters: {
            query?: {
                /** @description Page size (1-200). */
                limit?: number;
                /** @description The next_cursor value of the previous page. */
                cursor?: string;
                /** @description Comma-separated statuses; a number matches when it has any of them (default: all). */
                status?: ("ACTIVE" | "OFFLINE" | "SIM_REMOVED" | "MOVED" | "RELEASED" | "EXPIRED" | "UNASSIGNED")[];
                /** @description Comma-separated number types; a number matches when it has any of them. */
                type?: ("temporary" | "monthly" | "device")[];
                /** @description Comma-separated capabilities; the number must have all of them. */
                capability?: ("sms" | "mms" | "voice" | "fax")[];
                /** @description Exact match (E.164); encode + as %2B. */
                phone_number?: string;
                /** @description Comma-separated metadata keys; the number must have none of them. */
                metadata_absent?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        items: components["schemas"]["NumberItem"][];
                        /** @description Pass as `cursor` to get the next page; null on the last page. */
                        next_cursor: components["schemas"]["NextCursor"] | null;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.getItem": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        item: components["schemas"]["NumberItem"];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.updateItemMetadata": {
        parameters: {
            query?: never;
            header?: {
                /** @description Metadata version from the last read (the `metadata_version` field or the ETag header), for example `"3"`. The update fails with 412 and `error.details.current_version` when it no longer matches; `*` matches any version. Without the header the update is unconditional. */
                "If-Match"?: string;
            };
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MetadataPatchRequest"];
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        item: components["schemas"]["NumberItem"];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            412: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MetadataVersionMismatchResponse"];
                };
            };
            /** @description Default Response */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.releaseItem": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        item: components["schemas"]["NumberItem"];
                        /** @description USD credited back to the balance (a temporary number released before any SMS arrived). */
                        refunded: number;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.resendItem": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.waitForSms": {
        parameters: {
            query: {
                /** @description Recipient number (E.164); encode + as %2B. */
                number: string;
                /** @description Only messages from this sender. */
                sender?: string;
                /** @description Only messages received after this time (seconds, milliseconds or microseconds since the epoch). */
                timestamp?: number;
                /** @description Only messages whose body matches. */
                match_regex?: string;
                /** @description Extract a code from the body (the first capture group, otherwise the whole match). */
                code_regex?: string;
            };
            header?: {
                /** @description Maximum time to wait in milliseconds (positive integer). Without it the request waits at most 5 minutes; a larger value is capped at 5 minutes. */
                "X-Service-Timeout"?: number;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        code: string | null;
                        from: string;
                        to: string;
                        body: string;
                        message_id: string;
                        /** @description UTC timestamp (ISO 8601). */
                        received_at: string;
                    } | components["schemas"]["WaitTimeoutResponse"];
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "validation_error" | "invalid_service_timeout" | "number_required" | "invalid_regex";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "missing_api_key" | "invalid_api_key";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "team_suspended" | "email_not_verified" | "invalid_mcp_token";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
        };
    };
    "numbers.deviceVerifyStart": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    phone_number: string;
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        verification_id: string;
                        expires_at: number;
                        sent_from: string | null;
                        dev_verification_code?: string;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            502: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.deviceVerifyConfirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    verification_id: string;
                    code?: string | number;
                    sms_body?: string;
                    carrier_name?: string;
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        number_id: string;
                        mobile_number_secret: string;
                        phone_number: string;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.deviceStatus": {
        parameters: {
            query?: {
                mobile_number_secret?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        number_id: string;
                        phone_number: string;
                        carrier_name: string | null;
                        /** @enum {string} */
                        status: "ACTIVE" | "OFFLINE" | "SIM_REMOVED" | "MOVED" | "RELEASED" | "EXPIRED" | "UNASSIGNED";
                        status_reason: string | null;
                        present: boolean;
                        /** @description Milliseconds since the epoch. */
                        verified_at: number | null;
                        project_label: string | null;
                        /** @description Milliseconds since the epoch. */
                        assigned_at: number | null;
                        unchanged?: boolean;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.deviceAssign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    mobile_number_secret?: string;
                    token?: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        number_id: string;
                        phone_number: string;
                        carrier_name: string | null;
                        /** @enum {string} */
                        status: "ACTIVE" | "OFFLINE" | "SIM_REMOVED" | "MOVED" | "RELEASED" | "EXPIRED" | "UNASSIGNED";
                        status_reason: string | null;
                        present: boolean;
                        /** @description Milliseconds since the epoch. */
                        verified_at: number | null;
                        project_label: string | null;
                        /** @description Milliseconds since the epoch. */
                        assigned_at: number | null;
                        unchanged?: boolean;
                        price: number;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.deviceUnassign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    mobile_number_secret?: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        number_id: string;
                        phone_number: string;
                        carrier_name: string | null;
                        /** @enum {string} */
                        status: "ACTIVE" | "OFFLINE" | "SIM_REMOVED" | "MOVED" | "RELEASED" | "EXPIRED" | "UNASSIGNED";
                        status_reason: string | null;
                        present: boolean;
                        /** @description Milliseconds since the epoch. */
                        verified_at: number | null;
                        project_label: string | null;
                        /** @description Milliseconds since the epoch. */
                        assigned_at: number | null;
                        unchanged?: boolean;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.deviceHeartbeat": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    mobile_number_secret?: string;
                    present?: boolean | string;
                    carrier_name?: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        number_id: string;
                        phone_number: string;
                        carrier_name: string | null;
                        /** @enum {string} */
                        status: "ACTIVE" | "OFFLINE" | "SIM_REMOVED" | "MOVED" | "RELEASED" | "EXPIRED" | "UNASSIGNED";
                        status_reason: string | null;
                        present: boolean;
                        /** @description Milliseconds since the epoch. */
                        verified_at: number | null;
                        project_label: string | null;
                        /** @description Milliseconds since the epoch. */
                        assigned_at: number | null;
                        unchanged?: boolean;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.deviceSendSms": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    mobile_number_secret?: string;
                    body?: string;
                    sender?: string;
                    dedupe_id?: string | number;
                    received_at?: number | string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        delivered: boolean;
                        reason?: string;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.deviceClaim": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    label?: string;
                    preview?: boolean | ("0" | "1" | "true" | "false");
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        token: string;
                        expires_at: number;
                        qr_payload: string;
                        apk_url: string;
                    } | string;
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.deviceClaimTicket": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    label?: string;
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        mobile_claim_ticket: string;
                        expires_at: number;
                        ttl_ms: number;
                        apk_url: string;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "numbers.deviceDownloadApk": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.wait": {
        parameters: {
            query?: {
                /** @description Only emails sent to this address. */
                email_account?: string;
                /** @description Only emails from this address. */
                email_sender?: string;
                /** @description Only emails received at or after this time (seconds, milliseconds or microseconds since the epoch). */
                timestamp?: number;
                /** @description Filter: only emails whose text, html or subject matches. */
                match_regex?: string;
                /** @description Extracts a value (first capture group, else the whole match) into `code`. */
                code_regex?: string;
                /** @description Mark the email as read after the response (requires the project setting and the mailbox permission). The response tells whether it was scheduled. */
                mark_as_read?: boolean;
            };
            header?: {
                /** @description Maximum time to wait in milliseconds (positive integer). Without it the request waits at most 5 minutes; a larger value is capped at 5 minutes. */
                "X-Service-Timeout"?: number;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        id: string;
                        /** @description Present only when code_regex was given; null when nothing matched. */
                        code?: string | null;
                        message_id: string | null;
                        /** @description The Date header of the message. */
                        date: string | null;
                        /** @description UTC timestamp (ISO 8601). */
                        received_at: string;
                        raw_size: number | null;
                        to: string | null;
                        from: string;
                        subject: string;
                        text: string;
                        html: string;
                        headers: {
                            key: string;
                            value: string;
                        }[];
                        attachments: components["schemas"]["EmailAttachment"][];
                        /**
                         * @description Present only when mark_as_read=true was requested.
                         * @enum {string}
                         */
                        mark_as_read?: "scheduled" | "disabled" | "not_authorized" | "unsupported";
                        /** @description Amount charged for this delivery (USD); 0 when the email was already charged. */
                        price: number;
                        /** @description Available team balance after the delivery (USD). */
                        balance: number;
                    } | components["schemas"]["WaitTimeoutResponse"];
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "validation_error" | "invalid_service_timeout" | "invalid_regex" | "invalid_timestamp";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "missing_api_key" | "invalid_api_key";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "insufficient_balance" | "spend_limit_exceeded";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "team_suspended" | "email_not_verified" | "invalid_mcp_token";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
        };
    };
    "emails.getAttachment": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Attachment key from the wait response. */
                key: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The attachment bytes. */
            200: {
                headers: {
                    /** @description Content type of the stored attachment (for example application/pdf). */
                    "Content-Type"?: string;
                    /** @description `attachment; filename*=UTF-8''<file name>`. */
                    "Content-Disposition"?: string;
                    /** @description Always `nosniff`. */
                    "X-Content-Type-Options"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": string;
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.listAccounts": {
        parameters: {
            query?: {
                /** @description Comma-separated connection statuses; an account matches when it has any of them (default: all). */
                status?: ("CONNECTED" | "RENEWING" | "REAUTH_REQUIRED")[];
                /** @description Comma-separated providers; an account matches when it has any of them (default: all). */
                email_provider?: ("gmail" | "outlook" | "cloudflare")[];
                /** @description Exact match (case-insensitive). */
                email?: string;
                /** @description Page size (1-200). */
                limit?: number;
                /** @description The next_cursor value of the previous page. */
                cursor?: string;
                /** @description Comma-separated metadata keys; the account must have none of them. */
                metadata_absent?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        accounts: components["schemas"]["EmailAccount"][];
                        /** @description Pass as `cursor` to get the next page; null on the last page. */
                        next_cursor: components["schemas"]["NextCursor"] | null;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.getAccount": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Email address (URL-encoded). */
                email: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        account: components["schemas"]["EmailAccount"];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.updateAccountMetadata": {
        parameters: {
            query?: never;
            header?: {
                /** @description Metadata version from the last read (the `metadata_version` field or the ETag header), for example `"3"`. The update fails with 412 and `error.details.current_version` when it no longer matches; `*` matches any version. Without the header the update is unconditional. */
                "If-Match"?: string;
            };
            path: {
                /** @description Email address (URL-encoded). */
                email: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MetadataPatchRequest"];
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        account: components["schemas"]["EmailAccount"];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            412: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MetadataVersionMismatchResponse"];
                };
            };
            /** @description Default Response */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.disconnectAccount": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Email address (URL-encoded). */
                email: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.oauthStart": {
        parameters: {
            query: {
                /** @description Where the browser returns after the provider's consent screen; its origin must be in the project's allowed return origins. */
                return_url: string;
                /** @description Opaque value echoed back to return_url and in the result. */
                client_state?: string;
            };
            header?: never;
            path: {
                /** @description Email provider that can be connected with OAuth. */
                email_provider: "gmail" | "outlook";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        /** @description Redirect the user's browser here. */
                        authorize_url: string;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.oauthResult": {
        parameters: {
            query: {
                /** @description The result_token from the return_url. */
                token: string;
            };
            header?: never;
            path: {
                /** @description Email provider that can be connected with OAuth. */
                email_provider: "gmail" | "outlook";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        /** @enum {string} */
                        status: "connected" | "failed";
                        email: string | null;
                        /**
                         * @description Email provider that can be connected with OAuth.
                         * @enum {string}
                         */
                        email_provider: "gmail" | "outlook";
                        error: {
                            code: string;
                            message: string;
                        } | null;
                        client_state: string | null;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.cloudflareDomains": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        domains: string[];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.createCloudflareAccount": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description Address to add, on a domain returned by /emails/cloudflare/domains. */
                    email: string;
                };
            };
        };
        responses: {
            /** @description Default Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        account: components["schemas"]["EmailAccount"];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.listAuthLinks": {
        parameters: {
            query?: {
                /** @description Comma-separated link statuses; a link matches when it has any of them (default: all). */
                status?: ("active" | "expired" | "revoked" | "exhausted")[];
                /** @description Page size (1-200). */
                limit?: number;
                /** @description The next_cursor value of the previous page. */
                cursor?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        links: components["schemas"]["AuthLink"][];
                        /** @description Pass as `cursor` to get the next page; null on the last page. */
                        next_cursor: components["schemas"]["NextCursor"] | null;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.createAuthLink": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateAuthLinkRequest"];
            };
        };
        responses: {
            /** @description Default Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        id: string;
                        /** @description The page to share, e.g. https://links.clearance.rest/<token>. */
                        url: string;
                        /** @enum {string} */
                        status: "active" | "expired" | "revoked" | "exhausted";
                        /** @description UTC timestamp (ISO 8601). */
                        expires_at: string;
                        max_uses: number;
                        use_count: number;
                        providers: ("gmail" | "outlook")[];
                        /** @enum {string} */
                        locale: "en" | "tr";
                        return_url: string | null;
                        branding: components["schemas"]["AuthLinkBranding"];
                        metadata: components["schemas"]["Metadata"];
                        project_id: string;
                        created_by: string | null;
                        /** @description UTC timestamp (ISO 8601). */
                        created_at: string;
                        last_used_at: string | null;
                        revoked_at: string | null;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.getAuthLink": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        id: string;
                        /** @description The page to share, e.g. https://links.clearance.rest/<token>. */
                        url: string;
                        /** @enum {string} */
                        status: "active" | "expired" | "revoked" | "exhausted";
                        /** @description UTC timestamp (ISO 8601). */
                        expires_at: string;
                        max_uses: number;
                        use_count: number;
                        providers: ("gmail" | "outlook")[];
                        /** @enum {string} */
                        locale: "en" | "tr";
                        return_url: string | null;
                        branding: components["schemas"]["AuthLinkBranding"];
                        metadata: components["schemas"]["Metadata"];
                        project_id: string;
                        created_by: string | null;
                        /** @description UTC timestamp (ISO 8601). */
                        created_at: string;
                        last_used_at: string | null;
                        revoked_at: string | null;
                        uses: components["schemas"]["AuthLinkUse"][];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.revokeAuthLink": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        id: string;
                        /** @description The page to share, e.g. https://links.clearance.rest/<token>. */
                        url: string;
                        /** @enum {string} */
                        status: "active" | "expired" | "revoked" | "exhausted";
                        /** @description UTC timestamp (ISO 8601). */
                        expires_at: string;
                        max_uses: number;
                        use_count: number;
                        providers: ("gmail" | "outlook")[];
                        /** @enum {string} */
                        locale: "en" | "tr";
                        return_url: string | null;
                        branding: components["schemas"]["AuthLinkBranding"];
                        metadata: components["schemas"]["Metadata"];
                        project_id: string;
                        created_by: string | null;
                        /** @description UTC timestamp (ISO 8601). */
                        created_at: string;
                        last_used_at: string | null;
                        revoked_at: string | null;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.getPublicAuthLink": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                token: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        /** @enum {string} */
                        status: "active" | "expired" | "revoked" | "exhausted";
                        /** @enum {string} */
                        locale: "en" | "tr";
                        providers: ("gmail" | "outlook")[];
                        branding: components["schemas"]["AuthLinkBranding"];
                        return_url: string | null;
                        /** @description UTC timestamp (ISO 8601). */
                        expires_at: string;
                    };
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "emails.startPublicAuthLink": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                token: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /**
                     * @description Email provider that can be connected with OAuth.
                     * @enum {string}
                     */
                    email_provider: "gmail" | "outlook";
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        authorize_url: string;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            410: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "captchas.resolve": {
        parameters: {
            query?: never;
            header?: {
                /** @description Maximum time to wait in milliseconds (positive integer). Without it the request waits at most 10 minutes. When the time is up the response has status 'timeout'. */
                "X-Service-Timeout"?: number;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResolveRequest"];
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ResolveResponse"];
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "validation_error" | "invalid_service_timeout" | "unsupported_request";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "missing_api_key" | "invalid_api_key";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "insufficient_balance" | "spend_limit_exceeded";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "team_suspended" | "email_not_verified" | "invalid_mcp_token";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "internal_error" | "price_unavailable";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
            /** @description Default Response */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: false;
                        error: {
                            /**
                             * @description Machine-readable error code (snake_case).
                             * @enum {string}
                             */
                            code: "provider_unavailable";
                            /** @description Human-readable message. */
                            message: string;
                            /** @description Extra context for the error. */
                            details?: {
                                [key: string]: unknown;
                            };
                        };
                    };
                };
            };
        };
    };
    "captchas.types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        types: components["schemas"]["CaptchaTypeInfo"][];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.eventTypes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        event_types: components["schemas"]["WebhookEventType"][];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.listEndpoints": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        endpoints: components["schemas"]["WebhookEndpoint"][];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.createEndpoint": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description https URL (http is allowed only for localhost); at most 2048 characters. */
                    url: string;
                    /** @description Event types and patterns: an exact type, `number.*`, `email_account.*`, `balance.*` or `*`. At most 32 items. */
                    event_types: string[];
                    /** @description At most 200 characters. */
                    description?: string | null;
                    /** @description Defaults to true. */
                    enabled?: boolean;
                    /** @description Signing secret (16-128 characters). Generated when omitted. */
                    secret?: string;
                };
            };
        };
        responses: {
            /** @description Default Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        endpoint: components["schemas"]["WebhookEndpointWithSecret"];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.getEndpoint": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        endpoint: components["schemas"]["WebhookEndpoint"];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.deleteEndpoint": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.updateEndpoint": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    url?: string;
                    event_types?: string[];
                    description?: string | null;
                    /** @description Enabling resets the failure counter; disabling records disabled_reason = manual. */
                    enabled?: boolean;
                };
            };
        };
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        endpoint: components["schemas"]["WebhookEndpoint"];
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.rotateSecret": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        endpoint: components["schemas"]["WebhookEndpointWithSecret"];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.testEndpoint": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        delivery_id: string;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.listDeliveries": {
        parameters: {
            query?: {
                /** @description Page size (1-200). */
                limit?: number;
                /** @description The next_cursor value of the previous page. */
                cursor?: string;
                /** @description Only deliveries in this state. */
                status?: "pending" | "succeeded" | "failed";
            };
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        deliveries: components["schemas"]["WebhookDelivery"][];
                        /** @description Pass as `cursor` to get the next page; null on the last page. */
                        next_cursor: components["schemas"]["NextCursor"] | null;
                    };
                };
            };
            /** @description Default Response */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.getDelivery": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        delivery: components["schemas"]["WebhookDeliveryDetail"];
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "webhooks.retryDelivery": {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Resource id. */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    "account.balance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Default Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @enum {boolean} */
                        success: true;
                        /** @description Available team balance (amounts held for in-flight operations are already deducted). */
                        balance: number;
                        /** @description Amount currently held for in-flight operations. */
                        held: number;
                        /** @enum {string} */
                        currency: "USD";
                        project: components["schemas"]["SpendSummary"];
                        /** @description Spend and limits of the MCP token; null for requests that do not come through MCP. */
                        mcp_token: components["schemas"]["SpendSummary"] | null;
                    };
                };
            };
            /** @description Default Response */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Default Response */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
}
