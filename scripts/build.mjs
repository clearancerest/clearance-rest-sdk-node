// `dist/` çıktısını üretir: ESM (`dist/esm`) ve CommonJS (`dist/cjs`).
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tsc = resolve(root, "node_modules", "typescript", "bin", "tsc");

rmSync(resolve(root, "dist"), { recursive: true, force: true });
for (const project of ["tsconfig.build.json", "tsconfig.cjs.json"]) {
	execFileSync(process.execPath, [tsc, "-p", resolve(root, project)], { cwd: root, stdio: "inherit" });
}

// dist/cjs içindeki .js dosyaları CommonJS olarak yüklensin (kök paket `type: module`).
mkdirSync(resolve(root, "dist", "cjs"), { recursive: true });
writeFileSync(resolve(root, "dist", "cjs", "package.json"), `${JSON.stringify({ type: "commonjs" }, null, "\t")}\n`);
