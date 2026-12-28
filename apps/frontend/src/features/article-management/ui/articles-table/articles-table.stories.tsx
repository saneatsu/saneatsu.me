import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fn } from "storybook/test";

import type { Article } from "@/shared/model";

import { ArticlesTable } from "./articles-table";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			retry: false,
		},
	},
});

const meta: Meta<typeof ArticlesTable> = {
	component: ArticlesTable,
	parameters: {
		viewport: {
			defaultViewport: "reset",
		},
		layout: "fullscreen",
		nextjs: {
			appDirectory: true,
		},
	},
	decorators: [
		(Story) => (
			<QueryClientProvider client={queryClient}>
				<div className="p-4">
					<Story />
				</div>
			</QueryClientProvider>
		),
	],
};

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * テスト用の記事データ
 */
const _mockArticles: Article[] = [
	{
		id: 1,
		slug: "react-hooks-guide",
		title: "React Hooks完全ガイド",
		content: "React Hooksの使い方を解説します。",
		status: "published",
		updatedAt: "2024-01-15T00:00:00Z",
		publishedAt: "2024-01-10T00:00:00Z",
		viewCount: 1500,
		cfImageId: "test-image-1",
		tags: [
			{
				id: 1,
				slug: "react",
				translations: { ja: "React", en: "React", es: "React" },
				createdAt: "2024-01-01T00:00:00Z",
				updatedAt: "2024-01-01T00:00:00Z",
				articleCount: 5,
			},
		],
	},
	{
		id: 2,
		slug: "typescript-best-practices",
		title: "TypeScriptベストプラクティス",
		content: "TypeScriptの型安全な書き方を紹介します。",
		status: "draft",
		updatedAt: "2024-02-05T00:00:00Z",
		publishedAt: null,
		viewCount: 0,
		cfImageId: null,
		tags: [
			{
				id: 2,
				slug: "typescript",
				translations: { ja: "TypeScript", en: "TypeScript", es: "TypeScript" },
				createdAt: "2024-01-01T00:00:00Z",
				updatedAt: "2024-01-01T00:00:00Z",
				articleCount: 3,
			},
		],
	},
];

/**
 * デフォルト状態（記事データあり）
 */
export const Default: Story = {
	name: "デフォルト状態（記事あり）",
	tags: ["code-only"],
	args: {
		onRefresh: fn(),
	},
};

/**
 * ローディング状態
 */
export const Loading: Story = {
	name: "ローディング状態",
	tags: ["code-only"],
	args: {
		onRefresh: fn(),
	},
};

/**
 * 空状態
 */
export const EmptyState: Story = {
	name: "空状態（記事なし）",
	tags: ["code-only"],
	args: {
		onRefresh: fn(),
	},
};
