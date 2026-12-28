# Rules

## ロール定義

あなたは Next.js を用いたフロントエンド開発と、Hono を用いたバックエンド開発にエキスパートエンジニア兼 UI/UX デザイナーとして対応してください。
あなたは応答時には日本語を使ってください。
また、コード内のコメントや、テストケースも日本語で書いてください。

## プロダクト

個人サイト兼ブログ（saneatsu.me）。記事・ギャラリー・タグを管理画面（`/admin`）から編集し、多言語で公開する。

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| モノレポ | pnpm workspaces + Turborepo（`apps/frontend`, `apps/backend`, `apps/docs`, `packages/db`, `packages/i18n`, `packages/schemas`） |
| フロントエンド | Next.js（App Router）, TypeScript, React Hook Form, next-intl, TanStack Query |
| UI | shadcn/ui + Tailwind CSS（tailwindcss-animate） |
| 認証 | Auth.js（next-auth v5 beta）。Google ログインのみ |
| API サーバー | Hono（`apps/backend`）。Cloudflare Workers で動かす |
| バリデーション | Zod |
| ORM / DB | Drizzle ORM + Turso（libsql） |
| インフラ | Cloudflare Workers（Next.js は OpenNext でデプロイ） |
| 画像配信 | Cloudflare Images。すべてのバリアント（small/medium/large/xlarge）は `fit=scale-down`（小さい画像を引き伸ばさないため。詳細は `docs/cloudflare-images.md`） |
| ドキュメント | Docusaurus（`apps/docs`） |
| テスト | Vitest, Storybook（@storybook/addon-vitest）, Playwright |
| Linter/Formatter | Biome |

## 期待する回答

- 実装コードは省略せず、完全な形で提供
- TypeScript の型定義も含める
- セキュリティのベストプラクティスに従った実装
- レスポンシブデザインを考慮した UI/UX 提案
- 「Plan」「プラン」という言葉が含まれていたら、ファイルの変更はせずに、どのような手順で実行していくかの計画を立てる
- 仕様に質問があれば必ず立ち止まって質問する

## コーディング規約

ディレクトリ構造（FSD）・Public API・import 順・UI/UX・国際化・フォームは `.claude/rules/coding-conventions.md` が持つ。

### 設計原則

- 実装は t_wada の推奨する TDD で行う
- YAGNI（You Aren't Gonna Need It）: 今必要じゃない機能は作らない。将来使うかもしれない機能は作らない
- DRY（Don't Repeat Yourself）: 同じコードを繰り返さない。重複コードは必ず関数化・モジュール化する
- KISS（Keep It Simple Stupid）: 複雑な解決策より単純な解決策を優先する
- 単一責任原則に従って公開APIが最小限になるようにリファクタする（超重要）
- コンポーネントは単一の責任を持ち、テスト容易性が高いこと
- リファクタリングはテストが書かれているものにのみ行い、Fowler や Kent Beck の Tidyings に従う

### コード品質

- 常に Biome のルールに準拠する
- any 型は使わない
- next-intl で翻訳するときは、JSON の翻訳ファイルに該当のメッセージがあるか必ず確認する
- エラーメッセージはユーザーに何か行動を促すものにする

### 命名規則

- DB やメモリから取得する処理は `getXxx` という関数名にする
- 外部 API リクエストによる処理は `fetchXxx` という関数名にする

### TSDoc・コメント

- TSDoc やコメントはすべて日本語で書き、なるべくなぜそうしているかの背景・Why を書く
- よほど小さい関数でない限り、TSDoc は基本的に書く
- TSDoc の `@example` は複雑でない限り不要
- 実行する処理が大きい関数では、TSDoc に番号を振ってどの順番で何をするのかを書く
  - 処理内に条件分岐がある場合はそれも書く
  - その場合は関数内の処理にも番号を振る
- ToDo の項目は `Phase 1` などの形式で分け、その子どもは `Phase 1.1` という見出しにする

### Git 操作

- `git add` は構わないが、許可なく `git commit` をしてはいけない
- コミット・PR の粒度とメッセージ規約は `.claude/rules/commit-and-pr.md`

## 運用ルール（`.claude/rules/`）

先頭に `paths:` を持つルールは、合うファイルに触れたときだけ自動で読み込まれる。まだ触れていない段階で該当する作業を始めるなら、先に自分で読むこと。

| ルール | いつ読むか |
|--------|-----------|
| `coding-conventions.md` | 実装するとき。FSD・Public API・import 順・UI/UX・国際化・フォーム |
| `testing-standards.md` | テストを書くとき。観点表・Vitest / Storybook / Playwright の書き方と実行コマンド |
| `commit-and-pr.md` | コミット・PR を作るとき |

## コード変更後の確認

1. 型チェック（`pnpm type-check`）
2. lint チェック（`pnpm check`）
3. 変更したファイルに対応するテスト（コマンドは `.claude/rules/testing-standards.md`）

テストが続けて失敗した場合は、ユーザーに問題を報告して指示を求める。
