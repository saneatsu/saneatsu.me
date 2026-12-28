"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import Link from "next/link";

import type { Tag } from "@/shared/model";
import { Button, type DataTableFeatures } from "@/shared/ui";

import { TagActions } from "../ui/tag-actions/tag-actions";

/**
 * 日付フォーマット関数
 *
 * @param dateString - フォーマット対象の日付文字列
 * @returns フォーマットされた日付文字列
 */
function formatDate(dateString: string): string {
	try {
		const date = new Date(dateString);
		return new Intl.DateTimeFormat("ja-JP", {
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
		}).format(date);
	} catch {
		return "無効な日付";
	}
}

/**
 * タグテーブルのカラム定義
 *
 * @description
 * @tanstack/react-tableのColumnDef型を使用したカラム定義。
 *
 * カラム:
 * - タグ名: 日本語のタグ名（メイン）とスラッグ（サブテキスト）
 * - 記事数: このタグが付けられた記事の数
 * - 作成日: 作成日時
 * - 更新日: 更新日時
 */
export const columns: ColumnDef<DataTableFeatures, Tag>[] = [
	{
		id: "name",
		accessorFn: (row) => row.translations.ja,
		header: ({ column }) => (
			<Button
				variant="ghost"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				className="font-medium"
			>
				タグ名
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => {
			const tag = row.original;
			return (
				<Link
					href={`/admin/tags/${tag.id}/edit`}
					className="block min-w-[200px] hover:underline"
				>
					<div className="font-medium">
						{tag.translations.ja || "タグ名なし"}
					</div>
					<div className="text-sm text-muted-foreground">{tag.slug}</div>
				</Link>
			);
		},
		enableSorting: true,
	},
	{
		accessorKey: "articleCount",
		header: ({ column }) => (
			<Button
				variant="ghost"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				className="font-medium"
			>
				記事数
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => {
			const tag = row.original;
			return (
				<div className="text-sm font-medium text-right w-[100px]">
					{tag.articleCount.toLocaleString()}
				</div>
			);
		},
		enableSorting: true,
	},
	{
		accessorKey: "createdAt",
		header: ({ column }) => (
			<Button
				variant="ghost"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				className="font-medium"
			>
				作成日
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => {
			const tag = row.original;
			return (
				<div className="text-sm w-[180px]">{formatDate(tag.createdAt)}</div>
			);
		},
		enableSorting: true,
	},
	{
		accessorKey: "updatedAt",
		header: ({ column }) => (
			<Button
				variant="ghost"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				className="font-medium"
			>
				更新日
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => {
			const tag = row.original;
			return (
				<div className="text-sm w-[180px]">{formatDate(tag.updatedAt)}</div>
			);
		},
		enableSorting: true,
	},
	{
		id: "actions",
		header: "アクション",
		cell: ({ row }) => {
			const tag = row.original;
			return (
				<div className="w-[120px]">
					<TagActions tag={tag} />
				</div>
			);
		},
		enableSorting: false,
	},
];
