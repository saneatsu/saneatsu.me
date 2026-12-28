/**
 * Storybook 用の公開環境変数のデフォルト値
 *
 * `src/env.ts`（@t3-oss/env-nextjs）は読み込まれた時点で環境変数を検証するため、
 * `.env` を置かない CI では story が描画前に落ちてしまう。値は実際には使わない
 * ダミーなので、未設定のときだけこの値で補う。
 */
const storybookMockEnv = {
	NEXT_PUBLIC_API_URL: "http://localhost:8080",
	NEXT_PUBLIC_CLOUDFLARE_ACCOUNT_HASH: "mock-hash-for-storybook",
	NEXT_PUBLIC_MAPBOX_TOKEN: "mock-mapbox-token-for-storybook",
} as const;

/**
 * 未設定の公開環境変数を Storybook 用のダミー値で補った環境変数を返す
 *
 * Storybook 本体（main.ts の `env`）と、addon-vitest で story を実行する Vitest 設定の
 * 両方から使う。addon-vitest は main.ts の `env` を適用しないため、両方で補う必要がある。
 */
export function withStorybookMockEnv(
	env: Record<string, string | undefined>
): Record<string, string> {
	const merged: Record<string, string> = {};
	for (const [key, value] of Object.entries(env)) {
		if (value !== undefined) merged[key] = value;
	}
	for (const [key, value] of Object.entries(storybookMockEnv)) {
		merged[key] = env[key] || value;
	}
	return merged;
}
