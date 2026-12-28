import jaMessages from "@saneatsu/i18n/src/locales/ja.json";
import type { Preview } from "@storybook/nextjs-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { mswLoader } from "msw-storybook-addon/csf3";
import { NextIntlClientProvider } from "next-intl";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { sb } from "storybook/test";

import "../src/app/globals.css";

// サーバー専用の next-auth 本体はブラウザで動かないため、__mocks__ のスタブに差し替える
sb.mock("../src/app/api/auth/[...nextauth]/auth.ts");

// React Queryクライアントをstorybook用に設定
const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			retry: false, // Storybookでのテスト時はリトライしない
			staleTime: 0, // 常に新しいデータを取得
			gcTime: 0, // キャッシュを即座に削除
		},
	},
});

const preview: Preview = {
	parameters: {
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
	},
	decorators: [
		(Story) => (
			<NuqsAdapter>
				<QueryClientProvider client={queryClient}>
					<NextIntlClientProvider locale="ja" messages={jaMessages}>
						<Story />
					</NextIntlClientProvider>
				</QueryClientProvider>
			</NuqsAdapter>
		),
	],
	// MSWローダーを追加（v3 からは initialize() が不要になり、ローダーの呼び出しで worker が起動する）
	loaders: [mswLoader()],
};

export default preview;
