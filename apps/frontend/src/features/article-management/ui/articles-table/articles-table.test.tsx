import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { Article } from "@/shared/model";

import { ArticlesTable } from "./articles-table";

const { mockUseGetAllArticles, mockRefetch } = vi.hoisted(() => ({
	mockUseGetAllArticles: vi.fn(),
	mockRefetch: vi.fn(),
}));

vi.mock("@/entities/article", () => ({
	useGetAllArticles: mockUseGetAllArticles,
}));

vi.mock("@/entities/tag", () => ({
	useGetAllTags: () => ({ data: { data: [] } }),
}));

vi.mock("@/features/dashboard", () => ({
	useDashboardOverview: () => ({ data: undefined }),
}));

// Replace the real actions (dialogs and mutations) with a button that only reports onAction
vi.mock("../article-actions/article-actions", () => ({
	ArticleActions: ({
		article,
		onAction,
	}: {
		article: Article;
		onAction: () => void;
	}) => (
		<button type="button" onClick={onAction}>
			{`action-${article.slug}`}
		</button>
	),
}));

function buildArticle(
	id: number,
	title: string,
	status: Article["status"],
	viewCount: number
): Article {
	return {
		id,
		slug: `article-${id}`,
		title,
		content: "",
		status,
		updatedAt: "2024-02-01T00:00:00Z",
		publishedAt: status === "published" ? "2024-01-01T00:00:00Z" : null,
		viewCount,
		cfImageId: null,
		tags: [],
	} as Article;
}

const articles = [
	buildArticle(1, "Alpha", "published", 30),
	buildArticle(2, "Bravo", "draft", 10),
	buildArticle(3, "Charlie", "published", 20),
];

function renderTable(onRefresh = vi.fn()) {
	render(
		<NuqsTestingAdapter hasMemory>
			<ArticlesTable onRefresh={onRefresh} />
		</NuqsTestingAdapter>
	);
	return { onRefresh };
}

/** Titles of the rendered rows in table order */
function getRowTitles(): string[] {
	const body = screen.getAllByRole("rowgroup")[1];
	return within(body)
		.getAllByRole("row")
		.map((row) => within(row).getAllByRole("cell")[1].textContent ?? "")
		.map((text) => text.replace(/article-\d+$/, ""));
}

/** The options passed to useGetAllArticles on the latest render */
function getLatestQuery() {
	return mockUseGetAllArticles.mock.lastCall?.[0];
}

describe("ArticlesTable", () => {
	beforeAll(() => {
		// cmdk (used by the faceted filter) scrolls the active option, which jsdom does not implement
		Element.prototype.scrollIntoView = vi.fn();
	});

	beforeEach(() => {
		localStorage.clear();
		mockUseGetAllArticles.mockReset();
		mockRefetch.mockReset();
		mockUseGetAllArticles.mockReturnValue({
			data: {
				data: articles,
				pagination: { page: 1, limit: 50, total: 120, totalPages: 3 },
			},
			isLoading: false,
			error: null,
			refetch: mockRefetch,
		});
	});

	it("requests the first server page and shows the server page count", () => {
		// Given / When
		renderTable();

		// Then
		expect(getLatestQuery()).toMatchObject({
			page: 1,
			limit: 50,
			sortBy: "updatedAt",
			sortOrder: "desc",
		});
		expect(getRowTitles()).toHaveLength(3);
		expect(screen.getByText(/ページ 1 \/ 3/)).toBeInTheDocument();
	});

	it("requests the next server page when 次へ is clicked", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();

		// When
		await user.click(screen.getByRole("button", { name: "次へ" }));

		// Then
		expect(getLatestQuery()).toMatchObject({ page: 2 });
	});

	it("sorts by view count and passes the sort to the query", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();

		// When: first click sorts ascending
		await user.click(screen.getByRole("button", { name: "閲覧数" }));

		// Then
		expect(getLatestQuery()).toMatchObject({
			sortBy: "viewCount",
			sortOrder: "asc",
		});
		expect(getRowTitles()).toEqual(["Bravo", "Charlie", "Alpha"]);
	});

	it("filters rows by title and passes the search to the query", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();

		// When
		await user.type(screen.getByPlaceholderText("タイトルで検索..."), "Char");

		// Then
		expect(getRowTitles()).toEqual(["Charlie"]);
		expect(getLatestQuery()).toMatchObject({ search: "Char" });
	});

	it("filters rows by status with the faceted filter", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();

		// When
		await user.click(screen.getByRole("button", { name: /ステータス/ }));
		await user.click(await screen.findByRole("option", { name: /下書き/ }));

		// Then
		expect(getRowTitles()).toEqual(["Bravo"]);
		expect(getLatestQuery()).toMatchObject({ status: ["draft"] });
	});

	it("passes the action callback through table meta", async () => {
		// Given
		const user = userEvent.setup();
		const { onRefresh } = renderTable();

		// When
		await user.click(screen.getByRole("button", { name: "action-article-2" }));

		// Then
		expect(mockRefetch).toHaveBeenCalledTimes(1);
		expect(onRefresh).toHaveBeenCalledTimes(1);
	});
});
