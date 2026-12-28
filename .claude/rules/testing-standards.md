---
paths:
  - "**/*.test.{ts,tsx}"
  - "**/*.stories.tsx"
  - "apps/frontend/e2e/**"
  - "**/vitest.config.*"
  - "apps/frontend/playwright.config.ts"
---

# テスト実装規約

## 1. 共通事項

### 進め方

- TDD で進め、t_wada の推奨する進め方に従う
- テストを求められたら、最初にテスト項目を Unit Test / Integration Test / E2E それぞれで洗い出し、ユーザーとやりとりしながら更新してからテストコードを書く
- Testing Trophy を意識して結合テストを厚めにする。ただし単体テストも疎かにせず、テスト容易性を意識したコンポーネント設計を重視する

### 必須要件

1. まず「テスト観点の表（等価分割・境界値）」を Markdown 表で提示する
2. その表に基づいてテストコードを実装する
3. 失敗系を正常系と同数以上含める
4. 以下を必ず網羅する
   - 正常系（主要シナリオ）
   - 異常系（バリデーションエラー、例外）
   - 境界値（0, 最小, 最大, ±1, 空, NULL）
   - 不正な型・形式の入力
   - 外部依存の失敗（該当する場合）
   - 例外種別・エラーメッセージの検証
5. 各テストケースに Given/When/Then 形式のコメントを付ける
6. 実行コマンドとカバレッジ取得方法を末尾に記載する
7. 目標は分岐網羅 100%

不足している観点があれば自分で追加してから実装する。

### テストの独立性

- テスト間の依存関係を排除する
- 適切なセットアップとクリーンアップを行う
- グローバル状態を適切に管理する
- 外部から観測可能な動作をテストする

### コンポーネントの再設計

- テスト実行時に、コンポーネントの設計自体が適切か確かめる（妥当性を見るときはすべての呼び出し元を確認する）
- 切り取り方が不適切な場合はユーザーに伝え、代替案を提示する

## 2. Vitest（Unit Test / Integration Test）

- テスト対象と同じディレクトリに `[component-name].test.ts(x)` を置く
- `vitest` と `@testing-library` を使う
- `describe` で機能単位にグループ化し、`Unit Test` と `Integration Test` も `describe` で分ける
- 要素は `data-testid` ではなく、なるべく `aria-label` などアクセシビリティに関係する属性で取得する
- テストタイトルとテスト内のコメントは英語で書く

### テストデータとモック

- Factory パターンで現実的なテストデータを生成し、境界値と異常値も用意する
- 個々のテストケースに合わせたデータ生成の可視性を確保し、まとめたデータ生成やモック処理は避ける
- データのスコープ
  - グローバルデータ（Factory 生成のベースデータ）は先頭の `describe` の直前に置く
  - テストケース固有のデータは各テストケース内で定義する
  - 特定のグループでのみ使うデータはその `describe` 内で定義する
- モック関数は `vi.hoisted` で定義する

```ts
const { mockSample } = vi.hoisted(() => ({
  mockSample: vi.fn().mockImplementationOnce(() => "これはmockです"),
}));
```

## 3. Storybook

- `ui/` 以下のファイルには基本的に Story を作成する
- Props やバリデーションのパターンは `play()` で網羅的にテストする
- 操作するときに、そもそもコンポーネントのテスト容易性が高いか確認し、低ければ先にリファクタを提案する
- `meta.title` は使用しない
- `name` は日本語でわかりやすく書く
- Story のプロパティは `name`, `tags`, `args`, `parameters`, `render`, `play` の順で記述する
- `meta` では `parameters.viewport.defaultViewport` を明示的に `"reset"` にする（モバイル表示などを確認したい Story でだけ上書きする）
- `apps/frontend/.storybook/preview.tsx` で `NextIntlClientProvider` を指定しているので、Story 側では改めて書かない
- 型は `@storybook/nextjs-vite` から import する（framework は Vite ベース）
- story はブラウザで動くので、サーバー専用のモジュール（`next/server` や next-auth 本体に依存するもの）をクライアントのコードから import しない。避けられないものは `preview.tsx` の `sb.mock` で `__mocks__` のスタブに差し替える

### タグ

- `tags: ["code-only"]`：`play` を使わず UI の確認だけを担う Story
- `tags: ["validation"]`：`play` でフォームバリデーションを行う Story

## 4. Playwright（E2E）

- 特に重要なユーザーストーリーに対して E2E テストを実装する
- `playwright.config.ts` の `webServer` は無効になっているため、先に `pnpm dev`（http://localhost:3333）を起動しておく
- WARN: 既存の E2E はメールアドレスでのログインを前提にしているが、ログイン画面は Google ログインのみになっているため現在は失敗する

## 5. 実行コマンド

```sh
# Vitest（ワークスペース全体）
pnpm test

# Vitest（frontend の特定ファイル）
pnpm --filter @saneatsu/frontend exec vitest run src/path/to/file.test.tsx

# カバレッジ
pnpm --filter @saneatsu/frontend test:coverage

# Storybook のテスト（@storybook/addon-vitest が Chromium で story を実行する。Storybook の起動は不要）
pnpm --filter @saneatsu/frontend test-storybook

# 特定のファイルだけ実行
cd apps/frontend && pnpm test-storybook src/shared/ui/datetime-picker

# E2E
pnpm --filter @saneatsu/frontend e2e
pnpm --filter @saneatsu/frontend e2e:ui
```

バグを修正した場合は、対応するテストを Vitest / Storybook / Playwright のいずれか、またはいくつかで必ず書く。
