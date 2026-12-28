import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { DateTimePicker } from "./datetime-picker";

const meta = {
	component: DateTimePicker,
	parameters: {
		viewport: {
			defaultViewport: "reset",
		},
	},
	args: {
		onChange: fn(),
		granularity: "day",
	},
} satisfies Meta<typeof DateTimePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * 開いているポップオーバーから月ヘッダー（年Select・月Select・前後ボタン）を取得する
 *
 * @description
 * ポップオーバーは portal で body 直下に描画されるため、document.body を起点に探す。
 * 前後ボタンにはアクセシブルな名前がないので、月ヘッダー内の combobox 以外のボタンとして取得する。
 * 月が変わると要素が差し替わることがあるため、操作のたびに取り直す前提で使う。
 */
async function getMonthCaption(canvasElement: HTMLElement) {
	const body = within(canvasElement.ownerDocument.body);
	const [yearSelect, monthSelect] = await body.findAllByRole("combobox");
	const caption = yearSelect.parentElement as HTMLElement;
	const [prevButton, nextButton] = within(caption)
		.getAllByRole("button")
		.filter((button) => button.getAttribute("role") !== "combobox");

	return { body, yearSelect, monthSelect, prevButton, nextButton };
}

/**
 * トリガーボタンを押してポップオーバーを開き、月ヘッダーを取得する
 */
async function openMonthCaption(canvasElement: HTMLElement) {
	await userEvent.click(within(canvasElement).getByRole("button"));
	return getMonthCaption(canvasElement);
}

/**
 * 値が未選択の初期表示
 */
export const Default: Story = {
	name: "未選択（プレースホルダー表示）",
	tags: ["code-only"],
	args: {
		placeholder: "日付を選択",
	},
};

/**
 * 月ヘッダーの前後ボタンで表示月が切り替わる
 */
export const NavigateMonthWithArrows: Story = {
	name: "前後ボタンで表示月が切り替わる",
	args: {
		value: new Date(2025, 5, 15),
	},
	play: async ({ canvasElement }) => {
		// Given: 2025年6月を値に持つピッカーを開いた状態
		const initial = await openMonthCaption(canvasElement);
		await expect(initial.yearSelect).toHaveTextContent("2025");
		await expect(initial.monthSelect).toHaveTextContent("6月");

		// When: 次の月ボタンを押す
		await userEvent.click(initial.nextButton);

		// Then: 月Selectの表示が7月に変わる
		await waitFor(async () =>
			expect(
				(await getMonthCaption(canvasElement)).monthSelect
			).toHaveTextContent("7月")
		);

		// When: 前の月ボタンを2回押す
		await userEvent.click((await getMonthCaption(canvasElement)).prevButton);
		await userEvent.click((await getMonthCaption(canvasElement)).prevButton);

		// Then: 月Selectの表示が5月に変わる
		await waitFor(async () =>
			expect(
				(await getMonthCaption(canvasElement)).monthSelect
			).toHaveTextContent("5月")
		);
	},
};

/**
 * 年をまたいで前の月に戻ると年Selectの表示も変わる
 */
export const NavigateAcrossYear: Story = {
	name: "年をまたぐと年Selectの表示も変わる",
	args: {
		value: new Date(2025, 0, 15),
	},
	play: async ({ canvasElement }) => {
		// Given: 2025年1月を値に持つピッカーを開いた状態
		const { prevButton } = await openMonthCaption(canvasElement);

		// When: 前の月ボタンを押す
		await userEvent.click(prevButton);

		// Then: 2024年12月が表示される
		const { yearSelect, monthSelect } = await getMonthCaption(canvasElement);
		await waitFor(() => expect(yearSelect).toHaveTextContent("2024"));
		await expect(monthSelect).toHaveTextContent("12月");
	},
};

/**
 * 年範囲の下限の月では前の月ボタンが無効になる
 */
export const PrevDisabledAtLowerBound: Story = {
	name: "年範囲の下限月では前の月ボタンが無効",
	args: {
		yearRange: 0,
		value: new Date(new Date().getFullYear(), 0, 15),
	},
	play: async ({ canvasElement }) => {
		// Given/When: yearRange=0 で今年1月を値に持つピッカーを開く
		const { prevButton, nextButton } = await openMonthCaption(canvasElement);

		// Then: 前の月ボタンだけが無効になる
		await expect(prevButton).toBeDisabled();
		await expect(nextButton).toBeEnabled();
	},
};

/**
 * 年範囲の上限の月では次の月ボタンが無効になる
 */
export const NextDisabledAtUpperBound: Story = {
	name: "年範囲の上限月では次の月ボタンが無効",
	args: {
		yearRange: 0,
		value: new Date(new Date().getFullYear(), 11, 15),
	},
	play: async ({ canvasElement }) => {
		// Given/When: yearRange=0 で今年12月を値に持つピッカーを開く
		const { prevButton, nextButton } = await openMonthCaption(canvasElement);

		// Then: 次の月ボタンだけが無効になる
		await expect(nextButton).toBeDisabled();
		await expect(prevButton).toBeEnabled();
	},
};

/**
 * 年Selectで年を変更できる
 */
export const ChangeYearWithSelect: Story = {
	name: "年Selectで表示年を変更できる",
	args: {
		value: new Date(2025, 5, 15),
	},
	play: async ({ canvasElement }) => {
		// Given: 2025年6月を値に持つピッカーを開いた状態
		const { body, yearSelect } = await openMonthCaption(canvasElement);

		// When: 年Selectで2023を選ぶ
		await userEvent.click(yearSelect);
		await userEvent.click(await body.findByRole("option", { name: "2023" }));

		// Then: 2023年6月が表示される
		const { yearSelect: yearAfter, monthSelect } =
			await getMonthCaption(canvasElement);
		await waitFor(() => expect(yearAfter).toHaveTextContent("2023"));
		await expect(monthSelect).toHaveTextContent("6月");
	},
};
