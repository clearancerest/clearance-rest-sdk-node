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
        get: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        /** List the target services of temporary numbers */
        get: {
            parameters: {
                query?: {
                    /** @description Limit the list to services offered in this country. */
                    country?: string;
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
         * @description Returns your price (not the supplier cost). Temporary numbers: the price of one rental at the current stock price. Monthly numbers: the monthly price.
         */
        get: {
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
                            price: {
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
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                    mms?: boolean;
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
                            numbers: {
                                phone_number: string;
                                friendly_name: string;
                                region: string | null;
                                country: string;
                                capabilities: {
                                    [key: string]: boolean;
                                };
                                /** @description Monthly price in USD. */
                                price: number | null;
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
         * @description `temporary`: a short-lived number for receiving one verification SMS (service required); the price is held first and the hold is released when the rental fails. `monthly`: a number you keep for a month at a time; the first month is charged now and renewed every month.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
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
                        /** @description Highest price in USD you accept; the request fails with 409 when the current price is higher. */
                        max_price?: number;
                        /** @description Initial metadata of the number. */
                        metadata?: {
                            [key: string]: unknown;
                        };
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
                            item: {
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
                                metadata: {
                                    [key: string]: unknown;
                                } | null;
                                /** @description Increases on every change; use it in If-Match. */
                                metadata_version: number;
                            };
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
         * @description Every number the project has ever had stays in the list; `status` tells whether it is usable. Sorted by assigned_at (newest first). Filter on metadata with `metadata.<key>=<string>` and `metadata_absent=<key,...>`. A page can hold fewer than `limit` items; the list ends when `next_cursor` is null.
         */
        get: {
            parameters: {
                query?: {
                    /** @description Page size (1-200). */
                    limit?: number;
                    /** @description The next_cursor value of the previous page. */
                    cursor?: string;
                    /** @description Comma-separated statuses: ACTIVE, OFFLINE, SIM_REMOVED, MOVED, RELEASED, EXPIRED, UNASSIGNED. */
                    status?: string;
                    /** @description Comma-separated types: temporary, monthly, device. */
                    type?: string;
                    /** @description Comma-separated capabilities (sms, mms, voice, fax); all must be true. */
                    capability?: string;
                    /** @description Exact match (E.164). */
                    phone_number?: string;
                    /** @description Comma-separated metadata keys the number must not have. Filter on values with metadata.<key>=<string>. */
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
                            items: {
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
                                metadata: {
                                    [key: string]: unknown;
                                } | null;
                                /** @description Increases on every change; use it in If-Match. */
                                metadata_version: number;
                            }[];
                            /** @description Pass as `cursor` to get the next page; null on the last page. */
                            next_cursor: string | null;
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                            item: {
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
                                metadata: {
                                    [key: string]: unknown;
                                } | null;
                                /** @description Increases on every change; use it in If-Match. */
                                metadata_version: number;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update the metadata of a number
         * @description JSON Merge Patch (RFC 7396) on the project-scoped metadata. Send `If-Match: "<metadata_version>"` to update only when the version still matches (412 otherwise).
         */
        patch: {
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
                        /** @description JSON Merge Patch (RFC 7396): keys set to null are removed. */
                        metadata: {
                            [key: string]: unknown;
                        };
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
                            item: {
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
                                metadata: {
                                    [key: string]: unknown;
                                } | null;
                                /** @description Increases on every change; use it in If-Match. */
                                metadata_version: number;
                            };
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                412: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                413: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                            item: {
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
                                metadata: {
                                    [key: string]: unknown;
                                } | null;
                                /** @description Increases on every change; use it in If-Match. */
                                metadata_version: number;
                            };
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
         * @description Long-poll: returns the newest matching SMS right away when one already arrived after `timestamp`, otherwise waits until one arrives (at most 5 minutes; `X-Service-Timeout` in milliseconds lowers the limit). Only messages delivered to your project match. On timeout the response is 200 with `success: false` and `error.code: timeout`.
         */
        get: {
            parameters: {
                query: {
                    /** @description Recipient number (E.164); encode + as %2B. */
                    number: string;
                    /** @description Only messages from this sender. */
                    sender?: string;
                    /** @description Only messages received after this time (seconds, milliseconds or microseconds since the epoch). */
                    timestamp?: string;
                    /** @description Only messages whose body matches. */
                    match_regex?: string;
                    /** @description Extract a code from the body (the first capture group, otherwise the whole match). */
                    code_regex?: string;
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
                            code: string | null;
                            from: string;
                            to: string;
                            body: string;
                            message_id: string;
                            /** @description UTC timestamp (ISO 8601). */
                            received_at: string;
                        } | {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @enum {string} */
                                code: "wait_timeout";
                                message: string;
                            };
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        } | string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
         * @description Returns the newest email that matches the filters. If a matching email already arrived the response is immediate; otherwise the request stays open until one arrives, the X-Service-Timeout (ms, at most 5 minutes) elapses (HTTP 200 with the wait_timeout error) or the client disconnects. Every delivered email is charged once.
         */
        get: {
            parameters: {
                query?: {
                    /** @description Only emails sent to this address. */
                    email_account?: string;
                    /** @description Only emails from this address. */
                    email_sender?: string;
                    /** @description Only emails received at or after this time (seconds, milliseconds or microseconds since the epoch). */
                    timestamp?: string;
                    /** @description Filter: only emails whose text, html or subject matches. */
                    match_regex?: string;
                    /** @description Extracts a value (first capture group, else the whole match) into `code`. */
                    code_regex?: string;
                    /** @description Mark the email as read after the response (requires the project setting and the mailbox permission). */
                    mark_as_read?: string;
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
                            attachments: {
                                key: string;
                                file_name: string;
                                content_type: string;
                                size: number;
                                /** @description Download URL (requires the API key). */
                                url: string;
                            }[];
                            /**
                             * @description Present only when mark_as_read=true was requested.
                             * @enum {string}
                             */
                            mark_as_read?: "scheduled" | "disabled" | "not_authorized" | "unsupported";
                            /** @description Amount charged for this delivery (USD); 0 when the email was already charged. */
                            price: number;
                            /** @description Available team balance after the delivery (USD). */
                            balance: number;
                        } | {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
         * @description The project's Gmail, Outlook and Cloudflare addresses, newest first. Filter by status, provider, address and metadata (`metadata.<key>=<value>`, `metadata_absent=a,b`). The status filter is applied after loading, so a page can contain fewer than `limit` items; a non-null `next_cursor` means the list continues.
         */
        get: {
            parameters: {
                query?: {
                    /** @description Comma-separated: CONNECTED, RENEWING, REAUTH_REQUIRED. */
                    status?: string;
                    /** @description Comma-separated: gmail, outlook, cloudflare. */
                    email_provider?: string;
                    /** @description Exact match (case-insensitive). */
                    email?: string;
                    limit?: number;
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
                            accounts: {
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
                                /** @description Free-form JSON object (at most 16 KB, 5 levels deep, keys up to 64 characters). */
                                metadata: {
                                    [key: string]: unknown;
                                };
                                /** @description Increases on every metadata change; use it in If-Match. */
                                metadata_version: number;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                /** @description UTC timestamp (ISO 8601). */
                                updated_at: string;
                            }[];
                            /** @description Pass as `cursor` to get the next page; null on the last page. */
                            next_cursor: string | null;
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                            account: {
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
                                /** @description Free-form JSON object (at most 16 KB, 5 levels deep, keys up to 64 characters). */
                                metadata: {
                                    [key: string]: unknown;
                                };
                                /** @description Increases on every metadata change; use it in If-Match. */
                                metadata_version: number;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                /** @description UTC timestamp (ISO 8601). */
                                updated_at: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update the metadata of an email account
         * @description JSON Merge Patch (RFC 7396) on the account's metadata: keys set to null are removed, arrays are replaced. Send `If-Match: "<metadata_version>"` to update only if nobody changed it in between (412 otherwise). Limits: 16 KB, 5 levels, keys up to 64 characters.
         */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    /** @description Email address (URL-encoded). */
                    email: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @description JSON Merge Patch (RFC 7396): keys set to null are removed. */
                        metadata: {
                            [key: string]: unknown;
                        };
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
                            account: {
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
                                /** @description Free-form JSON object (at most 16 KB, 5 levels deep, keys up to 64 characters). */
                                metadata: {
                                    [key: string]: unknown;
                                };
                                /** @description Increases on every metadata change; use it in If-Match. */
                                metadata_version: number;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                /** @description UTC timestamp (ISO 8601). */
                                updated_at: string;
                            };
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                412: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                413: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                            account: {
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
                                /** @description Free-form JSON object (at most 16 KB, 5 levels deep, keys up to 64 characters). */
                                metadata: {
                                    [key: string]: unknown;
                                };
                                /** @description Increases on every metadata change; use it in If-Match. */
                                metadata_version: number;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                /** @description UTC timestamp (ISO 8601). */
                                updated_at: string;
                            };
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
            parameters: {
                query?: {
                    /** @description Comma-separated: active, expired, revoked, exhausted. */
                    status?: string;
                    limit?: number;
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
                            links: {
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
                                branding: {
                                    name: string | null;
                                    logo_url: string | null;
                                    description: string | null;
                                    primary_color: string | null;
                                };
                                /** @description Free-form JSON object (at most 16 KB, 5 levels deep, keys up to 64 characters). */
                                metadata: {
                                    [key: string]: unknown;
                                };
                                project_id: string;
                                created_by: string | null;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                last_used_at: string | null;
                                revoked_at: string | null;
                            }[];
                            /** @description Pass as `cursor` to get the next page; null on the last page. */
                            next_cursor: string | null;
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        put?: never;
        /**
         * Create an authorization link
         * @description A public, expiring link that lets anyone connect a Gmail or Outlook mailbox to the project without an account. Share `url`. `metadata` is written to the metadata of every connected mailbox and delivered in the email_account.connected event. Free of charge.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Lifetime in seconds (default 7 days, min 1 hour, max 30 days).
                         * @default 604800
                         */
                        expires_in?: number;
                        /**
                         * @description How many mailboxes can be connected with the link; 0 = unlimited.
                         * @default 1
                         */
                        max_uses?: number;
                        /** @description Providers offered on the link page (default: gmail and outlook). */
                        providers?: ("gmail" | "outlook")[];
                        /**
                         * @description Language of the link page.
                         * @default en
                         * @enum {string}
                         */
                        locale?: "en" | "tr";
                        /** @description Where the link page sends the user afterwards; its origin must be in the project's allowed return origins. */
                        return_url?: string;
                        /** @description Written to the metadata of every mailbox connected with the link. */
                        metadata?: {
                            [key: string]: unknown;
                        };
                        /** @description Overrides the project's branding field by field. */
                        branding?: {
                            name?: string;
                            logo_url?: string;
                            description?: string;
                            primary_color?: string;
                        };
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
                            branding: {
                                name: string | null;
                                logo_url: string | null;
                                description: string | null;
                                primary_color: string | null;
                            };
                            /** @description Free-form JSON object (at most 16 KB, 5 levels deep, keys up to 64 characters). */
                            metadata: {
                                [key: string]: unknown;
                            };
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                            branding: {
                                name: string | null;
                                logo_url: string | null;
                                description: string | null;
                                primary_color: string | null;
                            };
                            /** @description Free-form JSON object (at most 16 KB, 5 levels deep, keys up to 64 characters). */
                            metadata: {
                                [key: string]: unknown;
                            };
                            project_id: string;
                            created_by: string | null;
                            /** @description UTC timestamp (ISO 8601). */
                            created_at: string;
                            last_used_at: string | null;
                            revoked_at: string | null;
                            uses: {
                                email: string | null;
                                email_provider: string | null;
                                /** @description UTC timestamp (ISO 8601). */
                                connected_at: string;
                            }[];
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        put?: never;
        post?: never;
        /**
         * Revoke an authorization link
         * @description The link stops working immediately; mailboxes already connected with it stay connected.
         */
        delete: {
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
                            branding: {
                                name: string | null;
                                logo_url: string | null;
                                description: string | null;
                                primary_color: string | null;
                            };
                            /** @description Free-form JSON object (at most 16 KB, 5 levels deep, keys up to 64 characters). */
                            metadata: {
                                [key: string]: unknown;
                            };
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                            branding: {
                                name: string | null;
                                logo_url: string | null;
                                description: string | null;
                                primary_color: string | null;
                            };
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
         * @description Returns the provider's consent URL. After the consent screen the browser returns to `<links>/<token>/result?status=connected|failed&email_provider=...&email=...&error=<code>`.
         */
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                410: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
            parameters: {
                query?: never;
                header?: {
                    /** @description Maximum time to wait in milliseconds (positive integer). Without it the request waits at most 10 minutes. When the time is up the response has status 'timeout'. */
                    "x-service-timeout"?: string;
                };
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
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
                        /**
                         * @description Set to 'browser' to solve in a real browser. The request fails with 503 provider_unavailable when no browser worker is connected.
                         * @enum {string}
                         */
                        mode?: "browser";
                    } | {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
                         * @enum {string}
                         */
                        type: "mtcaptcha";
                        /** @description URL of the page that shows the captcha. */
                        website_url: string;
                        /** @description Site key of the captcha widget. */
                        website_key: string;
                        /** @description Proxy to solve through: scheme://[user:pass@]host:port (http, https, socks4 or socks5). Without a proxy the captcha is solved from the solver's own network. */
                        proxy?: string;
                    } | {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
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
                    } | {
                        /**
                         * @description Captcha type.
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
                            /** @description Job id. */
                            job_id: string;
                            /**
                             * @description Captcha type.
                             * @enum {string}
                             */
                            type: "recaptcha_v2" | "recaptcha_v3" | "turnstile" | "hcaptcha" | "geetest_v3" | "geetest_v4" | "aws_waf" | "mtcaptcha" | "funcaptcha" | "datadome" | "cloudflare_challenge" | "image_to_text" | "coordinates";
                            /** @description The mode that was requested, null for the default mode. */
                            mode: "browser" | null;
                            /**
                             * @description solved: a solution is attached. failed: the captcha could not be solved (nothing is charged). timeout: no solution within the time limit (nothing is charged).
                             * @enum {string}
                             */
                            status: "solved" | "failed" | "timeout";
                            /** @description The solution. Its fields depend on the captcha type (see GET /captchas/types). */
                            solution?: ({
                                token: string;
                                resp_key?: string;
                                user_agent?: string;
                            } & {
                                [key: string]: unknown;
                            }) | ({
                                token: string;
                                user_agent?: string;
                            } & {
                                [key: string]: unknown;
                            }) | ({
                                captcha_id: string;
                                lot_number: string;
                                pass_token: string;
                                gen_time: string;
                                captcha_output: string;
                            } & {
                                [key: string]: unknown;
                            }) | ({
                                challenge: string;
                                validate: string;
                                seccode: string;
                            } & {
                                [key: string]: unknown;
                            }) | ({
                                coordinates: ({
                                    x: number;
                                    y: number;
                                } & {
                                    [key: string]: unknown;
                                })[];
                            } & {
                                [key: string]: unknown;
                            }) | ({
                                text: string;
                            } & {
                                [key: string]: unknown;
                            }) | ({
                                cookies: {
                                    [key: string]: string;
                                };
                            } & {
                                [key: string]: unknown;
                            }) | ({
                                token?: string;
                                cookies?: {
                                    [key: string]: string;
                                };
                                user_agent?: string;
                            } & {
                                [key: string]: unknown;
                            });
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                            types: {
                                /**
                                 * @description Captcha type.
                                 * @enum {string}
                                 */
                                type: "recaptcha_v2" | "recaptcha_v3" | "turnstile" | "hcaptcha" | "geetest_v3" | "geetest_v4" | "aws_waf" | "mtcaptcha" | "funcaptcha" | "datadome" | "cloudflare_challenge" | "image_to_text" | "coordinates";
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
                                modes: "browser"[];
                                /** @description Price of 1000 solved captchas in USD; null when the type is not priced yet. */
                                price_per_1000: number | null;
                            }[];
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                            event_types: {
                                type: string;
                                description: string;
                                opt_in: boolean;
                            }[];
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                            endpoints: {
                                id: string;
                                url: string;
                                description: string | null;
                                event_types: string[];
                                enabled: boolean;
                                /** @description "manual" or "failing" while disabled. */
                                disabled_reason: string | null;
                                consecutive_failures: number;
                                last_success_at: string | null;
                                last_failure_at: string | null;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                /** @description UTC timestamp (ISO 8601). */
                                updated_at: string;
                            }[];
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        put?: never;
        /**
         * Create an endpoint
         * @description A project can have at most 20 endpoints. The signing secret is returned only in this response and when it is rotated.
         */
        post: {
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
                            endpoint: {
                                id: string;
                                url: string;
                                description: string | null;
                                event_types: string[];
                                enabled: boolean;
                                /** @description "manual" or "failing" while disabled. */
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
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                            endpoint: {
                                id: string;
                                url: string;
                                description: string | null;
                                event_types: string[];
                                enabled: boolean;
                                /** @description "manual" or "failing" while disabled. */
                                disabled_reason: string | null;
                                consecutive_failures: number;
                                last_success_at: string | null;
                                last_failure_at: string | null;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                /** @description UTC timestamp (ISO 8601). */
                                updated_at: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        put?: never;
        post?: never;
        /**
         * Delete an endpoint
         * @description The endpoint stops receiving events. Its delivery records are kept.
         */
        delete: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        options?: never;
        head?: never;
        /** Update an endpoint */
        patch: {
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
                            endpoint: {
                                id: string;
                                url: string;
                                description: string | null;
                                event_types: string[];
                                enabled: boolean;
                                /** @description "manual" or "failing" while disabled. */
                                disabled_reason: string | null;
                                consecutive_failures: number;
                                last_success_at: string | null;
                                last_failure_at: string | null;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                /** @description UTC timestamp (ISO 8601). */
                                updated_at: string;
                            };
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                            endpoint: {
                                id: string;
                                url: string;
                                description: string | null;
                                event_types: string[];
                                enabled: boolean;
                                /** @description "manual" or "failing" while disabled. */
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
            parameters: {
                query?: {
                    /** @description Page size (1-200). */
                    limit?: number;
                    /** @description The next_cursor value of the previous page. */
                    cursor?: string;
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
                            deliveries: {
                                id: string;
                                endpoint_id: string;
                                event_id: string;
                                event_type: string;
                                /** @enum {string} */
                                status: "pending" | "succeeded" | "failed";
                                attempt: number;
                                next_attempt_at: string | null;
                                last_status_code: number | null;
                                last_error: string | null;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                delivered_at: string | null;
                            }[];
                            /** @description Pass as `cursor` to get the next page; null on the last page. */
                            next_cursor: string | null;
                        };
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
         * @description Includes the event envelope that was sent.
         */
        get: {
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
                            delivery: {
                                id: string;
                                endpoint_id: string;
                                event_id: string;
                                event_type: string;
                                /** @enum {string} */
                                status: "pending" | "succeeded" | "failed";
                                attempt: number;
                                next_attempt_at: string | null;
                                last_status_code: number | null;
                                last_error: string | null;
                                /** @description UTC timestamp (ISO 8601). */
                                created_at: string;
                                delivered_at: string | null;
                                payload: unknown;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        post: {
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
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {boolean} */
                            success: false;
                            error: {
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
        get: {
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
                            /** @description Spend of the project the API key belongs to. */
                            project: {
                                /** @description Amount in USD. */
                                spent_today: number;
                                /** @description Amount in USD. */
                                spent_this_month: number;
                                /** @description null when no daily limit is set. */
                                daily_limit: number | null;
                                /** @description null when no monthly limit is set. */
                                monthly_limit: number | null;
                            };
                            /** @description Spend and limits of the MCP token; null for requests that do not come through MCP. */
                            mcp_token: {
                                /** @description Amount in USD. */
                                spent_today: number;
                                /** @description Amount in USD. */
                                spent_this_month: number;
                                /** @description null when no daily limit is set. */
                                daily_limit: number | null;
                                /** @description null when no monthly limit is set. */
                                monthly_limit: number | null;
                            } | null;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
                                /** @description Machine-readable error code (snake_case). */
                                code: string;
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
    schemas: never;
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
