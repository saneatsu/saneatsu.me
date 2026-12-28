import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Tag } from "@/shared/model";

import { TagsTable } from "./tags-table";

const { mockUseGetAllTags } = vi.hoisted(() => ({
	mockUseGetAllTags: vi.fn(),
}));

vi.mock("@/entities/tag", () => ({
	useGetAllTags: mockUseGetAllTags,
}));

// Actions open dialogs and call mutations, which are out of scope for table behavior
vi.mock("../tag-actions/tag-actions", () => ({
	TagActions: () => null,
}));

/**
 * Build a tag whose name sorts by its index (tag-00, tag-01, ...) and whose
 * updatedAt grows with the index, so the default "updatedAt desc" order is the reverse.
 */
function buildTag(index: number): Tag {
	const name = `tag-${String(index).padStart(2, "0")}`;
	const day = String(index + 1).padStart(2, "0");
	return {
		id: index + 1,
		slug: name,
		translations: { ja: name, en: name, es: name },
		articleCount: index,
		createdAt: `2024-01-${day}T00:00:00Z`,
		updatedAt: `2024-02-${day}T00:00:00Z`,
	};
}

const tags = Array.from({ length: 12 }, (_, index) => buildTag(index));

function renderTable() {
	return render(
		<NuqsTestingAdapter hasMemory>
			<TagsTable />
		</NuqsTestingAdapter>
	);
}

/** Names of the rendered rows in table order */
function getRowNames(): string[] {
	const body = screen.getAllByRole("rowgroup")[1];
	return within(body)
		.getAllByRole("row")
		.map((row) => within(row).getAllByRole("cell")[0].textContent ?? "")
		.map((text) => text.replace(/tag-\d+$/, ""));
}

describe("TagsTable", () => {
	beforeEach(() => {
		localStorage.clear();
		mockUseGetAllTags.mockReturnValue({
			data: { data: tags },
			isLoading: false,
			error: null,
		});
	});

	it("shows the first page of tags sorted by updatedAt descending", () => {
		// Given / When: the table renders with 12 tags
		renderTable();

		// Then: 10 rows, newest first, and two pages in total
		const names = getRowNames();
		expect(names).toHaveLength(10);
		expect(names[0]).toBe("tag-11");
		expect(names[9]).toBe("tag-02");
		expect(screen.getByText(/ページ 1 \/ 2/)).toBeInTheDocument();
	});

	it("sorts by tag name when the name header is clicked", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();

		// When: sort by name (first click is ascending)
		await user.click(screen.getByRole("button", { name: "タグ名" }));

		// Then
		expect(getRowNames().slice(0, 3)).toEqual(["tag-00", "tag-01", "tag-02"]);

		// When: click again to toggle to descending
		await user.click(screen.getByRole("button", { name: "タグ名" }));

		// Then
		expect(getRowNames().slice(0, 3)).toEqual(["tag-11", "tag-10", "tag-09"]);
	});

	it("filters rows by the search input", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();

		// When
		await user.type(screen.getByPlaceholderText("タグ名で検索..."), "tag-07");

		// Then
		expect(getRowNames()).toEqual(["tag-07"]);
	});

	it("shows the empty message when no tag matches", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();

		// When
		await user.type(screen.getByPlaceholderText("タグ名で検索..."), "nothing");

		// Then
		expect(screen.getByText("タグが見つかりません")).toBeInTheDocument();
	});

	it("moves to the next page with the pagination buttons", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();
		expect(screen.getByRole("button", { name: "前へ" })).toBeDisabled();

		// When
		await user.click(screen.getByRole("button", { name: "次へ" }));

		// Then: the remaining two (oldest) tags are shown
		expect(getRowNames()).toEqual(["tag-01", "tag-00"]);
		expect(screen.getByText(/ページ 2 \/ 2/)).toBeInTheDocument();
	});
});
