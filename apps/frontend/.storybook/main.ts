import type { StorybookConfig } from "@storybook/nextjs-vite";

import { withStorybookMockEnv } from "./mock-env";

const config: StorybookConfig = {
	stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
	addons: [
		"@storybook/addon-docs",
		"@storybook/addon-onboarding",
		"msw-storybook-addon",
		"@storybook/addon-vitest",
	],
	framework: {
		name: "@storybook/nextjs-vite",
		options: {},
	},
	staticDirs: ["../public"],
	// @t3-oss/env-nextjs の検証を通すため、未設定の公開環境変数をダミー値で補う
	env: (config) => withStorybookMockEnv(config ?? {}),
};
export default config;
