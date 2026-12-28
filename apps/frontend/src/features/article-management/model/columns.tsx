"use client";

import type { Locale } from "@saneatsu/i18n";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

import { formatRelativeDate, getArticleEmoji, getImageUrl } from "@/shared/lib";
import { ARTICLE_STATUS_CONFIG, type Article } from "@/shared/model";
import { Badge, Button, type DataTableFeatures } from "@/shared/ui";

import { ArticleActions } from "../ui/article-actions/article-actions";

/**
 * 記事ステータスフィルター用のオプション定義
 */
export const articleStatusOptions = [
	{
		label: "公開済み",
		value: "published",
		variant: "success" as const,
	},
	{
		label: "下書き",
		value: "draft",
		variant: "secondary" as const,
	},
	{
		label: "アーカイブ",
		value: "archived",
		variant: "destructive" as const,
	},
];

/**
 * 相対日付表示コンポーネント
 *
 * @param dateString - ISO 8601形式の日付文字列
 * @returns 相対日付（x分前、x時間前、x日前）または絶対日付
 */
function DateCell({ dateString }: { dateString: string | null }) {
	const locale = useLocale();
	const t = useTranslations("article");

	if (!dateString) return <span className="text-muted-foreground">未設定</span>;

	const dateInfo = formatRelativeDate(dateString, locale as Locale);

	if (!dateInfo)
		return <span className="text-muted-foreground">無効な日付</span>;

	if (dateInfo.isRelative) {
		// 相対表示
		if (dateInfo.minutes !== undefined) {
			// 1時間未満
			return dateInfo.minutes === 0
				? t("justNow")
				: t("minutesAgo", { minutes: dateInfo.minutes });
		}
		if (dateInfo.hours !== undefined) {
			// 24時間未満
			return t("hoursAgo", { hours: dateInfo.hours });
		}
		if (dateInfo.days !== undefined) {
			// 10日以内
			return dateInfo.days === 0
				? t("today")
				: t("daysAgo", { days: dateInfo.days });
		}
	}

	// 絶対日付表示
	return <>{dateInfo.formatted}</>;
}

/**
 * 記事テーブルのカラム定義
 *
 * @description
 * @tanstack/react-tableのColumnDef型を使用したカラム定義。
 * Nitoプロジェクトのパターンに従った実装。
 *
 * カラム:
 * - 画像: サムネイル画像
 * - タイトル: 記事タイトルとスラッグ
 * - タグ: 記事のタグ
 * - ステータス: 公開/下書き/アーカイブ
 * - 閲覧数: 記事の閲覧数
 * - 公開日: 公開日時（未公開の場合は「未公開」を表示）
 * - 最終更新日: 更新日時
 * - アクション: 編集・削除ボタン
 */
export const columns: ColumnDef<DataTableFeatures, Article>[] = [
	{
		id: "image",
		header: "画像",
		cell: ({ row }) => {
			const article = row.original;

			return (
				<div className="relative w-20 aspect-video overflow-hidden rounded-md bg-muted flex-shrink-0">
					{article.cfImageId ? (
						<Image
							src={getImageUrl(article.cfImageId, "small")}
							alt={article.title}
							fill
							className="object-cover"
							sizes="80px"
						/>
					) : (
						<div className="flex h-full w-full items-center justify-center">
							<span className="text-3xl">{getArticleEmoji(article.id)}</span>
						</div>
					)}
				</div>
			);
		},
		enableSorting: false,
	},
	{
		accessorKey: "title",
		header: ({ column }) => (
			<Button
				variant="ghost"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				className="font-medium"
			>
				タイトル
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => {
			const article = row.original;
			return (
				<div className="space-y-1 min-w-[200px]">
					<Link
						href={`/admin/articles/${article.id}/edit`}
						className="font-medium hover:text-primary hover:underline transition-colors inline-block"
					>
						{article.title}
					</Link>
					<div className="text-sm text-muted-foreground">{article.slug}</div>
				</div>
			);
		},
		enableSorting: true,
	},
	{
		id: "tags",
		header: "タグ",
		cell: ({ row }) => {
			const article = row.original;
			return (
				<div className="flex flex-wrap gap-1 w-[200px]">
					{article.tags.length > 0 ? (
						article.tags.map((tag) => (
							<Badge key={tag.id} variant="outline" className="text-xs">
								{tag.translations.ja}
							</Badge>
						))
					) : (
						<span className="text-sm text-muted-foreground">-</span>
					)}
				</div>
			);
		},
		enableSorting: false,
		filterFn: (row, _id, value) => {
			// valueは選択されたタグIDの配列（文字列形式）
			const selectedTagIds = value as string[];
			const article = row.original;
			const articleTagIds = article.tags.map((tag) => tag.id.toString());
			// 記事のタグIDと選択されたタグIDの交差をチェック
			return selectedTagIds.some((tagId) => articleTagIds.includes(tagId));
		},
	},
	{
		accessorKey: "status",
		header: "ステータス",
		cell: ({ row }) => {
			const article = row.original;
			const config = ARTICLE_STATUS_CONFIG[article.status];
			return (
				<div className="flex justify-center w-[120px]">
					<Badge variant={config.variant}>{config.label}</Badge>
				</div>
			);
		},
		enableSorting: false,
		filterFn: (row, id, value) => {
			return value.includes(row.getValue(id));
		},
	},
	{
		accessorKey: "viewCount",
		header: ({ column }) => (
			<Button
				variant="ghost"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				className="font-medium"
			>
				閲覧数
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => {
			const article = row.original;
			return (
				<div className="text-sm font-medium text-right w-[100px]">
					{article.viewCount?.toLocaleString() ?? "0"}
				</div>
			);
		},
		enableSorting: true,
	},
	{
		accessorKey: "publishedAt",
		header: ({ column }) => (
			<Button
				variant="ghost"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
				className="font-medium"
			>
				公開日
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => {
			const article = row.original;
			return (
				<div className="text-sm w-[180px]">
					{article.publishedAt ? (
						<DateCell dateString={article.publishedAt} />
					) : (
						<span className="text-muted-foreground">未公開</span>
					)}
				</div>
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
				最終更新日
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => {
			const article = row.original;
			return (
				<div className="text-sm w-[180px]">
					<DateCell dateString={article.updatedAt || article.publishedAt} />
				</div>
			);
		},
		enableSorting: true,
	},
	{
		id: "actions",
		header: "アクション",
		cell: ({ row, table }) => {
			const article = row.original;
			const meta = table.options.meta;
			return (
				<div className="w-[120px]">
					<ArticleActions
						article={article}
						onAction={meta?.onAction || (() => {})}
					/>
				</div>
			);
		},
		enableSorting: false,
	},
];
