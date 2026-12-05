# 画像検証結果

ローカルの `/api/ela` を実行しました。

配布元ラベルは入力画像の情報です。ELA の平均絶対差分は加工判定を表しません。

| データセット | 元画像 | 配布元ラベル | 処理 | API の結果 | 変換後の画像 |
| --- | --- | --- | --- | --- | --- |
| ai-generated-vs-real | [![元画像](./original/00001.jpg)](./original/00001.jpg)<br>image.jpg | AiArtData | ELA | 平均絶対差分 0.6551<br>[JSON](./results/00001.json) | [![ELA差分](./ela/00001.jpg)](./ela/00001.jpg) |
| c2pa | [![元画像](./original/00002.jpg)](./original/00002.jpg)<br>adobe-20220124-A.jpg | — | ELA | 平均絶対差分 0.4944<br>[JSON](./results/00002.json) | [![ELA差分](./ela/00002.jpg)](./ela/00002.jpg) |
| casia-v1 | [![元画像](./original/00003.jpg)](./original/00003.jpg)<br>Au\_ani\_0001.jpg | 未加工 | ELA | 平均絶対差分 0.6891<br>[JSON](./results/00003.json) | [![ELA差分](./ela/00003.jpg)](./ela/00003.jpg) |
| casia-v2-fake | [![元画像](./original/00004.jpg)](./original/00004.jpg)<br>image.jpg | 加工済み | ELA | 平均絶対差分 1.0323<br>[JSON](./results/00004.json) | [![ELA差分](./ela/00004.jpg)](./ela/00004.jpg) |
| tiny-genimage | [![元画像](./original/00005.jpg)](./original/00005.jpg)<br>image.jpg | real | ELA | 平均絶対差分 0.6399<br>[JSON](./results/00005.json) | [![ELA差分](./ela/00005.jpg)](./ela/00005.jpg) |

全 5 件、成功 5 件、失敗 0 件。
