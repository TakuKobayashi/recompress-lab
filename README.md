# Recompress Lab

画像の Error Level Analysis（ELA）を試せるデモと API です。指定した品質で画像を JPEG に再圧縮し、元のピクセルとの差を増幅して表示します。差が大きい領域ほど明るく見えます。輪郭や質感、過去の再保存、透過も差分に影響するため、編集の有無はほかの証拠とあわせて判断してください。

ルートの `package.json` に依存関係とコマンドをまとめています。Hono API と画像処理は `src/api`、デモ画面は `src/frontend`、各ランタイムの起動コードは `src/entrypoints` にあります。ELA の JPEG 再圧縮、画素差分、PNG 出力は Jimp で処理します。

## ローカルで試す

Node.js 22.12 以上の 22 系または対応する新しい LTS と npm 10 以上を使用します。この README があるディレクトリで実行してください。

```sh
npm ci
npm run dev
```

- デモは [http://localhost:8787/](http://localhost:8787/) です。JPEG・PNG をドロップするかファイルを選択し、「ELA 解析を実行」を押すと、元画像と変換画像を並べて確認できます。API の JSON とダウンロードも利用できます。
- [API リファレンス](http://localhost:8787/api-reference.html) は [OpenAPI 仕様](docs/swagger.yml) から生成します。
- [稼働確認](http://localhost:8787/api/health) は JSON を返します。

`npm run dev` は Vite と Wrangler を同時に起動します。ブラウザーでポート 8787 のデモを開いておくと、`src/frontend` の React コンポーネントや CSS の変更が保存時に反映されます。Vite は `/api/*` をポート 8788 のローカル Worker に転送します。

本番と同じ Static Assets の配信をローカルで確認する場合は、`npm run dev:worker` を使い、[http://127.0.0.1:8788/](http://127.0.0.1:8788/) を開きます。

## API を呼び出す

リクエストは `multipart/form-data` で、`image` に JPEG または PNG の画像ファイルを指定します。省略可能な `quality` は JPEG 再圧縮品質（1〜99、既定 75）、`scale` は差分の増幅係数（1〜50、既定 10）です。

```sh
curl -F "image=@photo.jpg" -F "quality=75" -F "scale=10" "http://localhost:8787/api/ela" -o ela-result.png
curl -F "image=@photo.jpg" "http://localhost:8787/api/ela?format=json" -o ela-result.json
```

Windows PowerShell では `curl.exe` を使えます。JSON には、元画像のファイル名・バイト数・寸法、使用した設定、増幅前の平均絶対差分、Base64 エンコードした PNG が含まれます。元画像、変換画像、解析結果はリクエストの処理中だけサーバーのメモリ上にあり、応答には `Cache-Control: no-store` が付きます。

## Cloudflare Workers にデプロイ

```sh
npm run deploy
```

TanStack Start がビルド時にページをプリレンダリングします。`recompress-lab` Worker の Static Assets が `dist/client` の HTML、JavaScript、CSS、API リファレンスを配信します。同じ Worker の Hono が `/api/*` を処理します。デプロイには対象アカウントでの Wrangler の認証が必要です。

画像のデコードと JPEG 再圧縮は CPU を使用します。本番環境では利用するプランの [Workers CPU 上限](https://developers.cloudflare.com/workers/platform/limits/#cpu-time) に対し、想定する画像サイズでの処理時間を確認してください。

## 同じ API を AWS Lambda にデプロイ

`npm run build:lambda` で、Hono の Lambda アダプターと依存関係を含む `dist/lambda/index.mjs` を生成します。ZIP の直下に `index.mjs` を置き、Node.js 22 の Lambda 関数にアップロードして、ハンドラーを `index.handler` に設定します。HTTP エンドポイントには Lambda Function URL を使用できます。

```powershell
npm run build:lambda
Compress-Archive -LiteralPath dist/lambda/index.mjs -DestinationPath dist/lambda.zip -Force
aws lambda update-function-code --function-name YOUR_FUNCTION_NAME --zip-file fileb://dist/lambda.zip
```

Lambda 側では `/api/health` の `runtime` が `aws-lambda` になります。デモ画面と API リファレンスは Workers の Static Assets で配信します。Lambda へのアップロードには、関数に設定した HTTP エンドポイントのペイロード上限も適用されます。
