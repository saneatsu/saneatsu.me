---
paths:
  - "apps/frontend/src/**"
  - "apps/backend/src/**"
  - "packages/**/src/**"
---

# コーディング規約（詳細）

## 1. ディレクトリ構造（Feature-Sliced Design）

[Feature-Sliced Designの公式ドキュメントを元に各層ごとの説明や具体的なディレクトリの作成方法をまとめる](https://zenn.dev/saneatsu/scraps/85d7e6db77e3d8) を踏襲する。
ただし、第2層は Pages Layer という名前ではなく Views Layer という名前を利用している。

- `apps/frontend/src` は app, views, widgets, features, entities, shared という Layer からなり、左側のものが上の階層
- 上の階層から下の階層を参照することはできるが、逆はできない
- 同一階層同士でも import することはできない
  - 例外的に entities layer だけは[クロスインポート](https://feature-sliced.github.io/documentation/ja/docs/reference/public-api#public-api-for-cross-imports)を利用することで可能

### index.ts（Public API）

- index.ts は Slice 直下だけが持つ
  - `entities/hoge/index.ts` だけ OK
  - `entities/hoge/api/index.ts` や `entities/hoge/api/fuga/index.ts` はだめ
- import するときは `from "@/entities/hoge"` とする
- [Public API](https://feature-sliced.github.io/documentation/ja/docs/reference/public-api#%E8%89%AF%E3%81%84%E5%85%AC%E9%96%8Bapi%E3%81%A8%E3%81%AF) ではその Slice 外で使用されているファイルのみを export し、`*` の使用は禁止する

## 2. コンポーネントの実装

- コロケーションを意識して、関連するコードはできるだけ近い場所で管理する
- ディレクトリ名、ファイル名はケバブケースで命名する
- コンポーネントを描画関数の中で定義しない（Biome の `noComponentHookFactories`）。レンダリングごとに別コンポーネント扱いになり、配下が再マウントされるため

## 3. import 順

以下の3つに区切って、それぞれの間に1行の改行を入れる。

1. 外部ライブラリ
2. 同一 app, package 内
3. 相対パス（同一 Slice 内）

```ts
// 外部ライブラリ
import type { Meta, StoryObj } from "@storybook/nextjs";
import { expect, within } from "storybook/test";

// 同一app, package内
import type { Article } from "@/shared";

// 相対パス（同一Slice内）
import { ArticleDetailView } from "./article-detail-view";
```

## 4. UI/UX デザイン

- shadcn/ui のコンポーネントを優先的に使用し、一貫したデザインを維持する
- 必要に応じて Tailwind CSS でカスタマイズする
- レスポンシブデザインを考慮したクラス設定にする
- アクセシビリティを考慮した aria 属性を付与する
- トランジションやアニメーションは適度に活用する
- ボタンは `<button>` ではなく shadcn/ui の `<Button>` を使う

## 5. 国際化（next-intl）

- テキストはすべて next-intl を使用する
- 翻訳ファイルは `packages/i18n/src/locales/*.json`。使う前に該当のメッセージがあるか必ず確認する
- 日付や数値のフォーマットは各言語に対応させる
- 言語切り替えに対応したレイアウト設計にする

## 6. フォーム

- shadcn/ui を利用して作成する
- React Hook Form を用いてコンポーネント内の状態を最適化する
- Zod を用いて入力値をバリデーションする

## 7. エラーハンドリング

- try-catch による適切なエラーハンドリングを行う
- ユーザーフレンドリーで、何か行動を促すエラーメッセージを表示する
- エラー状態をログに記録する
