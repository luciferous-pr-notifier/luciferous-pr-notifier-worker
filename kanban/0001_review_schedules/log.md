# 0001_review_schedules 作業ログ

## 基本情報

- タスクファイルは `kanban/0001_review_schedules/0001_review_schedules.md`。
- 開始日時は 2026-12-21T14:27:23+09:00。
- 完了日時は 2026-12-21T14:28:58+09:00。

## タスク概要

schedules 配下のコードをレビューする。

## 調査結果

- `src/index.ts` は Worker の `scheduled` に `handleSchedule` を登録する。
- `cloudflare.config.ts` は `processorPullsCheck.cron` から scheduled トリガーを構成する。
- `src/handlers/scheduled/schedule_handler.ts` は `loggingHandler` でハンドラーを包み、`controller.cron` で関数を検索して await する。未登録の値には cron を cause に含むエラーを投げる。
- `src/handlers/scheduled/crons/index.ts` は `processorPullsCheck` の cron 文字列をキーに、その processor を登録する。
- `src/handlers/scheduled/types.ts` は cron 文字列と引数なしの非同期 processor、およびそれらを対応付ける文字列インデックス型を定義する。
- `package.json` のテストコマンドは `vp test`。リポジトリのファイル一覧で `test/index.test.ts` を確認した。

## 実装プラン

> `schedules` は `src/handlers/scheduled/` と解釈します。Worker の cron 登録から PR チェックまでを追い、取りこぼしや重複、エラー処理、テスト範囲を確認します。既存テストを実行し、指摘を重要度順にファイル・行番号付きで記録します。

処理の契約を確認するため、cron の登録元、呼び出す GitHub API、ログ、テストも参照する。

## プランニング経緯

初回提案がそのまま承認された。

## 会話内容

1. ユーザーが `schedules` 配下のレビューを依頼した。目的はコード品質の向上。
2. `kanban-kit:add-kanban` で `0001_review_schedules` を起票し、続けて実行するか確認した。ユーザーは「はい（すぐ実行する）」を選択した。
3. `kanban-kit:kanban` で上記のレビュー計画を提示した。ユーザーは「承認する」を選択した。

## 編集したファイル

- `0001_review_schedules.md` に承認済みプランを追記し、本ログを作成した。
- `0001_review_schedules.md` にレビュー指摘、検証結果、完了日時を追記した。

## 実行したコマンド

- 作業ツリーで `npm test -- --run` を実行した。Node.js v26.15.1、Vitest v5.1.2 の環境で `ERR_UNSUPPORTED_ESM_URL_SCHEME` が出て、テストは 0 件だった。
- `git log` と `git show HEAD^:src/handlers/scheduled/crons/pulls-check.ts` を実行した。直前のコミットの cron 処理は空で Worker 専用モジュールを import していなかった。現行のコミット `69d250f` で全ページの取得と Queue 送信が追加されている。
- 一時コピーで `cloudflare.config.ts` の processor import を外し、同じ cron 文字列を設定した。ローカルリスナーの使用を許可して `npm test -- --run` を実行すると、既存テストが 1 件実行され、`GET /` が 404 を返して失敗した。実装は `GET /health` で `{ ok: true }` を返し、`GET /` は 404 を返す。
- 一時コピーに元の Cloudflare 設定を戻し、ローカルリスナーの使用を許可して `npm run build` を実行した。Vite の Cloudflare プラグインの設定ロードでも `ERR_UNSUPPORTED_ESM_URL_SCHEME` が発生した。

## レビュー結果

1. **P1** `cloudflare.config.ts:3` の import は `pulls-check.ts:1` の `cloudflare:workers` を Node.js の設定ロードに持ち込む。`cloudflare.config.ts:4` の Worker エントリーポイントの import には専用の属性があり、設定ローダーはここで指定された実装を実行せずパスを保持する。cron 文字列をランタイム依存のないモジュールに切り出し、設定と scheduled ハンドラーの両方から参照する。
2. **P2** `pulls-check.ts:27` は GitHub App のインストールを全ページ取得し、各ページで `suspended_at === null` の ID を抽出する。`pulls-check.ts:19` は全 ID を単一の `sendBatch` に渡す。GitHub API の `per_page: 100` は全体件数の上限にならず、101 件以上では Cloudflare Queues のバッチ上限を超える。ID の小さい JSON を最大 100 件のバッチに分ける。途中の送信に失敗して再実行した場合は、送信済みの対象が再登録され得るため、同じ実行分を識別できるようにし、通知などの副作用はコンシューマーで重複排除する。[Cloudflare Queues JavaScript API](https://developers.cloudflare.com/queues/configuration/javascript-apis/)
3. **P3** `test/index.test.ts:4` の 1 件だけでは cron のディスパッチ、GitHub のページング、停止済み対象の除外、分割送信、送信失敗時のエラー伝播を検証できない。HTTP テストの実際の失敗も設定ロードのエラーの下に隠れていた。

## 判断・意思決定

- `TargetInstallation` のペイロードには `installationId` だけが含まれる。Queue のコンシューマーはリポジトリに含まれていないため、既存の重複排除の有無は判断できない。
- `handleInstallationCreated` は未停止で所有者条件を満たさないインストールを停止する。定期処理側は GitHub 上の停止状態を参照する。所有者条件の再確認を cron に求める要件はタスクに記載されていないため、独立した不具合としては計上しなかった。
- `loggingHandler` と `loggingAsyncFunctionWrapper` はエラーをログ出力して再スローする。cron の Queue 送信は await されるため、処理が送信エラーを成功として返す経路は見つからなかった。

## エラー・問題

- 一時コピーの初回テストおよびビルドでは、サンドボックス内のローカルリスナーが `EPERM` になった。許可付きで再実行して上記を確認した。
- 一時コピーの最初のビルドでは設定が参照する `.oxfmtrc.json` と `.oxlintrc.json` が不足していた。両ファイルをコピーして確認を続けた。
- 一時コピーでは GitHub App のシークレットと Tail Consumer に関する警告が出た。外部サービスへの接続や本番 Queue への送信は実施していない。
