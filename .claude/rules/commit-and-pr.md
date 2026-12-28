# コミット・PR 規約

## 粒度

- コミットはなるべく小さくする
  - 迷ったら「このコミットを revert したとき、1つの論理的変更だけが戻るか？」を基準にする
- PR はなるべく小さくする。数行の変更だけでも構わない
- バグを修正した場合は、対応するテストを必ず書く（`testing-standards.md`）

## コミットメッセージ

- [Conventional Commits](https://www.conventionalcommits.org/ja/v1.0.0/) に従い、すべて英語で書く
- 詳しいルールは `commitlint.config.cjs` を参照する
- メッセージはステージングされているファイルだけを対象にし、`git diff --staged` で差分を確認してから書く

### 構造

```
<Type>(Optional Scope): <Subject>

<optional Body>

<optional Footer>
```

### Type（必須）

破壊的変更の場合は `!` を付ける（例: `feat!: ...`、Scope があれば `feat(ui)!: ...`）。

- `build`: ビルドシステムや外部依存関係に関する変更
- `chore`: 補助ツールやライブラリの変更など、コードやテストに影響しない変更
- `ci`: 継続的インテグレーションに関する変更
- `docs`: ドキュメントのみの変更
- `feat`: 新機能の追加
- `fix`: バグ修正
- `perf`: パフォーマンス改善
- `refactor`: リファクタリング（バグ修正や機能追加を含まない）
- `revert`: コミットの取り消し
- `style`: コードの動作に影響しないフォーマットの変更
- `test`: テストの追加や修正

### Scope（任意）

`auth` / `api` / `ui` / `config` / `deps` / `docs` / `build` / `ci` / `lang` / `tests` / `styles` / `scripts` / `components` / `services` / `utils`

### Subject（必須）

- 大文字で始める
- 変更内容を簡潔に要約する
- 100文字以内に収める

### Body / Footer（任意）

- Body はタイトルの下に1行空けて書く。破壊的変更があれば `BREAKING CHANGE: ...` を書く
- Footer のトークンは空白の代わりに `-` を使う（例: `Acked-by`）。例外として `BREAKING CHANGE` はトークンとして使える

```
fix: Prevent racing of requests

Introduce a request id and a reference to latest request. Dismiss
incoming responses other than from latest request.

Refs: #123
```

## プルリクエスト

- タイトルは英語（コミットメッセージと同じ規約）、本文は日本語で書く

```markdown
## 概要
- 変更内容の要約（箇条書きで3-5項目）
- なぜこの変更が必要なのかの説明

## テスト計画
- [ ] 実施したテストや確認事項のチェックリスト
- [ ] レビュアーが確認すべき項目
```
