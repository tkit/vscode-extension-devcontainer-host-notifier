# VS Code Marketplace 公開ガイド

このドキュメントでは、`host-notifier` を Visual Studio Code Marketplace に公開するための手順を説明します。

## 1. 事前準備

### A. パブリッシャーアカウント
1.  [Marketplace Management Page](https://marketplace.visualstudio.com/manage) にアクセスします。
2.  Microsoft アカウントでサインインします。
3.  既存のパブリッシャーを使用するか、**新規作成**します。
    *   *ここで設定した「Publisher ID」（例: `tkit`）を控えておいてください。*

### B. パーソナルアクセストークン (PAT)
公開用コマンドラインツール (`vsce`) の認証には PAT が必要です。
1.  [Azure DevOps](https://dev.azure.com/) にアクセスします。
2.  右上の **User Settings** > **Personal access tokens** を開きます。
3.  **New Token** を作成します：
    *   **Name**: `vsce-publish` (任意の名前)
    *   **Organization**: "All accessible organizations" (すべての組織)
    *   **Scopes**: **Custom defined** を選択し、下の方にある **Marketplace** -> **Manage** にチェックを入れます。
4.  **生成されたトークン文字列をコピー**します。（再表示されないので注意してください）

## 2. コードベースの準備

公開前に、以下のメタデータが正しいか必ず確認してください。

### `package.json`
以下のフィールドを編集します：
*   **`publisher`**: 手順1Aで作成した ID と一致させる必要があります。
*   **`repository`**: ご自身の公開 GitHub リポジトリの URL に変更してください。
*   **`displayName`**: ユーザーに表示される拡張機能名です。
*   **`description`**: 拡張機能の簡潔な説明です。
*   **`icon`**: アイコンを設定する場合、ルートディレクトリに `icon.png` (128x128px 推奨) があることを確認してください。

### ファイル類
*   **`LICENSE`**: ダミーのテキストを削除し、採用するライセンス（MITなど）の正式な条文に書き換えてください。
*   **`README.md`**: これが Marketplace のトップページになります。画像やリンク切れがないか確認してください。
*   **`.vscodeignore`**: パッケージに含めたくないファイル（`.git`, `src`, `test` など）が除外されているか確認してください。（設定済みです）

## 3. VSCE のインストール

公開用ツールをグローバルにインストールします：

```bash
npm install -g @vscode/vsce
```

## 4. 公開 (Publish)

### A. ログイン
手順1Bで取得した PAT を使ってログインします。

```bash
vsce login tkit
# プロンプトが表示されたら PAT を貼り付けます
```

### B. 公開コマンド
プロジェクトのルートディレクトリで実行します：

```bash
vsce publish
```

*   自動的に `npm run vscode:prepublish` が実行され、ビルドとパッケージングが行われます。
*   検証が完了すると数分で公開されます。

### C. アップデート手順
後日、更新版をリリースする場合：
1.  `package.json` の `version` を上げます（例: `0.0.1` -> `0.0.2`）。
2.  再度 `vsce publish` を実行します。
    *   または、セマンティックバージョニング用コマンドも使えます: `vsce publish patch`, `vsce publish minor`

## 5. 確認

コンソールに表示された Marketplace の URL にアクセスし、拡張機能が公開されていることを確認してください！
