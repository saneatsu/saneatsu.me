import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { siNextdotjs, siReact, siTypescript } from "simple-icons";
import { expect, fn, userEvent, within } from "storybook/test";

import { StepperTimeline } from "./stepper-timeline";

const meta = {
	component: StepperTimeline,
	parameters: {
		viewport: {
			defaultViewport: "reset",
		},
	},
} satisfies Meta<typeof StepperTimeline>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * 複数のアイテムを持つデフォルトのタイムライン
 *
 * 3つのタイムラインアイテムを表示。
 * 新しい順（最新が上）で表示される。
 */
export const デフォルト: Story = {
	tags: ["code-only"],
	args: {
		presentLabel: "現在",
		items: [
			{
				slug: "personal-blog",
				period: {
					from: "2024-01",
					to: null,
				},
				companyName: "個人ブログサイトの開発",
				description: [
					{
						title: "個人ブログサイトの開発",
						content:
							"Next.js と TypeScript を使用した個人ブログサイトを開発。Cloudflare へのデプロイ、記事管理機能、国際化対応などを実装。",
					},
				],
				category: "project",
				techStack: [siReact, siNextdotjs, siTypescript],
			},
			{
				slug: "fullstack-learning",
				period: {
					from: "2023",
					to: "2023",
				},
				companyName: "フルスタック開発の学習",
				description: [
					{
						title: "フルスタック開発の学習",
						content:
							"React、Next.js、TypeScript、Node.js などのモダンな Web 技術スタックを習得。Feature-Sliced Design などの設計手法も学習。",
					},
				],
				category: "skill",
			},
			{
				slug: "portfolio-site",
				period: {
					from: "2022",
					to: "2023",
				},
				companyName: "ポートフォリオサイトの開発",
				description: [
					{
						title: "ポートフォリオサイトの開発",
						content:
							"自身の技術スタックやプロジェクトを紹介するポートフォリオサイトを作成。レスポンシブデザインとアクセシビリティを重視。",
					},
				],
				category: "project",
			},
		],
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		// 3つのアイテムがすべて表示されていることを確認
		await canvas.findByText("個人ブログサイトの開発");
		await canvas.findByText("フルスタック開発の学習");
		await canvas.findByText("ポートフォリオサイトの開発");

		// 最新のアイテムに「現在」が表示されていることを確認
		await canvas.findByText("2024-01 - 現在");
	},
};

/**
 * 1つだけのアイテムを持つタイムライン
 *
 * 単一のタイムラインアイテムを表示。
 */
export const 単一アイテム: Story = {
	tags: ["code-only"],
	args: {
		presentLabel: "現在",
		items: [
			{
				slug: "personal-blog",
				period: {
					from: "2024-01",
					to: null,
				},
				companyName: "個人ブログサイトの開発",
				description: [
					{
						title: "個人ブログサイトの開発",
						content:
							"Next.js と TypeScript を使用した個人ブログサイトを開発。Cloudflare へのデプロイ、記事管理機能、国際化対応などを実装。",
					},
				],
				category: "project",
			},
		],
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		// アイテムが表示されていることを確認
		await canvas.findByText("個人ブログサイトの開発");
	},
};

/**
 * 空のタイムライン
 *
 * アイテムが空の配列の場合、何も表示されない。
 */
export const 空: Story = {
	tags: ["code-only"],
	args: {
		presentLabel: "現在",
		items: [],
	},
	render: ({ items }) => {
		// 空の場合は説明テキストを表示
		if (items.length === 0) {
			return <div className="text-muted-foreground">アイテムがありません</div>;
		}

		return <StepperTimeline items={items} presentLabel="現在" />;
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		// 空の場合の説明テキストが表示されていることを確認
		await canvas.findByText("アイテムがありません");
	},
};

/**
 * 縦線とクリック操作
 *
 * 縦線はアイテム同士をつなぐものなので、最後のアイテムには付かない。
 * onItemClick を渡すと各アイテムがボタンになり、クリックや Enter で通知される。
 */
export const 縦線とクリック: Story = {
	tags: ["code-only"],
	args: {
		presentLabel: "現在",
		onItemClick: fn(),
		items: [
			{
				slug: "first",
				period: { from: "2024-01", to: null },
				companyName: "最初の会社",
				description: [],
				category: "project",
			},
			{
				slug: "second",
				period: { from: "2022-04", to: "2023-12" },
				companyName: "次の会社",
				description: [],
				category: "project",
			},
		],
	},
	play: async ({ args, canvasElement }) => {
		const canvas = within(canvasElement);

		// Then: 縦線は 2 アイテムに対して 1 本だけ
		await expect(canvasElement.querySelectorAll(".w-px")).toHaveLength(1);

		// When: 2 つ目のアイテムをクリック
		await userEvent.click(
			canvas.getByRole("button", { name: "View details for 次の会社" })
		);

		// Then: クリックしたアイテムが渡される
		await expect(args.onItemClick).toHaveBeenCalledWith(args.items[1]);

		// When: 1 つ目のアイテムにフォーカスして Enter
		canvas.getByRole("button", { name: "View details for 最初の会社" }).focus();
		await userEvent.keyboard("{Enter}");

		// Then: キーボードでも通知される
		await expect(args.onItemClick).toHaveBeenLastCalledWith(args.items[0]);
	},
};

/**
 * 空配列のときはコンポーネント自体が何も描画しない
 */
export const 空配列では何も描画しない: Story = {
	tags: ["code-only"],
	args: {
		presentLabel: "現在",
		items: [],
	},
	play: async ({ canvasElement }) => {
		// Then: 何も描画されない
		await expect(canvasElement.textContent).toBe("");
	},
};
