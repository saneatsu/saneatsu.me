import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);
const backendDir = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	".."
);

/**
 * Import a module the way `pnpm dev` (tsx src/dev.ts) does and return its export names.
 *
 * Vitest resolves workspace packages through Vite aliases, so it cannot catch Node's own
 * CommonJS/ESM interpretation of a package. Spawning tsx reproduces the real dev runtime.
 */
async function getExportNamesWithTsx(specifier: string): Promise<string[]> {
	const { stdout } = await execFileAsync(
		"pnpm",
		[
			"exec",
			"tsx",
			"-e",
			`import(${JSON.stringify(specifier)}).then((m) => console.log(JSON.stringify(Object.keys(m))))`,
		],
		{ cwd: backendDir }
	);
	return JSON.parse(stdout.trim().split("\n").at(-1) ?? "[]");
}

describe("Dev server module resolution (tsx)", () => {
	it("exposes named exports of @saneatsu/i18n to ESM importers", async () => {
		// When: @saneatsu/i18n is imported from the backend with tsx
		const names = await getExportNamesWithTsx("@saneatsu/i18n");

		// Then: the named exports used by @saneatsu/db are available
		expect(names).toEqual(
			expect.arrayContaining(["locales", "defaultLocale", "i18nConfig"])
		);
	}, 30000);

	it("loads @saneatsu/db, which imports @saneatsu/i18n", async () => {
		// When / Then: importing the db package does not throw a missing export error
		const names = await getExportNamesWithTsx("@saneatsu/db");
		expect(names.length).toBeGreaterThan(0);
	}, 30000);
});
