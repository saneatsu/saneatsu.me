import path from "node:path";
import { fileURLToPath } from "node:url";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

import { withStorybookMockEnv } from "./.storybook/mock-env";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// addon-vitest は .storybook/main.ts の `env` を適用しないので、ここで process.env を補う。
// すでに設定されている値（CI の環境変数など）はそのまま使う。
Object.assign(process.env, withStorybookMockEnv(process.env));

/**
 * Storybook の stories をテストとして実行するための Vitest 設定
 *
 * Storybook 11 で test-runner のサポートが終わったため、@storybook/addon-vitest で
 * 各 story の描画と play 関数を実ブラウザ（Playwright の Chromium）上で検証する。
 * jsdom とグローバルモックを使う通常のユニットテスト設定（vitest.config.mts）とは
 * 実行環境が両立しないので、別ファイルに分けている。
 */
export default defineConfig({
	plugins: [
		storybookTest({
			configDir: path.join(__dirname, ".storybook"),
		}),
	],
	test: {
		name: "storybook",
		browser: {
			enabled: true,
			headless: true,
			provider: playwright(),
			instances: [{ browser: "chromium" }],
		},
		testTimeout: 60000,
	},
});
