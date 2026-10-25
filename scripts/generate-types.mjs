// OpenAPI belgesinden `src/generated/openapi.ts` dosyasını üretir.
//
// Kullanım: `npm run generate:types [-- <openapi.json yolu>]`
// Varsayılan kaynak, workspace'te yan yana duran `../clearance-rest-api/openapi/api.json` dosyasıdır.
// Üretilen dosya commit edilir; yalnızca API yüzeyi değiştiğinde yenilenir.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(process.argv[2] ?? resolve(root, "..", "clearance-rest-api", "openapi", "api.json"));
const target = resolve(root, "src", "generated", "openapi.ts");

if (!existsSync(source)) {
	console.error(`OpenAPI belgesi bulunamadı: ${source}`);
	process.exit(1);
}

const ast = await openapiTS(new URL(`file://${source}`), { alphabetize: false });
const header = "// Bu dosya `npm run generate:types` ile OpenAPI belgesinden üretilir; elle düzenlenmez.\n/* eslint-disable */\n";
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, `${header}${astToString(ast)}`);
console.log(`Yazıldı: ${target}`);
