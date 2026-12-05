# 画像の加工・生成AI検知

Node.js から `src/detection/index.ts` の `analyzeImage(buffer, options)` を呼び出します。C2PA と EXIF は元バイト列を読みます。ピクセル解析は Jimp で一度デコードし、長辺を最大1024ピクセルに縮小した画像を共有します。デコード前の画素数上限は既定で800万画素です。`maxDecodedPixels` で実行環境に合わせて調整でき、超過時も C2PA・EXIF の結果を返します。

```ts
import { readFile } from 'node:fs/promises';
import { analyzeImage } from './src/detection';

const result = await analyzeImage(await readFile('photo.jpg'), {
  fastExit: true,
  weights: { editing: { ela: 0.25, copyMove: 0.75 } },
  thresholds: { editing: { medium: 0.4, high: 0.7 } },
});
```

`editing` と `aiGeneration` にそれぞれスコア、段階、確定フラグ、使った重みを記録します。既定の段階は 0.4 以上が `medium`、0.7 以上が `high` です。これは暫定の判定境界です。スコアは対象データセットで校正された確率を表しません。重みはオプションまたは環境変数 `IMAGE_DETECTION_WEIGHTS` の JSON（例 `{"editing":{"ela":0.25,"copyMove":0.75}}`）で変更できます。

| 手法 | 測定内容と画像出力 |
| --- | --- |
| C2PA | 埋め込み署名、ハッシュ不一致、署名元の信頼状態、編集履歴、AI 由来の記録。画像出力なし。 |
| EXIF・ELA | EXIF の有無と編集ソフト名、および8×8画素ブロックの差分上位と画像全体の差分の比率。差分 JPEG を出力できます。 |
| FFT | 256×256 の周波数スペクトルに現れる高周波ピークと減衰の偏り。スペクトル PNG を出力できます。 |
| Copy-Move | ORB の一致点を位置・変形・小領域の画素相関で照合。対応点を描いた PNG を出力できます。 |
| ONNX | ローカルモデルのクラス確率。前処理後のモデル入力 PNG を出力できます。 |

公開証明書チェーンを追加で信頼する場合は、ローカルの PEM を `trustAnchors` に指定します。リモートマニフェストの取得とオンライン失効照会は無効です。署名が有効でも署名元が信頼されていない場合は、AI 生成の確定には使いません。`fastExit: true` では、C2PA が元バイト列との不一致または信頼済みの AI 生成来歴を確認したときに、ピクセル解析を省略します。[C2PA 検証仕様](https://spec.c2pa.org/specifications/specifications/2.2/specs/C2PA_Specification.html)

## ローカル ONNX モデル

`IMAGE_ONNX_MODEL_PATH` にモデルのファイルパスを指定します。既定の配置は `models/ai-detector.onnx` です。モデルがない場合は ONNX をスキップし、FFT の信号は表示します。生成AIの段階判定は ONNX または信頼済み C2PA から得られた場合に返します。

既定のモデル入力はバッチ1の RGB Float32 NCHW `[1,3,224,224]` で、ImageNet の平均と標準偏差を使います。出力はロジットで、クラス1を生成AIとして扱います。実際のモデルに合わせて `options.onnx` の `inputSize`、`outputName`、`outputType`、`aiClass`、`editingClass` を設定します。加工専用モデルでは `aiClass: null` と `editingClass` を指定します。WASM は1スレッドで動作し、プロセス内で1つのセッションを再利用します。[ONNX Runtime Web](https://onnxruntime.ai/docs/get-started/with-javascript/web.html)

## 実行例

```sh
npm run analyze:image '--' photo.jpg --fast-exit --output-dir dist/detection-example
npm run analyze:image '--' photo.jpg --trust-anchors anchors.pem
npm run evaluate:datasets '--' casia-v1 tiny-genimage --integrated --limit 5
```

`analyze:image` は JSON を標準出力に返し、`--output-dir` を指定すると可視化画像も保存します。`evaluate:datasets --integrated` は、元画像・各手法の結果 JSON・変換後の画像を `docs/validation-runs/` の Markdown 表にまとめます。どちらもローカルで実行します。

## 動作確認と加工検知の検証結果

既存の [検証画像](./ela-validation-images.md) 149枚に対して、モデルを置かずに既定設定で統合検知を実行しました。加工レベル `medium` または `high` の件数です。

| 画像 | 加工フラグ |
| --- | ---: |
| JPEG 品質の異なる部分を貼り付けた画像 | 39 / 50 |
| 貼り付けを行っていない対照画像 | 1 / 50 |
| MICC-F220 の未加工 JPEG | 0 / 27 |
| MICC-F220 のコピー移動加工 JPEG | 1 / 22 |

コピー移動加工の検出率はこの設定では低いままです。C2PA の早期終了は公式のハッシュ不一致例とローカルで信頼したテスト署名で検証しました。ONNX の動作確認には小型のテストモデルを使用しており、生成AI画像に対する分類精度は測定していません。
