# ELA・JPEG Ghost 検証画像

直近の JPEG Ghost 検証で評価した JPEG は計 278 枚です。本評価の 127 枚、コピー移動の追加評価 22 枚、スコア調整に使った 128 枚、瑠璃光院の写真 1 枚を掲載しています。

検証に使った JPEG と比較用 JPEG の元 PNG は、この文書と同じ `docs/` 内の `images/` にあります。表のリンクから各画像を開けます。

## 画像の探し方と選定方法

画像加工の有無が配布元で明示されている、画像鑑識の研究用データセットを使いました。

- **COVERAGE** は、同じ元画像から JPEG の圧縮条件だけを管理した比較画像を作るために選びました。未加工の PNG 100 枚をすべて使い、ファイル名の番号が奇数の 50 枚を閾値調整、偶数の 50 枚を本評価に使いました。各 PNG から対照と加工ありの JPEG を 1 枚ずつ作りました。
- **MICC-F220 の未加工 JPEG** は、配布済みの JPEG で誤検出を調べるために選びました。未加工 110 枚をファイル名順に並べ、1、5、9 番目……の 28 枚を閾値調整に、3、7、11 番目……の 27 枚を本評価に使いました。
- **MICC-F220 のコピー移動加工 JPEG** は、画像内の一部をコピーして貼り付けた実例を調べるために使いました。加工済み 110 枚をファイル名順に並べ、3、8、13 番目……の 22 枚を追加評価に使いました。このうち 6 枚は閾値調整に含まれる 3 枚の未加工画像を元にした加工版です。
- **瑠璃光院の写真**は、ご提供いただいたスマートフォン写真の個別確認に使いました。

この検証で確認したのは、局所的な JPEG 再圧縮とコピー移動加工に対する挙動です。生成 AI 画像の判別精度を測るデータは含めていません。

## 入手先と保存場所

