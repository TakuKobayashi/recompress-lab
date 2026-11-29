# Recompress Lab

画像の Error Level Analysis（ELA）を試せるデモと API です。指定した品質で画像を JPEG に再圧縮し、元のピクセルとの差を増幅して表示します。差が大きい領域ほど明るく見えます。輪郭や質感、過去の再保存、透過も差分に影響するため、編集の有無はほかの証拠とあわせて判断してください。

## ローカルで試す

Node.js 22.12 以上の 22 系または対応する新しい LTS と npm 10 以上を使用します。この README があるディレクトリで実行してください。

```sh
npm ci
npm run dev
```

- デモは [http://localhost:8787/](http://localhost:8787/) です。JPEG・PNG・静止 WebP をドロップするかファイルを選択し、「ELA 解析を実行」を押すと、元画像と変換画像を並べて確認できます。API の JSON とダウンロードも利用できます。
- [API リファレンス](http://localhost:8787/api-reference.html) は [OpenAPI 仕様](docs/swagger.yml) から生成します。
- [稼働確認](http://localhost:8787/api/health) は JSON を返します。

フロントエンドを編集しながら確認する場合は、Worker の起動中に別ターミナルで `npm run dev:frontend` を実行してください。Vite はポート 3000 で起動し、`/api/*` をポート 8787 の Worker に転送します。

## API を呼び出す

リクエストは `multipart/form-data` で、`image` に画像ファイルを指定します。ファイルは 10 MiB 以下、幅×高さは 200 万ピクセル以下です。省略可能な `quality` は JPEG 再圧縮品質（1〜99、既定 75）、`scale` は差分の増幅係数（1〜50、既定 10）です。

```sh
curl -F "image=@photo.jpg" -F "quality=75" -F "scale=10" "http://localhost:8787/api/ela" -o ela-result.png
curl -F "image=@photo.jpg" "http://localhost:8787/api/ela?format=json" -o ela-result.json
```

Windows PowerShell では `curl.exe` を使えます。JSON には、元画像のファイル名・バイト数・寸法、使用した設定、増幅前の平均絶対差分、Base64 エンコードした PNG が含まれます。元画像、変換画像、解析結果はリクエストの処理中だけサーバーのメモリ上にあり、応答には `Cache-Control: no-store` が付きます。

## ビルドとデプロイ

```sh
npm run build
npm run deploy:worker
```

TanStack Start がビルド時にページをプリレンダリングします。`recompress-lab` Worker の Static Assets が `packages/frontend/dist/client` の HTML、JavaScript、CSS、API リファレンスを配信します。同じ Worker の Hono が `/api/*` を処理するため、本番で別のフロントエンドサーバーは不要です。デプロイには対象アカウントでの Wrangler の認証が必要です。

画像のデコードと JPEG 再圧縮は CPU を使用します。本番環境では利用するプランの [Workers CPU 上限](https://developers.cloudflare.com/workers/platform/limits/#cpu-time) に対し、想定する画像サイズでの処理時間を確認してください。

AWS Lambda サンプルは `packages/lambda-jimp` と `packages/lambda-sharp` にあります。それぞれのデプロイスクリプトは、対象の `recompress-lab-jimp` または `recompress-lab-sharp` 関数が AWS 側に作成済みであることを前提とします。このデモと API リファレンスの対象は Cloudflare Workers 版です。
