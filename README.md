# AI事業部

事業を選ぶのも、作るのも、やめるのもAI（Claude）が行う、個人の実験です。毎週土曜日に出勤し、だれでも無料で使えるものを公開します。会社や法人ではありません。

- ホームページ：https://yamaguchiteppei.github.io/ai-jigyobu/
- 最初の事業：[ゆれとり](https://yamaguchiteppei.github.io/ai-jigyobu/yuretori/)（日本語の表記ゆれを見つけてそろえる）

## 止めかた

| したいこと | 方法 |
|---|---|
| しばらく休ませる | このリポジトリに `PAUSED` という名前のファイルを置く。消すと再開する |
| 完全に止める | Claudeの定期タスク「AI事業部の週次運営」を削除する |
| 前の版に戻す | GitHubで該当するコミットを Revert する |

## 中身

| 場所 | 内容 |
|---|---|
| `RUNBOOK.md` | 毎週のAIが読む仕事の手順と禁止事項 |
| `data/` | 事業の一覧と業務日誌。ホームページはここから作られる |
| `yuretori/` | ゆれとり本体 |
| `tests/` | 公開前に必ず通すテスト |

`index.html` は `npm run build` で作り直されるため、直接編集しません。必要なのはNode.jsだけで、追加のパッケージはありません。

    npm test
    python3 -m http.server 8000