- COVERAGE の元画像 100 枚は、[使用した配布 ZIP](https://huggingface.co/datasets/ForgeryVCR-Team/ForgeryVCR/resolve/main/datasets/test/coverage_au.zip?download=true) から取得しました。[データセット公式ページ](https://github.com/wenbihan/coverage)
  - ZIP はローカルの `dist/ela-validation/coverage_au.zip` に保存しました。元 PNG は [images/coverage/authentic](./images/coverage/authentic/) にあります。
- MICC-F220 は、[使用した公式 ZIP](https://www.micc.unifi.it/downloads/MICC-F220.zip) から取得しました。[データセット作者の案内](https://github.com/lambertoballan/sift-forensic#datasets)
  - 確認用の JPEG は [images/micc-f220/authentic](./images/micc-f220/authentic/) と [images/micc-f220/edited](./images/micc-f220/edited/) にあります。
- 瑠璃光院の写真はご提供いただいた [1500x500.jpeg](./images/rurikoin/1500x500.jpeg) です。

COVERAGE の JPEG は元の PNG から検証時にメモリ内で作成したため、今回同じ手順で 200 枚を書き出しました。全 200 枚を再計測し、スコアと検出領域を含む結果が検証時の記録と一致することを確認しました。

## COVERAGE から作った比較画像

対照は画像全体を品質 85、次いで 95 で JPEG 保存したものです。加工ありは、最終保存の前に別の JPEG 品質で保存した 128 × 128 ピクセルの領域を左上座標 (64, 64) に貼っています。どちらも左上から最大 384 × 384 ピクセルを切り出しています。

### 本評価の 50 組

| 元 PNG | 対照 JPEG | 加工あり JPEG | 貼り付け部の JPEG 品質 | 対照スコア | 加工ありスコア |
| --- | --- | --- | ---: | ---: | ---: |
| [2.png](./images/coverage/authentic/2.png) | [2.jpg](./images/jpeg-ghost-images/test/control/2.jpg) | [2.jpg](./images/jpeg-ghost-images/test/edited/2.jpg) | 65 | 0 | 22.35 |
| [4.png](./images/coverage/authentic/4.png) | [4.jpg](./images/jpeg-ghost-images/test/control/4.jpg) | [4.jpg](./images/jpeg-ghost-images/test/edited/4.jpg) | 55 | 0 | 46.17 |
| [6.png](./images/coverage/authentic/6.png) | [6.jpg](./images/jpeg-ghost-images/test/control/6.jpg) | [6.jpg](./images/jpeg-ghost-images/test/edited/6.jpg) | 65 | 0 | 67.01 |
| [8.png](./images/coverage/authentic/8.png) | [8.jpg](./images/jpeg-ghost-images/test/control/8.jpg) | [8.jpg](./images/jpeg-ghost-images/test/edited/8.jpg) | 55 | 0 | 50.49 |
| [10.png](./images/coverage/authentic/10.png) | [10.jpg](./images/jpeg-ghost-images/test/control/10.jpg) | [10.jpg](./images/jpeg-ghost-images/test/edited/10.jpg) | 65 | 8.04 | 8.04 |
| [12.png](./images/coverage/authentic/12.png) | [12.jpg](./images/jpeg-ghost-images/test/control/12.jpg) | [12.jpg](./images/jpeg-ghost-images/test/edited/12.jpg) | 55 | 0 | 63.99 |
| [14.png](./images/coverage/authentic/14.png) | [14.jpg](./images/jpeg-ghost-images/test/control/14.jpg) | [14.jpg](./images/jpeg-ghost-images/test/edited/14.jpg) | 65 | 1.93 | 63.13 |
| [16.png](./images/coverage/authentic/16.png) | [16.jpg](./images/jpeg-ghost-images/test/control/16.jpg) | [16.jpg](./images/jpeg-ghost-images/test/edited/16.jpg) | 55 | 0 | 49.06 |
| [18.png](./images/coverage/authentic/18.png) | [18.jpg](./images/jpeg-ghost-images/test/control/18.jpg) | [18.jpg](./images/jpeg-ghost-images/test/edited/18.jpg) | 65 | 1.79 | 17.86 |
| [20.png](./images/coverage/authentic/20.png) | [20.jpg](./images/jpeg-ghost-images/test/control/20.jpg) | [20.jpg](./images/jpeg-ghost-images/test/edited/20.jpg) | 55 | 0 | 60.35 |
| [22.png](./images/coverage/authentic/22.png) | [22.jpg](./images/jpeg-ghost-images/test/control/22.jpg) | [22.jpg](./images/jpeg-ghost-images/test/edited/22.jpg) | 65 | 0 | 5.57 |
| [24.png](./images/coverage/authentic/24.png) | [24.jpg](./images/jpeg-ghost-images/test/control/24.jpg) | [24.jpg](./images/jpeg-ghost-images/test/edited/24.jpg) | 55 | 0 | 62.88 |
| [26.png](./images/coverage/authentic/26.png) | [26.jpg](./images/jpeg-ghost-images/test/control/26.jpg) | [26.jpg](./images/jpeg-ghost-images/test/edited/26.jpg) | 65 | 0 | 90.02 |
| [28.png](./images/coverage/authentic/28.png) | [28.jpg](./images/jpeg-ghost-images/test/control/28.jpg) | [28.jpg](./images/jpeg-ghost-images/test/edited/28.jpg) | 55 | 1.91 | 57.61 |
| [30.png](./images/coverage/authentic/30.png) | [30.jpg](./images/jpeg-ghost-images/test/control/30.jpg) | [30.jpg](./images/jpeg-ghost-images/test/edited/30.jpg) | 65 | 0 | 13.05 |
| [32.png](./images/coverage/authentic/32.png) | [32.jpg](./images/jpeg-ghost-images/test/control/32.jpg) | [32.jpg](./images/jpeg-ghost-images/test/edited/32.jpg) | 55 | 11.01 | 78.95 |
| [34.png](./images/coverage/authentic/34.png) | [34.jpg](./images/jpeg-ghost-images/test/control/34.jpg) | [34.jpg](./images/jpeg-ghost-images/test/edited/34.jpg) | 65 | 0 | 50.98 |
| [36.png](./images/coverage/authentic/36.png) | [36.jpg](./images/jpeg-ghost-images/test/control/36.jpg) | [36.jpg](./images/jpeg-ghost-images/test/edited/36.jpg) | 55 | 0 | 78.89 |
| [38.png](./images/coverage/authentic/38.png) | [38.jpg](./images/jpeg-ghost-images/test/control/38.jpg) | [38.jpg](./images/jpeg-ghost-images/test/edited/38.jpg) | 65 | 0 | 59.49 |
| [40.png](./images/coverage/authentic/40.png) | [40.jpg](./images/jpeg-ghost-images/test/control/40.jpg) | [40.jpg](./images/jpeg-ghost-images/test/edited/40.jpg) | 55 | 0 | 73.54 |
| [42.png](./images/coverage/authentic/42.png) | [42.jpg](./images/jpeg-ghost-images/test/control/42.jpg) | [42.jpg](./images/jpeg-ghost-images/test/edited/42.jpg) | 65 | 0 | 70.51 |
| [44.png](./images/coverage/authentic/44.png) | [44.jpg](./images/jpeg-ghost-images/test/control/44.jpg) | [44.jpg](./images/jpeg-ghost-images/test/edited/44.jpg) | 55 | 0 | 55.87 |
| [46.png](./images/coverage/authentic/46.png) | [46.jpg](./images/jpeg-ghost-images/test/control/46.jpg) | [46.jpg](./images/jpeg-ghost-images/test/edited/46.jpg) | 65 | 4.7 | 20.7 |
| [48.png](./images/coverage/authentic/48.png) | [48.jpg](./images/jpeg-ghost-images/test/control/48.jpg) | [48.jpg](./images/jpeg-ghost-images/test/edited/48.jpg) | 55 | 0 | 60.8 |
| [50.png](./images/coverage/authentic/50.png) | [50.jpg](./images/jpeg-ghost-images/test/control/50.jpg) | [50.jpg](./images/jpeg-ghost-images/test/edited/50.jpg) | 65 | 0 | 33.29 |
| [52.png](./images/coverage/authentic/52.png) | [52.jpg](./images/jpeg-ghost-images/test/control/52.jpg) | [52.jpg](./images/jpeg-ghost-images/test/edited/52.jpg) | 55 | 0 | 18.33 |
| [54.png](./images/coverage/authentic/54.png) | [54.jpg](./images/jpeg-ghost-images/test/control/54.jpg) | [54.jpg](./images/jpeg-ghost-images/test/edited/54.jpg) | 65 | 0 | 50.89 |
| [56.png](./images/coverage/authentic/56.png) | [56.jpg](./images/jpeg-ghost-images/test/control/56.jpg) | [56.jpg](./images/jpeg-ghost-images/test/edited/56.jpg) | 55 | 0 | 51.68 |
| [58.png](./images/coverage/authentic/58.png) | [58.jpg](./images/jpeg-ghost-images/test/control/58.jpg) | [58.jpg](./images/jpeg-ghost-images/test/edited/58.jpg) | 65 | 0 | 54.88 |
| [60.png](./images/coverage/authentic/60.png) | [60.jpg](./images/jpeg-ghost-images/test/control/60.jpg) | [60.jpg](./images/jpeg-ghost-images/test/edited/60.jpg) | 55 | 0 | 58.63 |
| [62.png](./images/coverage/authentic/62.png) | [62.jpg](./images/jpeg-ghost-images/test/control/62.jpg) | [62.jpg](./images/jpeg-ghost-images/test/edited/62.jpg) | 65 | 0 | 65.92 |
| [64.png](./images/coverage/authentic/64.png) | [64.jpg](./images/jpeg-ghost-images/test/control/64.jpg) | [64.jpg](./images/jpeg-ghost-images/test/edited/64.jpg) | 55 | 0 | 24.9 |
| [66.png](./images/coverage/authentic/66.png) | [66.jpg](./images/jpeg-ghost-images/test/control/66.jpg) | [66.jpg](./images/jpeg-ghost-images/test/edited/66.jpg) | 65 | 0 | 6.25 |
| [68.png](./images/coverage/authentic/68.png) | [68.jpg](./images/jpeg-ghost-images/test/control/68.jpg) | [68.jpg](./images/jpeg-ghost-images/test/edited/68.jpg) | 55 | 0 | 61.9 |
| [70.png](./images/coverage/authentic/70.png) | [70.jpg](./images/jpeg-ghost-images/test/control/70.jpg) | [70.jpg](./images/jpeg-ghost-images/test/edited/70.jpg) | 65 | 0 | 56.3 |
| [72.png](./images/coverage/authentic/72.png) | [72.jpg](./images/jpeg-ghost-images/test/control/72.jpg) | [72.jpg](./images/jpeg-ghost-images/test/edited/72.jpg) | 55 | 0 | 45.23 |
| [74.png](./images/coverage/authentic/74.png) | [74.jpg](./images/jpeg-ghost-images/test/control/74.jpg) | [74.jpg](./images/jpeg-ghost-images/test/edited/74.jpg) | 65 | 0 | 54.86 |
| [76.png](./images/coverage/authentic/76.png) | [76.jpg](./images/jpeg-ghost-images/test/control/76.jpg) | [76.jpg](./images/jpeg-ghost-images/test/edited/76.jpg) | 55 | 0 | 43.4 |
| [78.png](./images/coverage/authentic/78.png) | [78.jpg](./images/jpeg-ghost-images/test/control/78.jpg) | [78.jpg](./images/jpeg-ghost-images/test/edited/78.jpg) | 65 | 0 | 72.99 |
| [80.png](./images/coverage/authentic/80.png) | [80.jpg](./images/jpeg-ghost-images/test/control/80.jpg) | [80.jpg](./images/jpeg-ghost-images/test/edited/80.jpg) | 55 | 0 | 12.5 |
| [82.png](./images/coverage/authentic/82.png) | [82.jpg](./images/jpeg-ghost-images/test/control/82.jpg) | [82.jpg](./images/jpeg-ghost-images/test/edited/82.jpg) | 65 | 0 | 54.07 |
| [84.png](./images/coverage/authentic/84.png) | [84.jpg](./images/jpeg-ghost-images/test/control/84.jpg) | [84.jpg](./images/jpeg-ghost-images/test/edited/84.jpg) | 55 | 0 | 64.21 |
| [86.png](./images/coverage/authentic/86.png) | [86.jpg](./images/jpeg-ghost-images/test/control/86.jpg) | [86.jpg](./images/jpeg-ghost-images/test/edited/86.jpg) | 65 | 0 | 30.34 |
| [88.png](./images/coverage/authentic/88.png) | [88.jpg](./images/jpeg-ghost-images/test/control/88.jpg) | [88.jpg](./images/jpeg-ghost-images/test/edited/88.jpg) | 55 | 0 | 55.42 |
| [90.png](./images/coverage/authentic/90.png) | [90.jpg](./images/jpeg-ghost-images/test/control/90.jpg) | [90.jpg](./images/jpeg-ghost-images/test/edited/90.jpg) | 65 | 0 | 79.51 |
| [92.png](./images/coverage/authentic/92.png) | [92.jpg](./images/jpeg-ghost-images/test/control/92.jpg) | [92.jpg](./images/jpeg-ghost-images/test/edited/92.jpg) | 55 | 0 | 43.73 |
| [94.png](./images/coverage/authentic/94.png) | [94.jpg](./images/jpeg-ghost-images/test/control/94.jpg) | [94.jpg](./images/jpeg-ghost-images/test/edited/94.jpg) | 65 | 0 | 80.41 |
| [96.png](./images/coverage/authentic/96.png) | [96.jpg](./images/jpeg-ghost-images/test/control/96.jpg) | [96.jpg](./images/jpeg-ghost-images/test/edited/96.jpg) | 55 | 0 | 57.59 |
| [98.png](./images/coverage/authentic/98.png) | [98.jpg](./images/jpeg-ghost-images/test/control/98.jpg) | [98.jpg](./images/jpeg-ghost-images/test/edited/98.jpg) | 65 | 0 | 80.03 |
| [100.png](./images/coverage/authentic/100.png) | [100.jpg](./images/jpeg-ghost-images/test/control/100.jpg) | [100.jpg](./images/jpeg-ghost-images/test/edited/100.jpg) | 55 | 0 | 86.49 |

### スコア調整の 50 組

| 元 PNG | 対照 JPEG | 加工あり JPEG | 貼り付け部の JPEG 品質 | 対照スコア | 加工ありスコア |
| --- | --- | --- | ---: | ---: | ---: |
| [1.png](./images/coverage/authentic/1.png) | [1.jpg](./images/jpeg-ghost-images/development/control/1.jpg) | [1.jpg](./images/jpeg-ghost-images/development/edited/1.jpg) | 55 | 0.83 | 61.64 |
| [3.png](./images/coverage/authentic/3.png) | [3.jpg](./images/jpeg-ghost-images/development/control/3.jpg) | [3.jpg](./images/jpeg-ghost-images/development/edited/3.jpg) | 55 | 0 | 31.8 |
| [5.png](./images/coverage/authentic/5.png) | [5.jpg](./images/jpeg-ghost-images/development/control/5.jpg) | [5.jpg](./images/jpeg-ghost-images/development/edited/5.jpg) | 55 | 0 | 50.08 |
| [7.png](./images/coverage/authentic/7.png) | [7.jpg](./images/jpeg-ghost-images/development/control/7.jpg) | [7.jpg](./images/jpeg-ghost-images/development/edited/7.jpg) | 55 | 0 | 44.49 |
| [9.png](./images/coverage/authentic/9.png) | [9.jpg](./images/jpeg-ghost-images/development/control/9.jpg) | [9.jpg](./images/jpeg-ghost-images/development/edited/9.jpg) | 55 | 0 | 61.57 |
| [11.png](./images/coverage/authentic/11.png) | [11.jpg](./images/jpeg-ghost-images/development/control/11.jpg) | [11.jpg](./images/jpeg-ghost-images/development/edited/11.jpg) | 55 | 0 | 60.17 |
| [13.png](./images/coverage/authentic/13.png) | [13.jpg](./images/jpeg-ghost-images/development/control/13.jpg) | [13.jpg](./images/jpeg-ghost-images/development/edited/13.jpg) | 55 | 0 | 60.82 |
| [15.png](./images/coverage/authentic/15.png) | [15.jpg](./images/jpeg-ghost-images/development/control/15.jpg) | [15.jpg](./images/jpeg-ghost-images/development/edited/15.jpg) | 55 | 0 | 74.65 |
| [17.png](./images/coverage/authentic/17.png) | [17.jpg](./images/jpeg-ghost-images/development/control/17.jpg) | [17.jpg](./images/jpeg-ghost-images/development/edited/17.jpg) | 55 | 0 | 68.34 |
| [19.png](./images/coverage/authentic/19.png) | [19.jpg](./images/jpeg-ghost-images/development/control/19.jpg) | [19.jpg](./images/jpeg-ghost-images/development/edited/19.jpg) | 55 | 0 | 46.26 |
| [21.png](./images/coverage/authentic/21.png) | [21.jpg](./images/jpeg-ghost-images/development/control/21.jpg) | [21.jpg](./images/jpeg-ghost-images/development/edited/21.jpg) | 55 | 0 | 52.22 |
| [23.png](./images/coverage/authentic/23.png) | [23.jpg](./images/jpeg-ghost-images/development/control/23.jpg) | [23.jpg](./images/jpeg-ghost-images/development/edited/23.jpg) | 55 | 0 | 51.58 |
| [25.png](./images/coverage/authentic/25.png) | [25.jpg](./images/jpeg-ghost-images/development/control/25.jpg) | [25.jpg](./images/jpeg-ghost-images/development/edited/25.jpg) | 55 | 0 | 23.99 |
| [27.png](./images/coverage/authentic/27.png) | [27.jpg](./images/jpeg-ghost-images/development/control/27.jpg) | [27.jpg](./images/jpeg-ghost-images/development/edited/27.jpg) | 55 | 0 | 48.67 |
| [29.png](./images/coverage/authentic/29.png) | [29.jpg](./images/jpeg-ghost-images/development/control/29.jpg) | [29.jpg](./images/jpeg-ghost-images/development/edited/29.jpg) | 55 | 0 | 73.9 |
| [31.png](./images/coverage/authentic/31.png) | [31.jpg](./images/jpeg-ghost-images/development/control/31.jpg) | [31.jpg](./images/jpeg-ghost-images/development/edited/31.jpg) | 55 | 0 | 39.46 |
| [33.png](./images/coverage/authentic/33.png) | [33.jpg](./images/jpeg-ghost-images/development/control/33.jpg) | [33.jpg](./images/jpeg-ghost-images/development/edited/33.jpg) | 55 | 0 | 52.7 |
| [35.png](./images/coverage/authentic/35.png) | [35.jpg](./images/jpeg-ghost-images/development/control/35.jpg) | [35.jpg](./images/jpeg-ghost-images/development/edited/35.jpg) | 55 | 0 | 32.39 |
| [37.png](./images/coverage/authentic/37.png) | [37.jpg](./images/jpeg-ghost-images/development/control/37.jpg) | [37.jpg](./images/jpeg-ghost-images/development/edited/37.jpg) | 55 | 0 | 81.14 |
| [39.png](./images/coverage/authentic/39.png) | [39.jpg](./images/jpeg-ghost-images/development/control/39.jpg) | [39.jpg](./images/jpeg-ghost-images/development/edited/39.jpg) | 55 | 0 | 48.26 |
| [41.png](./images/coverage/authentic/41.png) | [41.jpg](./images/jpeg-ghost-images/development/control/41.jpg) | [41.jpg](./images/jpeg-ghost-images/development/edited/41.jpg) | 55 | 0 | 30.22 |
| [43.png](./images/coverage/authentic/43.png) | [43.jpg](./images/jpeg-ghost-images/development/control/43.jpg) | [43.jpg](./images/jpeg-ghost-images/development/edited/43.jpg) | 55 | 0 | 67.99 |
| [45.png](./images/coverage/authentic/45.png) | [45.jpg](./images/jpeg-ghost-images/development/control/45.jpg) | [45.jpg](./images/jpeg-ghost-images/development/edited/45.jpg) | 55 | 0 | 43.64 |
| [47.png](./images/coverage/authentic/47.png) | [47.jpg](./images/jpeg-ghost-images/development/control/47.jpg) | [47.jpg](./images/jpeg-ghost-images/development/edited/47.jpg) | 55 | 0 | 19.73 |
| [49.png](./images/coverage/authentic/49.png) | [49.jpg](./images/jpeg-ghost-images/development/control/49.jpg) | [49.jpg](./images/jpeg-ghost-images/development/edited/49.jpg) | 55 | 27.58 | 60.76 |
| [51.png](./images/coverage/authentic/51.png) | [51.jpg](./images/jpeg-ghost-images/development/control/51.jpg) | [51.jpg](./images/jpeg-ghost-images/development/edited/51.jpg) | 55 | 0 | 71.77 |
| [53.png](./images/coverage/authentic/53.png) | [53.jpg](./images/jpeg-ghost-images/development/control/53.jpg) | [53.jpg](./images/jpeg-ghost-images/development/edited/53.jpg) | 55 | 8.48 | 52.27 |
| [55.png](./images/coverage/authentic/55.png) | [55.jpg](./images/jpeg-ghost-images/development/control/55.jpg) | [55.jpg](./images/jpeg-ghost-images/development/edited/55.jpg) | 55 | 0 | 74.75 |
| [57.png](./images/coverage/authentic/57.png) | [57.jpg](./images/jpeg-ghost-images/development/control/57.jpg) | [57.jpg](./images/jpeg-ghost-images/development/edited/57.jpg) | 55 | 9.09 | 40.35 |
| [59.png](./images/coverage/authentic/59.png) | [59.jpg](./images/jpeg-ghost-images/development/control/59.jpg) | [59.jpg](./images/jpeg-ghost-images/development/edited/59.jpg) | 55 | 0 | 96.64 |
| [61.png](./images/coverage/authentic/61.png) | [61.jpg](./images/jpeg-ghost-images/development/control/61.jpg) | [61.jpg](./images/jpeg-ghost-images/development/edited/61.jpg) | 55 | 3.29 | 24.14 |
| [63.png](./images/coverage/authentic/63.png) | [63.jpg](./images/jpeg-ghost-images/development/control/63.jpg) | [63.jpg](./images/jpeg-ghost-images/development/edited/63.jpg) | 55 | 0 | 64.11 |
| [65.png](./images/coverage/authentic/65.png) | [65.jpg](./images/jpeg-ghost-images/development/control/65.jpg) | [65.jpg](./images/jpeg-ghost-images/development/edited/65.jpg) | 55 | 0 | 52.99 |
| [67.png](./images/coverage/authentic/67.png) | [67.jpg](./images/jpeg-ghost-images/development/control/67.jpg) | [67.jpg](./images/jpeg-ghost-images/development/edited/67.jpg) | 55 | 7.72 | 62.38 |
| [69.png](./images/coverage/authentic/69.png) | [69.jpg](./images/jpeg-ghost-images/development/control/69.jpg) | [69.jpg](./images/jpeg-ghost-images/development/edited/69.jpg) | 55 | 0 | 62 |
| [71.png](./images/coverage/authentic/71.png) | [71.jpg](./images/jpeg-ghost-images/development/control/71.jpg) | [71.jpg](./images/jpeg-ghost-images/development/edited/71.jpg) | 55 | 0 | 66.84 |
| [73.png](./images/coverage/authentic/73.png) | [73.jpg](./images/jpeg-ghost-images/development/control/73.jpg) | [73.jpg](./images/jpeg-ghost-images/development/edited/73.jpg) | 55 | 31.66 | 29 |
| [75.png](./images/coverage/authentic/75.png) | [75.jpg](./images/jpeg-ghost-images/development/control/75.jpg) | [75.jpg](./images/jpeg-ghost-images/development/edited/75.jpg) | 55 | 0 | 23.13 |
| [77.png](./images/coverage/authentic/77.png) | [77.jpg](./images/jpeg-ghost-images/development/control/77.jpg) | [77.jpg](./images/jpeg-ghost-images/development/edited/77.jpg) | 55 | 0 | 77 |
| [79.png](./images/coverage/authentic/79.png) | [79.jpg](./images/jpeg-ghost-images/development/control/79.jpg) | [79.jpg](./images/jpeg-ghost-images/development/edited/79.jpg) | 55 | 0 | 70.49 |
| [81.png](./images/coverage/authentic/81.png) | [81.jpg](./images/jpeg-ghost-images/development/control/81.jpg) | [81.jpg](./images/jpeg-ghost-images/development/edited/81.jpg) | 55 | 0 | 39.39 |
| [83.png](./images/coverage/authentic/83.png) | [83.jpg](./images/jpeg-ghost-images/development/control/83.jpg) | [83.jpg](./images/jpeg-ghost-images/development/edited/83.jpg) | 55 | 0 | 49.15 |
| [85.png](./images/coverage/authentic/85.png) | [85.jpg](./images/jpeg-ghost-images/development/control/85.jpg) | [85.jpg](./images/jpeg-ghost-images/development/edited/85.jpg) | 55 | 0 | 42.99 |
| [87.png](./images/coverage/authentic/87.png) | [87.jpg](./images/jpeg-ghost-images/development/control/87.jpg) | [87.jpg](./images/jpeg-ghost-images/development/edited/87.jpg) | 55 | 3.66 | 34.3 |
| [89.png](./images/coverage/authentic/89.png) | [89.jpg](./images/jpeg-ghost-images/development/control/89.jpg) | [89.jpg](./images/jpeg-ghost-images/development/edited/89.jpg) | 55 | 0 | 84.96 |
| [91.png](./images/coverage/authentic/91.png) | [91.jpg](./images/jpeg-ghost-images/development/control/91.jpg) | [91.jpg](./images/jpeg-ghost-images/development/edited/91.jpg) | 55 | 0 | 60.12 |
| [93.png](./images/coverage/authentic/93.png) | [93.jpg](./images/jpeg-ghost-images/development/control/93.jpg) | [93.jpg](./images/jpeg-ghost-images/development/edited/93.jpg) | 55 | 0 | 55.53 |
| [95.png](./images/coverage/authentic/95.png) | [95.jpg](./images/jpeg-ghost-images/development/control/95.jpg) | [95.jpg](./images/jpeg-ghost-images/development/edited/95.jpg) | 55 | 9.5 | 37.22 |
| [97.png](./images/coverage/authentic/97.png) | [97.jpg](./images/jpeg-ghost-images/development/control/97.jpg) | [97.jpg](./images/jpeg-ghost-images/development/edited/97.jpg) | 55 | 0 | 44.46 |
| [99.png](./images/coverage/authentic/99.png) | [99.jpg](./images/jpeg-ghost-images/development/control/99.jpg) | [99.jpg](./images/jpeg-ghost-images/development/edited/99.jpg) | 55 | 0 | 56.92 |

## MICC-F220 の JPEG

### 本評価・未加工 JPEG（27 枚）

ローカルの検証結果は `dist/ela-validation/jpeg-ghost-test.json` です。

| ファイル | スコア |
| --- | ---: |
| [CRW_4814_scale.jpg](./images/micc-f220/authentic/CRW_4814_scale.jpg) | 0 |
| [CRW_4820_scale.jpg](./images/micc-f220/authentic/CRW_4820_scale.jpg) | 7.51 |
| [CRW_4825_scale.jpg](./images/micc-f220/authentic/CRW_4825_scale.jpg) | 0.29 |
| [CRW_4831_scale.jpg](./images/micc-f220/authentic/CRW_4831_scale.jpg) | 5.19 |
| [CRW_4836_scale.jpg](./images/micc-f220/authentic/CRW_4836_scale.jpg) | 0.36 |
| [CRW_4841_scale.jpg](./images/micc-f220/authentic/CRW_4841_scale.jpg) | 0 |
| [CRW_4853_scale.jpg](./images/micc-f220/authentic/CRW_4853_scale.jpg) | 2.95 |
| [DSC_0535_scale.jpg](./images/micc-f220/authentic/DSC_0535_scale.jpg) | 1.33 |
| [DSC_1539_scale.jpg](./images/micc-f220/authentic/DSC_1539_scale.jpg) | 1.02 |
| [DSC_1549_scale.jpg](./images/micc-f220/authentic/DSC_1549_scale.jpg) | 31.77 |
| [DSC_1561_scale.jpg](./images/micc-f220/authentic/DSC_1561_scale.jpg) | 0 |
| [DSC_1571_scale.jpg](./images/micc-f220/authentic/DSC_1571_scale.jpg) | 2.8 |
| [DSC_1576_scale.jpg](./images/micc-f220/authentic/DSC_1576_scale.jpg) | 1.73 |
| [DSCF12_scale.jpg](./images/micc-f220/authentic/DSCF12_scale.jpg) | 4.68 |
| [DSCF16_scale.jpg](./images/micc-f220/authentic/DSCF16_scale.jpg) | 4.74 |
| [DSCF2059_scale.jpg](./images/micc-f220/authentic/DSCF2059_scale.jpg) | 1.5 |
| [DSCF5_scale.jpg](./images/micc-f220/authentic/DSCF5_scale.jpg) | 1.04 |
| [DSCF9_scale.jpg](./images/micc-f220/authentic/DSCF9_scale.jpg) | 4.2 |
| [DSCN2323_scale.jpg](./images/micc-f220/authentic/DSCN2323_scale.jpg) | 18.03 |
| [DSCN2327_scale.jpg](./images/micc-f220/authentic/DSCN2327_scale.jpg) | 18.24 |
| [DSCN43_scale.jpg](./images/micc-f220/authentic/DSCN43_scale.jpg) | 8.02 |
| [DSCN47_scale.jpg](./images/micc-f220/authentic/DSCN47_scale.jpg) | 6.19 |
| [IMG_32_scale.jpg](./images/micc-f220/authentic/IMG_32_scale.jpg) | 4.01 |
| [nikon_7_scale.jpg](./images/micc-f220/authentic/nikon_7_scale.jpg) | 3.2 |
| [P1000318_scale.jpg](./images/micc-f220/authentic/P1000318_scale.jpg) | 4.58 |
| [sony_65_scale.jpg](./images/micc-f220/authentic/sony_65_scale.jpg) | 0.04 |
| [sony_69_scale.jpg](./images/micc-f220/authentic/sony_69_scale.jpg) | 16.1 |

### 追加評価・コピー移動加工 JPEG（22 枚）

ローカルの検証結果は `dist/ela-validation/jpeg-ghost-copy-move.json` です。

| ファイル | スコア |
| --- | ---: |
| [CRW_4853tamp132.jpg](./images/micc-f220/edited/CRW_4853tamp132.jpg) | 2.95 |
| [CRW_4853tamp25.jpg](./images/micc-f220/edited/CRW_4853tamp25.jpg) | 3.06 |
| [CRW_4901_JFRtamp132.jpg](./images/micc-f220/edited/CRW_4901_JFRtamp132.jpg) | 14.18 |
| [CRW_4901_JFRtamp25.jpg](./images/micc-f220/edited/CRW_4901_JFRtamp25.jpg) | 14.18 |
| [DSC_0535tamp132.jpg](./images/micc-f220/edited/DSC_0535tamp132.jpg) | 1.06 |
| [DSC_0535tamp25.jpg](./images/micc-f220/edited/DSC_0535tamp25.jpg) | 1.22 |
| [DSC_0812tamp132.jpg](./images/micc-f220/edited/DSC_0812tamp132.jpg) | 27.65 |
| [DSC_0812tamp25.jpg](./images/micc-f220/edited/DSC_0812tamp25.jpg) | 22.56 |
| [DSC_1535tamp132.jpg](./images/micc-f220/edited/DSC_1535tamp132.jpg) | 6.36 |
| [DSC_1535tamp25.jpg](./images/micc-f220/edited/DSC_1535tamp25.jpg) | 6.36 |
| [DSC_1540tamp132.jpg](./images/micc-f220/edited/DSC_1540tamp132.jpg) | 3.96 |
| [DSC_1540tamp25.jpg](./images/micc-f220/edited/DSC_1540tamp25.jpg) | 5.15 |
| [DSC_1568tamp132.jpg](./images/micc-f220/edited/DSC_1568tamp132.jpg) | 26.68 |
| [DSC_1568tamp25.jpg](./images/micc-f220/edited/DSC_1568tamp25.jpg) | 26.68 |
| [DSCF8tamp132.jpg](./images/micc-f220/edited/DSCF8tamp132.jpg) | 2.5 |
| [DSCF8tamp25.jpg](./images/micc-f220/edited/DSCF8tamp25.jpg) | 3.18 |
| [DSCN41tamp132.jpg](./images/micc-f220/edited/DSCN41tamp132.jpg) | 10.99 |
| [DSCN41tamp25.jpg](./images/micc-f220/edited/DSCN41tamp25.jpg) | 10.99 |
| [DSCN45tamp132.jpg](./images/micc-f220/edited/DSCN45tamp132.jpg) | 4.02 |
| [DSCN45tamp25.jpg](./images/micc-f220/edited/DSCN45tamp25.jpg) | 1.23 |
| [sony_61tamp132.jpg](./images/micc-f220/edited/sony_61tamp132.jpg) | 5.34 |
| [sony_61tamp25.jpg](./images/micc-f220/edited/sony_61tamp25.jpg) | 4.91 |

### 調整・未加工 JPEG（28 枚）

ローカルの検証結果は `dist/ela-validation/jpeg-ghost-natural.json` です。

| ファイル | スコア |
| --- | ---: |
| [CRW_4809_scale.jpg](./images/micc-f220/authentic/CRW_4809_scale.jpg) | 1.49 |
| [CRW_4817_scale.jpg](./images/micc-f220/authentic/CRW_4817_scale.jpg) | 1.32 |
| [CRW_4822_scale.jpg](./images/micc-f220/authentic/CRW_4822_scale.jpg) | 0.56 |
| [CRW_4829_scale.jpg](./images/micc-f220/authentic/CRW_4829_scale.jpg) | 23.55 |
| [CRW_4834_scale.jpg](./images/micc-f220/authentic/CRW_4834_scale.jpg) | 1.64 |
| [CRW_4839_scale.jpg](./images/micc-f220/authentic/CRW_4839_scale.jpg) | 0.58 |
| [CRW_4848_scale.jpg](./images/micc-f220/authentic/CRW_4848_scale.jpg) | 5.73 |
| [DSC_1535_scale.jpg](./images/micc-f220/authentic/DSC_1535_scale.jpg) | 6.36 |
| [DSC_1542_scale.jpg](./images/micc-f220/authentic/DSC_1542_scale.jpg) | 1.14 |
| [DSC_1554_scale.jpg](./images/micc-f220/authentic/DSC_1554_scale.jpg) | 25.64 |
| [DSC_1568_scale.jpg](./images/micc-f220/authentic/DSC_1568_scale.jpg) | 30.47 |
| [DSC_1573_scale.jpg](./images/micc-f220/authentic/DSC_1573_scale.jpg) | 0.27 |
| [DSC_1581_scale.jpg](./images/micc-f220/authentic/DSC_1581_scale.jpg) | 3.33 |
| [DSCF10_scale.jpg](./images/micc-f220/authentic/DSCF10_scale.jpg) | 14.78 |
| [DSCF14_scale.jpg](./images/micc-f220/authentic/DSCF14_scale.jpg) | 16.91 |
| [DSCF18_scale.jpg](./images/micc-f220/authentic/DSCF18_scale.jpg) | 4.78 |
| [DSCF3_scale.jpg](./images/micc-f220/authentic/DSCF3_scale.jpg) | 2.68 |
| [DSCF7_scale.jpg](./images/micc-f220/authentic/DSCF7_scale.jpg) | 6.51 |
| [DSCN2321_scale.jpg](./images/micc-f220/authentic/DSCN2321_scale.jpg) | 0.76 |
| [DSCN2325_scale.jpg](./images/micc-f220/authentic/DSCN2325_scale.jpg) | 11.21 |
| [DSCN2329_scale.jpg](./images/micc-f220/authentic/DSCN2329_scale.jpg) | 5.61 |
| [DSCN45_scale.jpg](./images/micc-f220/authentic/DSCN45_scale.jpg) | 1.67 |
| [DSCN49_scale.jpg](./images/micc-f220/authentic/DSCN49_scale.jpg) | 1.07 |
| [P1000231_scale.jpg](./images/micc-f220/authentic/P1000231_scale.jpg) | 4.65 |
| [P1000528_scale.jpg](./images/micc-f220/authentic/P1000528_scale.jpg) | 24.26 |
| [sony_63_scale.jpg](./images/micc-f220/authentic/sony_63_scale.jpg) | 4.49 |
| [sony_67_scale.jpg](./images/micc-f220/authentic/sony_67_scale.jpg) | 9.77 |
| [sony_71_scale.jpg](./images/micc-f220/authentic/sony_71_scale.jpg) | 13.4 |
