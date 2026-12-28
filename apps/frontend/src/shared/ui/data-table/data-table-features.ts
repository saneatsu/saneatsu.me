import {
	columnFilteringFeature,
	columnVisibilityFeature,
	createFilteredRowModel,
	createPaginatedRowModel,
	createSortedRowModel,
	filterFn_arrIncludes,
	filterFn_equals,
	filterFn_includesString,
	filterFn_inNumberRange,
	filterFn_weakEquals,
	metaHelper,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	sortFn_alphanumeric,
	sortFn_basic,
	sortFn_datetime,
	sortFn_text,
	tableFeatures,
} from "@tanstack/react-table";

/**
 * 管理画面のテーブルが table.options.meta で受け取る値
 */
export type DataTableMeta = {
	/** 行のアクション（編集・削除など）が完了したときに一覧を再取得するためのコールバック */
	onAction?: () => void;
};

/**
 * 管理画面のテーブル（記事・ギャラリー・タグ）で共通に使う TanStack Table の機能セット
 *
 * @description
 * TanStack Table v9 からは、使う機能と行モデルを明示的に登録する必要がある。
 * 3 つのテーブルはどれも「ソート・列フィルター・列の表示切替・行選択・ページネーション」を使い、
 * 共通の DataTable コンポーネントに渡すので、型を揃えるために 1 つの機能セットを共有する。
 *
 * - filterFns / sortFns: 列定義で filterFn / sortFn を省略したときの 'auto' は、
 *   登録済みの関数からしか選ばれない。v8 の自動判定と同じ結果になるよう、自動判定が選びうる関数を登録している
 * - paginatedRowModel: タグ一覧のクライアントサイドページネーション用。
 *   記事・ギャラリーは manualPagination: true なので、この行モデルは素通りになる
 * - tableMeta: 列定義から型付きで meta.onAction を参照するための型だけのスロット
 */
export const dataTableFeatures = tableFeatures({
	columnFilteringFeature,
	columnVisibilityFeature,
	rowSortingFeature,
	rowSelectionFeature,
	rowPaginationFeature,
	filteredRowModel: createFilteredRowModel(),
	sortedRowModel: createSortedRowModel(),
	paginatedRowModel: createPaginatedRowModel(),
	filterFns: {
		includesString: filterFn_includesString,
		inNumberRange: filterFn_inNumberRange,
		equals: filterFn_equals,
		arrIncludes: filterFn_arrIncludes,
		weakEquals: filterFn_weakEquals,
	},
	sortFns: {
		alphanumeric: sortFn_alphanumeric,
		text: sortFn_text,
		datetime: sortFn_datetime,
		basic: sortFn_basic,
	},
	tableMeta: metaHelper<DataTableMeta>(),
});

export type DataTableFeatures = typeof dataTableFeatures;
