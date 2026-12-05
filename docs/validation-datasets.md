# 画像検証データセット

取得したファイルはリポジトリ直下の `.datasets/<ID>/` に保存します。`.datasets/` は Git の対象外です。コマンドはリポジトリのルートで実行します。

## 取得方法

```sh
npm run download:datasets '--' --list
npm run download:datasets '--' casia-v1 tiny-genimage
npm run download:datasets '--' --all --dry-run
npm run download:datasets '--' --all
```

- データセット ID は複数指定できます。`--dry-run` はファイル一覧と配布ファイルの容量を表示します。展開後の容量は別に必要です。
- `--match <接頭辞>` で配布ファイルのパスを絞れます。CASIA の画像とマスク、GenImage++ のアーカイブ、C2PA のバージョンやフォルダーを個別に選べます。ZIP や RAR はアーカイブ単位で取得します。

```sh
npm run download:datasets '--' casia-v1 --match masks.zip
npm run download:datasets '--' genimage-plus-plus --match archives/flux.tar.zst --dry-run
npm run download:datasets '--' c2pa --match legacy/1.4/image/jpeg/
```

Hugging Face の `casia-v2-fake`、`tiny-genimage`、`ai-generated-vs-real` では、`--samples <件数>` で各 split の先頭の行だけを取得できます。`--match` に `config/split` の接頭辞を渡すと、対象の split を絞れます。

```sh
npm run download:datasets '--' tiny-genimage --samples 10 --match default/validation
```

画像・マスクは `.datasets/<ID>/samples/<config>/<split>/<行番号>/` に、ラベルと列の定義は同じ split の `rows.json` に保存します。この方法は Dataset Viewer が返すプレビュー画像を取得します。**JPEG 圧縮履歴の検証には、配布アーカイブや Parquet に含まれる画像のバイト列を使用してください。** [Hugging Face Dataset Viewer の行 API](https://huggingface.co/docs/dataset-viewer/rows)

## 配布元と保存先

下の保存先は `.datasets/` からの相対パスです。

| ID | 配布元 | 保存先と形式 |
| --- | --- | --- |
| `casia-v2` | [Ground Truth の配布元](https://github.com/namtpham/casia2groundtruth) · [改訂版画像 ZIP](https://drive.google.com/file/d/1IDUgcoUeonBxx2rASX-_QwV9fhbtqdY8/view) · [マスク ZIP](https://raw.githubusercontent.com/namtpham/casia2groundtruth/master/CASIA2.0_Groundtruth.zip) | `casia-v2/files/` に ZIP、`casia-v2/images/` と `casia-v2/masks/` に展開。 |
| `casia-v1` | [Ground Truth の配布元](https://github.com/namtpham/casia1groundtruth) · [画像 ZIP](https://drive.google.com/file/d/14f3jU2VsxTYopgSE1Vvv4hMlFvpAKHUY/view) · [マスク ZIP](https://raw.githubusercontent.com/namtpham/casia1groundtruth/master/CASIA%201.0%20groundtruth.zip) | `casia-v1/files/` に ZIP、`casia-v1/images/authentic/` に未加工画像、`casia-v1/images/tampered/` に改訂版の加工画像、`casia-v1/masks/` にマスクを展開。 |
| `casia-v2-fake` | [KhangTruong/Casia-v2.0-Fake](https://huggingface.co/datasets/KhangTruong/Casia-v2.0-Fake/tree/main) | `casia-v2-fake/files/data/` に加工画像とマスクを含む Parquet。 |
| `comofod` | [公式ダウンロードページ](https://www.vcl.fer.hr/comofod/download.html) · [小画像版 RAR](https://www.vcl.fer.hr/comofod/comofod_small.rar) | `comofod/files/` に RAR、`comofod/comofod_small/` に展開。公開ダウンロードは小画像版。大画像版の入手は配布元への問い合わせが必要。 |
| `tiny-genimage` | [TheKernel01/Tiny-GenImage](https://huggingface.co/datasets/TheKernel01/Tiny-GenImage/tree/main) | `tiny-genimage/files/data/` に画像・ラベル・生成モデル情報を含む Parquet。 |
| `genimage-plus-plus` | [Lunahera/genimagepp](https://huggingface.co/datasets/Lunahera/genimagepp/tree/main/archives) | `genimage-plus-plus/files/archives/` に元の `.tar.zst` と分割ファイル。分割セットは `.part00` から番号順に連結した後、`tar` で展開します。全ファイルで約221 GB。 |
| `ai-generated-vs-real` | [Hemg/AI-Generated-vs-Real-Images-Datasets](https://huggingface.co/datasets/Hemg/AI-Generated-vs-Real-Images-Datasets/tree/main) | `ai-generated-vs-real/files/` に配布元のディレクトリ構成で画像と Parquet を保存。 |
| `c2pa` | [C2PA 公式 public-testfiles](https://github.com/c2pa-org/public-testfiles) | `c2pa/files/` に画像、関連するサイドカー、README、ライセンスを保存。画像は配布元のバイト列のまま保存します。 |

CASIA の ZIP と CoMoFoD の RAR の展開には libarchive 版の `tar`（Windows 標準の `tar.exe`、macOS の標準 `tar`、Linux の `bsdtar`）を使います。取得前に各配布元の利用条件を確認できます。

## 取得した画像を API で検証する

```sh
# 保存済みの全データセットを検証
npm run evaluate:datasets

# 指定したデータセットから各10枚を検証
npm run evaluate:datasets '--' casia-v1 tiny-genimage --limit 10

# 稼働中の API で、CASIA v1 の加工画像だけを検証
npm run evaluate:datasets '--' casia-v1 --match images/tampered/ --limit 10 --api-origin http://localhost:8787
```

`--api-origin` を省略すると、CLI 内でアプリの `POST /api/ela` を実行します。指定すると、そのサーバーに画像をアップロードします。`--match` は `.datasets/<ID>/` からの相対パスの接頭辞です。`--limit` はファイル名順でデータセットごとに適用されます。

対象は展開済みの JPEG・PNG です。マスクや C2PA のマニフェスト付属画像は対象外です。Parquet だけを取得したデータセットは、画像を展開するか、対応するデータセットを `--samples` で取得してください。

実行のたびに `docs/validation-runs/<実行ID>/report.md` を生成します。同じフォルダーに元画像、変換後の JPEG、画像ごとの JSON を置くため、まとめて Git に追加すれば GitHub でも表の画像とリンクを開けます。JSON の画像本体は別ファイルに保存します。失敗した画像も一覧に残し、残りの画像を処理した後に終了コード 1 を返します。

`--integrated` を指定すると、C2PA・EXIFとELA・FFT・Copy-Move・ONNX のローカル統合検知を使います。各手法の可視化画像と詳細 JSON も同じ表に出力します。[統合検知の設定とモデル形式](./image-detection.md)
