import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { GalleryImage } from "@/shared/model";

import { GalleryTable } from "./gallery-table";

const { mockUseGetAdminGalleryImages, mockRefetch } = vi.hoisted(() => ({
	mockUseGetAdminGalleryImages: vi.fn(),
	mockRefetch: vi.fn(),
}));

vi.mock("@/entities/gallery", () => ({
	useGetAdminGalleryImages: mockUseGetAdminGalleryImages,
}));

// Replace the real actions (dialogs and mutations) with a button that only reports onAction
vi.mock("../gallery-actions/gallery-actions", () => ({
	GalleryActions: ({
		image,
		onAction,
	}: {
		image: GalleryImage;
		onAction: () => void;
	}) => (
		<button type="button" onClick={onAction}>
			{`action-${image.id}`}
		</button>
	),
}));

function buildImage(id: number, title: string, takenAt: string): GalleryImage {
	return {
		id,
		cfImageId: null,
		latitude: null,
		longitude: null,
		takenAt,
		status: "published",
		createdAt: "2024-01-01T00:00:00Z",
		updatedAt: "2024-01-01T00:00:00Z",
		translations: [
			{
				id,
				galleryImageId: id,
				language: "ja",
				title,
				description: null,
			},
		],
	} as unknown as GalleryImage;
}

const images = [
	buildImage(1, "Mountain", "2024-03-01T00:00:00Z"),
	buildImage(2, "River", "2024-01-01T00:00:00Z"),
	buildImage(3, "Forest", "2024-02-01T00:00:00Z"),
];

function renderTable(onRefresh = vi.fn()) {
	render(
		<NuqsTestingAdapter hasMemory>
			<GalleryTable onRefresh={onRefresh} />
		</NuqsTestingAdapter>
	);
	return { onRefresh };
}

/** Titles of the rendered rows in table order */
function getRowTitles(): string[] {
	const body = screen.getAllByRole("rowgroup")[1];
	return within(body)
		.getAllByRole("row")
		.map((row) => within(row).getAllByRole("cell")[1].textContent ?? "");
}

/** The options passed to useGetAdminGalleryImages on the latest render */
function getLatestQuery() {
	return mockUseGetAdminGalleryImages.mock.lastCall?.[0];
}

describe("GalleryTable", () => {
	beforeEach(() => {
		localStorage.clear();
		mockUseGetAdminGalleryImages.mockReset();
		mockRefetch.mockReset();
		mockUseGetAdminGalleryImages.mockReturnValue({
			data: { images, total: 120, page: 1, limit: 50 },
			isLoading: false,
			error: null,
			refetch: mockRefetch,
		});
	});

	it("requests the first server page and shows the server page count", () => {
		// Given / When
		renderTable();

		// Then
		expect(getLatestQuery()).toMatchObject({ page: 1, limit: 50 });
		expect(getRowTitles()).toEqual(["Mountain", "River", "Forest"]);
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

	it("sorts by taken date when the header is clicked", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();

		// When: first click sorts ascending
		await user.click(screen.getByRole("button", { name: "撮影日時" }));

		// Then
		expect(getLatestQuery()).toMatchObject({
			sortBy: "takenAt",
			sortOrder: "asc",
		});
		expect(getRowTitles()).toEqual(["River", "Forest", "Mountain"]);
	});

	it("filters rows by title", async () => {
		// Given
		const user = userEvent.setup();
		renderTable();

		// When
		await user.type(screen.getByPlaceholderText("タイトルで検索..."), "Riv");

		// Then
		expect(getRowTitles()).toEqual(["River"]);
	});

	it("passes the action callback through table meta", async () => {
		// Given
		const user = userEvent.setup();
		const { onRefresh } = renderTable();

		// When
		await user.click(screen.getByRole("button", { name: "action-2" }));

		// Then
		expect(mockRefetch).toHaveBeenCalledTimes(1);
		expect(onRefresh).toHaveBeenCalledTimes(1);
	});
});
