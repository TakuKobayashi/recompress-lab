# Recompress Lab

画像の Error Level Analysis（ELA）を試せるデモと API です。指定した品質で画像を JPEG に再圧縮し、元のピクセルとの差を増幅して表示します。差が大きい領域ほど明るく見えます。輪郭や質感、過去の再保存、透過も差分に影響するため、編集の有無はほかの証拠とあわせて判断してください。

ルートの `package.json` に依存関係とコマンドをまとめています。Hono API は `src/api/app.ts`、Jimp を使う ELA 実装は `src/api/ela.ts` にあります。AWS Lambda・Node.js・Cloudflare Workers の起動コードは同じ API と画像処理を使います。デモ画面と外部クライアントの入口は `POST /api/ela` です。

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
curl -F "image=@photo.jpg" "http://localhost:8787/api/ela?format=json&includeImage=true" -o ela-result-with-image.json
```

Windows PowerShell では `curl.exe` を使えます。JSON は既定で元画像の情報、使用した設定、増幅前の平均絶対差分を返します。`includeImage=true` を指定したときだけ、`image.jpegBase64` に JPEG の差分画像を含めます。デモ画面は JPEG を表示するため、このオプションを指定します。元画像、差分画像、解析結果はリクエストの処理中だけサーバーのメモリ上にあり、応答には `Cache-Control: no-store` が付きます。

## GitHub Actions で自動デプロイ

`main` に push すると、[Deploy ワークフロー](.github/workflows/deploy.yml) が Cloudflare Workers に画面と API を、AWS Lambda に API をデプロイします。実行結果は GitHub の [Actions](https://github.com/TakuKobayashi/recompress-lab/actions/workflows/deploy.yml) から確認できます。

初回は GitHub リポジトリの **Settings → Secrets and variables → Actions** に以下を登録します。

| 種別 | 名前 | 値 |
| --- | --- | --- |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | `recompress-lab` Worker がある Cloudflare アカウントの ID |
| Secret | `CLOUDFLARE_API_TOKEN` | 対象アカウントに限定した `Edit Cloudflare Workers` テンプレートのトークン |
| Secret | `VITE_ELA_API_ORIGIN` | 本番の Lambda Function URL。API のパスはビルド時に追加されます |
| Secret | `AWS_DEPLOY_ROLE_ARN` | このリポジトリの `main` を GitHub OIDC で信頼し、既存の SAM スタックと成果物バケットを更新できる IAM ロールの ARN |

AWS のジョブは、そのロールを GitHub OIDC で引き受けて、一時的な AWS 認証情報でデプロイします。

[Cloudflare のトークン設定](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/#1-authentication) · [GitHub OIDC を AWS で使う手順](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws)

## Cloudflare Workers にデプロイ

```sh
npm run deploy
```

TanStack Start がビルド時にページをプリレンダリングします。`recompress-lab` Worker の Static Assets が `dist/client` の HTML、JavaScript、CSS、API リファレンスを配信します。同じ Worker の Hono が `/api/*` を処理します。デプロイには対象アカウントでの Wrangler の認証が必要です。

GitHub Actions は `VITE_ELA_API_ORIGIN` をシークレットから本番ビルドに渡します。手動デプロイでは、Git 管理外の `.env.production` に同じ変数を設定してください。Vite はこの公開 URL をブラウザー向け JavaScript に組み込み、画面から ELA リクエストを AWS Lambda に直接送信します。ローカル開発と Cloud Run は同じオリジンの `/api/ela` を使います。

Workers Free では、検証に使った画像で CPU 上限に達しました。大きな画像を扱う構成は下記の Node.js 版を使用します。[Workers の CPU 上限](https://developers.cloudflare.com/workers/platform/limits/#cpu-time)

## 同じ API を AWS Lambda にデプロイ

AWS の認証情報と [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html) を用意し、ルートで実行します。必要に応じて `AWS_PROFILE` でデプロイ先アカウントを選べます。

```sh
npm run deploy:lambda
```

`samconfig.yml` にスタック名とリージョンを、`template.yaml` に Lambda のメモリ・タイムアウト・認証を定義しています。既定では東京リージョンに 1,024 MiB、タイムアウト 60 秒の Lambda と Function URL を作ります。再実行すると同じスタックを更新します。SAM の出力にある `FunctionUrl` に `/api/ela` を付けて呼び出せます。

Function URL は `NONE` 認証で公開しているため、AWS 署名なしで呼び出せます。ベース URL を開くと `/api/health` に移動します。[Function URL の認証](https://docs.aws.amazon.com/lambda/latest/dg/urls-auth.html)

- [本番の Lambda Function URL](https://td2ctdd2yf54cdbharc546ngkm0pfkcn.lambda-url.ap-northeast-1.on.aws/)
- [本番の稼働確認](https://td2ctdd2yf54cdbharc546ngkm0pfkcn.lambda-url.ap-northeast-1.on.aws/api/health)

JPEG または PNG を `image` に指定して ELA API を呼び出せます。

```sh
curl -F "image=@photo.jpg" "https://td2ctdd2yf54cdbharc546ngkm0pfkcn.lambda-url.ap-northeast-1.on.aws/api/ela" -o ela-result.png
```

AWS SAM CLI 自体は無料です。Lambda Event Function の無料枠は月 100 万リクエストと 40 万 GB 秒です。枠はアカウント内の対象利用と共有されます。SAM が使う S3 の成果物保管、CloudWatch Logs、通信にはそれぞれの料金体系が適用されます。[Lambda の料金](https://aws.amazon.com/lambda/pricing/) · [S3 の料金](https://aws.amazon.com/s3/pricing/)

`npm run build:lambda` で Lambda 用のバンドルだけを生成できます。

Lambda 側では `/api/health` の `runtime` が `aws-lambda` になります。通常の Lambda Event Function は同期呼び出しの入出力が各 6 MiB までです。Function URL のバイナリ入力は Base64 としてイベントに入るため、画像ファイル自体が 6 MiB 未満でも上限に達することがあります。メモリの設定を増やしても、入出力の上限は変わりません。[Lambda の上限](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html) · [Function URL のイベント形式](https://docs.aws.amazon.com/lambda/latest/dg/urls-invocation.html)

## 同じ画面と API を Cloud Run で実行

`Dockerfile` は既存の画面をビルドし、同じコンテナから静的ファイルと `/api/ela` を配信します。Hono の Node.js エントリーポイントがホストから渡される `PORT` で待ち受けます。

```sh
docker build -t recompress-lab .
docker run --rm --memory=1g --cpus=1 -p 127.0.0.1:8080:8080 recompress-lab
```

ローカル Docker では [http://127.0.0.1:8080/](http://127.0.0.1:8080/) で画面と API を確認できます。Cloud Run で試す場合は、リクエストベースの課金、1 CPU、1 GiB、同時実行数 1、最小インスタンス数 0 を初期設定にします。HTTP/1 のリクエスト上限は 32 MiB です。無料枠は課金アカウント単位で、超過分のほか、通信やコンテナ保管などにも課金される場合があります。[Cloud Run の上限](https://docs.cloud.google.com/run/quotas) · [Cloud Run の無料枠と料金](https://cloud.google.com/run/pricing)
