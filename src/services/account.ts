import type { RequestOptions } from "../http.js";
import type { Balance } from "../types.js";
import type { ServiceContext } from "./context.js";

export function createAccount({ transport }: ServiceContext) {
	return {
		/** Takım bakiyesi, bekleyen hold'lar, projenin bugünkü / bu ayki harcaması ve limitleri. */
		balance: (options?: RequestOptions) => transport.json<Balance>({ method: "GET", path: "/account/balance", op: "account.balance", options }),
	};
}

export type AccountService = ReturnType<typeof createAccount>;
