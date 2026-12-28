/**
 * メッセージの最大文字数
 *
 * API ルート（app/api/article-chat/route.ts）での入力チェックと、フロントエンドのエラーメッセージ
 * （i18n の翻訳パラメータ）の両方で使う。クライアントのコードがサーバー専用のルートファイル
 * （next/server に依存する）を import しなくて済むよう、model に置いている。
 */
export const MAX_MESSAGE_LENGTH = 2_000;
