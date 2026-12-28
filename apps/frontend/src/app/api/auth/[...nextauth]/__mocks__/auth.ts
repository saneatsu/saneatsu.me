/**
 * Storybook 用の auth モジュールのスタブ
 *
 * 本物の auth.ts は next-auth 本体（サーバー専用で next/server に依存する）を読み込むため、
 * Vite でブラウザ向けにバンドルすると動かない。shared/lib 経由でクライアントの story からも
 * 間接的に import されるので、.storybook/preview.tsx の sb.mock でこのスタブに差し替える。
 * Storybook では常に未ログインとして扱う。
 */
export const authOptions = {};

export const handlers = {
	GET: async () => new Response(null, { status: 404 }),
	POST: async () => new Response(null, { status: 404 }),
};

export const auth = async () => null;

export const signIn = async () => undefined;

export const signOut = async () => undefined;
