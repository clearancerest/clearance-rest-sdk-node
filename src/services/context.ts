import type { RequestSpec, Transport } from "../http.js";

/** Servis fabrikalarına verilen bağlam. */
export interface ServiceContext {
	transport: Transport;
}

export type { RequestSpec };
