# schedules 配下のコードレビュー

## 目的

schedules 配下のコード品質を向上させる。

## 要望

schedules 配下のコードをレビューする。

## プラン

- `src/handlers/scheduled/` を対象とし、Worker の cron 登録から PR チェックまでの処理を追う。
- 処理の取りこぼし、重複、エラー処理、テスト範囲を確認する。
- 既存テストを実行し、指摘を重要度順にファイル・行番号付きで記録する。

## 完了サマリー

- 完了日時は 2026-12-21T14:28:58+09:00。
- **P1** [cloudflare.config.ts:3](../../cloudflare.config.ts#L3) の通常の import が Worker 専用の `cloudflare:workers` を Node.js で読み込み、ビルドとテストが起動時に失敗する。cron 文字列をランタイム依存のない設定モジュールに置く。
- **P2** [pulls-check.ts:19](../../src/handlers/scheduled/crons/pulls-check.ts#L19) で全件を一度に送信するため、有効なインストールが 101 件以上になると、その回の登録が失敗する。最大 100 件ずつ送信し、部分成功後の再実行で重複を扱えるようにする。[Cloudflare Queues JavaScript API](https://developers.cloudflare.com/queues/configuration/javascript-apis/)
- **P3** [index.test.ts:4](../../test/index.test.ts#L4) の既存テストは HTTP のみを対象とする。一時コピーで設定の import を外すとテストが起動し、`GET /` は期待値の 200 に対して 404 を返した。ヘルスチェックの実際のルートにテストを合わせ、定期処理ではページをまたぐ取得、停止済み対象の除外、100/101 件の境界、送信失敗時の伝播を検証する。
- 検証結果とレビューの詳細を [log.md](log.md) に記録した。
