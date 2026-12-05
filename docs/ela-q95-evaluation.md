# ELA の再圧縮品質と加工判定の比較

[前回の検証画像一覧](./ela-validation-images.md)にある278枚と、瑠璃光院の撮影元 JPEG 1 枚を測定しました。本評価は貼り付け加工50枚、未加工の対照50枚、MICC-F220の未加工JPEG 27枚です。コピー移動加工22枚と瑠璃光院の写真2枚は別に集計しました。

## スコアと判定

元画像と再圧縮した JPEG の各画素について、R・G・B の絶対差の平均を求めます。調整用の128枚で平均値、99パーセンタイル（P99）、局所的な差分分布から得た指標を比較し、品質95で画像を最もよく順位付けできた −P99 をスコアに採用しました。今回の調整データでは P99 が小さいほど加工例の順位が上がりました。スコアは加工確率を表しません。

品質ごとに調整用の画像だけで判定境界を決めました。「ある」以上の境界は加工検出率と未加工の正答率の平均が最大になる点です。「高い」の境界は、調整用の未加工画像で誤検出率5%以下になるように決めました。

| 品質 | 「ある」以上の P99 | 「高い」の P99 |
| ---: | ---: | ---: |
| 75 | ≤ 7 | < 5/3 |
| 95 | ≤ 5/3 | < 1 |

## 判定結果

| 評価対象 | 品質75 | 品質95 |
| --- | ---: | ---: |
| 貼り付け加工を「ある」以上と判定 | 48/50 | 31/50 |
| 未加工を「ある」以上と誤判定 | 75/77 | 28/77 |
| 本評価のバランス正解率 | 49.3% | 62.8% |
| 同じ作成条件の加工・対照だけでの順位付け（AUC） | 0.5288 | 0.5314 |
| コピー移動加工を「ある」以上と判定 | 22/22 | 0/22 |

品質95で誤検出は減りましたが、対照画像の誤検出が28/50、貼り付け加工の見逃しが19/50残りました。品質95で「高い」に分類された本評価画像は0枚でした。瑠璃光院の2枚は品質95でともに「低い」でした。

## 画像ごとの結果

### 本評価・再圧縮領域の貼り付け

| 画像 | 正解 | 品質75スコア | 品質75判定 | 品質95スコア | 品質95判定 |
| --- | --- | ---: | --- | ---: | --- |
| [10.jpg](./images/jpeg-ghost-images/test/control/10.jpg) | 未加工 | -4.0000 | ある | -1.6667 | ある |
| [100.jpg](./images/jpeg-ghost-images/test/control/100.jpg) | 未加工 | -5.6667 | ある | -1.3333 | ある |
| [12.jpg](./images/jpeg-ghost-images/test/control/12.jpg) | 未加工 | -4.6667 | ある | -1.0000 | ある |
| [14.jpg](./images/jpeg-ghost-images/test/control/14.jpg) | 未加工 | -3.0000 | ある | -1.0000 | ある |
| [16.jpg](./images/jpeg-ghost-images/test/control/16.jpg) | 未加工 | -3.3333 | ある | -2.0000 | 低い |
| [18.jpg](./images/jpeg-ghost-images/test/control/18.jpg) | 未加工 | -5.3333 | ある | -2.0000 | 低い |
| [2.jpg](./images/jpeg-ghost-images/test/control/2.jpg) | 未加工 | -5.6667 | ある | -1.3333 | ある |
| [20.jpg](./images/jpeg-ghost-images/test/control/20.jpg) | 未加工 | -6.0000 | ある | -2.0000 | 低い |
| [22.jpg](./images/jpeg-ghost-images/test/control/22.jpg) | 未加工 | -4.3333 | ある | -1.3333 | ある |
| [24.jpg](./images/jpeg-ghost-images/test/control/24.jpg) | 未加工 | -5.0000 | ある | -1.3333 | ある |
| [26.jpg](./images/jpeg-ghost-images/test/control/26.jpg) | 未加工 | -7.0000 | ある | -1.3333 | ある |
| [28.jpg](./images/jpeg-ghost-images/test/control/28.jpg) | 未加工 | -3.0000 | ある | -1.0000 | ある |
| [30.jpg](./images/jpeg-ghost-images/test/control/30.jpg) | 未加工 | -2.0000 | ある | -1.0000 | ある |
| [32.jpg](./images/jpeg-ghost-images/test/control/32.jpg) | 未加工 | -8.3333 | 低い | -2.0000 | 低い |
| [34.jpg](./images/jpeg-ghost-images/test/control/34.jpg) | 未加工 | -4.3333 | ある | -1.0000 | ある |
| [36.jpg](./images/jpeg-ghost-images/test/control/36.jpg) | 未加工 | -6.0000 | ある | -2.0000 | 低い |
| [38.jpg](./images/jpeg-ghost-images/test/control/38.jpg) | 未加工 | -4.6667 | ある | -1.3333 | ある |
| [4.jpg](./images/jpeg-ghost-images/test/control/4.jpg) | 未加工 | -6.3333 | ある | -1.3333 | ある |
| [40.jpg](./images/jpeg-ghost-images/test/control/40.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [42.jpg](./images/jpeg-ghost-images/test/control/42.jpg) | 未加工 | -4.0000 | ある | -1.3333 | ある |
| [44.jpg](./images/jpeg-ghost-images/test/control/44.jpg) | 未加工 | -4.6667 | ある | -2.0000 | 低い |
| [46.jpg](./images/jpeg-ghost-images/test/control/46.jpg) | 未加工 | -2.6667 | ある | -1.0000 | ある |
| [48.jpg](./images/jpeg-ghost-images/test/control/48.jpg) | 未加工 | -5.3333 | ある | -1.3333 | ある |
| [50.jpg](./images/jpeg-ghost-images/test/control/50.jpg) | 未加工 | -3.6667 | ある | -2.0000 | 低い |
| [52.jpg](./images/jpeg-ghost-images/test/control/52.jpg) | 未加工 | -4.0000 | ある | -1.0000 | ある |
| [54.jpg](./images/jpeg-ghost-images/test/control/54.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [56.jpg](./images/jpeg-ghost-images/test/control/56.jpg) | 未加工 | -4.0000 | ある | -2.0000 | 低い |
| [58.jpg](./images/jpeg-ghost-images/test/control/58.jpg) | 未加工 | -4.0000 | ある | -2.0000 | 低い |
| [6.jpg](./images/jpeg-ghost-images/test/control/6.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [60.jpg](./images/jpeg-ghost-images/test/control/60.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [62.jpg](./images/jpeg-ghost-images/test/control/62.jpg) | 未加工 | -3.3333 | ある | -1.3333 | ある |
| [64.jpg](./images/jpeg-ghost-images/test/control/64.jpg) | 未加工 | -5.0000 | ある | -1.6667 | ある |
| [66.jpg](./images/jpeg-ghost-images/test/control/66.jpg) | 未加工 | -4.6667 | ある | -1.0000 | ある |
| [68.jpg](./images/jpeg-ghost-images/test/control/68.jpg) | 未加工 | -5.3333 | ある | -2.0000 | 低い |
| [70.jpg](./images/jpeg-ghost-images/test/control/70.jpg) | 未加工 | -6.3333 | ある | -2.0000 | 低い |
| [72.jpg](./images/jpeg-ghost-images/test/control/72.jpg) | 未加工 | -5.0000 | ある | -1.3333 | ある |
| [74.jpg](./images/jpeg-ghost-images/test/control/74.jpg) | 未加工 | -4.6667 | ある | -1.0000 | ある |
| [76.jpg](./images/jpeg-ghost-images/test/control/76.jpg) | 未加工 | -4.3333 | ある | -2.0000 | 低い |
| [78.jpg](./images/jpeg-ghost-images/test/control/78.jpg) | 未加工 | -4.0000 | ある | -2.0000 | 低い |
| [8.jpg](./images/jpeg-ghost-images/test/control/8.jpg) | 未加工 | -4.6667 | ある | -1.6667 | ある |
| [80.jpg](./images/jpeg-ghost-images/test/control/80.jpg) | 未加工 | -2.3333 | ある | -1.3333 | ある |
| [82.jpg](./images/jpeg-ghost-images/test/control/82.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [84.jpg](./images/jpeg-ghost-images/test/control/84.jpg) | 未加工 | -5.3333 | ある | -2.0000 | 低い |
| [86.jpg](./images/jpeg-ghost-images/test/control/86.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [88.jpg](./images/jpeg-ghost-images/test/control/88.jpg) | 未加工 | -5.6667 | ある | -1.3333 | ある |
| [90.jpg](./images/jpeg-ghost-images/test/control/90.jpg) | 未加工 | -7.0000 | ある | -1.3333 | ある |
| [92.jpg](./images/jpeg-ghost-images/test/control/92.jpg) | 未加工 | -4.6667 | ある | -2.0000 | 低い |
| [94.jpg](./images/jpeg-ghost-images/test/control/94.jpg) | 未加工 | -7.6667 | 低い | -1.3333 | ある |
| [96.jpg](./images/jpeg-ghost-images/test/control/96.jpg) | 未加工 | -4.3333 | ある | -1.3333 | ある |
| [98.jpg](./images/jpeg-ghost-images/test/control/98.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [10.jpg](./images/jpeg-ghost-images/test/edited/10.jpg) | 加工済み | -4.0000 | ある | -1.3333 | ある |
| [100.jpg](./images/jpeg-ghost-images/test/edited/100.jpg) | 加工済み | -5.3333 | ある | -1.3333 | ある |
| [12.jpg](./images/jpeg-ghost-images/test/edited/12.jpg) | 加工済み | -4.6667 | ある | -1.3333 | ある |
| [14.jpg](./images/jpeg-ghost-images/test/edited/14.jpg) | 加工済み | -3.0000 | ある | -1.0000 | ある |
| [16.jpg](./images/jpeg-ghost-images/test/edited/16.jpg) | 加工済み | -3.3333 | ある | -2.0000 | 低い |
| [18.jpg](./images/jpeg-ghost-images/test/edited/18.jpg) | 加工済み | -5.0000 | ある | -2.0000 | 低い |
| [2.jpg](./images/jpeg-ghost-images/test/edited/2.jpg) | 加工済み | -5.6667 | ある | -1.3333 | ある |
| [20.jpg](./images/jpeg-ghost-images/test/edited/20.jpg) | 加工済み | -6.0000 | ある | -2.0000 | 低い |
| [22.jpg](./images/jpeg-ghost-images/test/edited/22.jpg) | 加工済み | -4.0000 | ある | -1.3333 | ある |
| [24.jpg](./images/jpeg-ghost-images/test/edited/24.jpg) | 加工済み | -4.6667 | ある | -1.3333 | ある |
| [26.jpg](./images/jpeg-ghost-images/test/edited/26.jpg) | 加工済み | -6.3333 | ある | -1.3333 | ある |
| [28.jpg](./images/jpeg-ghost-images/test/edited/28.jpg) | 加工済み | -3.0000 | ある | -1.0000 | ある |
| [30.jpg](./images/jpeg-ghost-images/test/edited/30.jpg) | 加工済み | -2.0000 | ある | -1.0000 | ある |
| [32.jpg](./images/jpeg-ghost-images/test/edited/32.jpg) | 加工済み | -8.3333 | 低い | -2.0000 | 低い |
| [34.jpg](./images/jpeg-ghost-images/test/edited/34.jpg) | 加工済み | -4.3333 | ある | -1.0000 | ある |
| [36.jpg](./images/jpeg-ghost-images/test/edited/36.jpg) | 加工済み | -5.6667 | ある | -2.0000 | 低い |
| [38.jpg](./images/jpeg-ghost-images/test/edited/38.jpg) | 加工済み | -4.6667 | ある | -1.3333 | ある |
| [4.jpg](./images/jpeg-ghost-images/test/edited/4.jpg) | 加工済み | -6.0000 | ある | -1.6667 | ある |
| [40.jpg](./images/jpeg-ghost-images/test/edited/40.jpg) | 加工済み | -4.6667 | ある | -2.0000 | 低い |
| [42.jpg](./images/jpeg-ghost-images/test/edited/42.jpg) | 加工済み | -4.0000 | ある | -1.0000 | ある |
| [44.jpg](./images/jpeg-ghost-images/test/edited/44.jpg) | 加工済み | -4.3333 | ある | -2.0000 | 低い |
| [46.jpg](./images/jpeg-ghost-images/test/edited/46.jpg) | 加工済み | -2.6667 | ある | -1.0000 | ある |
| [48.jpg](./images/jpeg-ghost-images/test/edited/48.jpg) | 加工済み | -5.3333 | ある | -1.3333 | ある |
| [50.jpg](./images/jpeg-ghost-images/test/edited/50.jpg) | 加工済み | -3.6667 | ある | -2.0000 | 低い |
| [52.jpg](./images/jpeg-ghost-images/test/edited/52.jpg) | 加工済み | -4.0000 | ある | -1.3333 | ある |
| [54.jpg](./images/jpeg-ghost-images/test/edited/54.jpg) | 加工済み | -5.0000 | ある | -2.0000 | 低い |
| [56.jpg](./images/jpeg-ghost-images/test/edited/56.jpg) | 加工済み | -4.0000 | ある | -2.0000 | 低い |
| [58.jpg](./images/jpeg-ghost-images/test/edited/58.jpg) | 加工済み | -4.0000 | ある | -1.3333 | ある |
| [6.jpg](./images/jpeg-ghost-images/test/edited/6.jpg) | 加工済み | -5.0000 | ある | -2.0000 | 低い |
| [60.jpg](./images/jpeg-ghost-images/test/edited/60.jpg) | 加工済み | -4.6667 | ある | -2.0000 | 低い |
| [62.jpg](./images/jpeg-ghost-images/test/edited/62.jpg) | 加工済み | -3.3333 | ある | -1.0000 | ある |
| [64.jpg](./images/jpeg-ghost-images/test/edited/64.jpg) | 加工済み | -5.0000 | ある | -1.3333 | ある |
| [66.jpg](./images/jpeg-ghost-images/test/edited/66.jpg) | 加工済み | -4.6667 | ある | -1.0000 | ある |
| [68.jpg](./images/jpeg-ghost-images/test/edited/68.jpg) | 加工済み | -5.0000 | ある | -1.3333 | ある |
| [70.jpg](./images/jpeg-ghost-images/test/edited/70.jpg) | 加工済み | -6.0000 | ある | -1.6667 | ある |
| [72.jpg](./images/jpeg-ghost-images/test/edited/72.jpg) | 加工済み | -5.0000 | ある | -1.3333 | ある |
| [74.jpg](./images/jpeg-ghost-images/test/edited/74.jpg) | 加工済み | -4.6667 | ある | -1.0000 | ある |
| [76.jpg](./images/jpeg-ghost-images/test/edited/76.jpg) | 加工済み | -4.3333 | ある | -2.0000 | 低い |
| [78.jpg](./images/jpeg-ghost-images/test/edited/78.jpg) | 加工済み | -4.0000 | ある | -2.0000 | 低い |
| [8.jpg](./images/jpeg-ghost-images/test/edited/8.jpg) | 加工済み | -4.3333 | ある | -2.0000 | 低い |
| [80.jpg](./images/jpeg-ghost-images/test/edited/80.jpg) | 加工済み | -2.0000 | ある | -1.3333 | ある |
| [82.jpg](./images/jpeg-ghost-images/test/edited/82.jpg) | 加工済み | -5.0000 | ある | -2.0000 | 低い |
| [84.jpg](./images/jpeg-ghost-images/test/edited/84.jpg) | 加工済み | -5.3333 | ある | -2.0000 | 低い |
| [86.jpg](./images/jpeg-ghost-images/test/edited/86.jpg) | 加工済み | -5.0000 | ある | -2.0000 | 低い |
| [88.jpg](./images/jpeg-ghost-images/test/edited/88.jpg) | 加工済み | -5.3333 | ある | -1.3333 | ある |
| [90.jpg](./images/jpeg-ghost-images/test/edited/90.jpg) | 加工済み | -7.0000 | ある | -1.3333 | ある |
| [92.jpg](./images/jpeg-ghost-images/test/edited/92.jpg) | 加工済み | -4.6667 | ある | -2.0000 | 低い |
| [94.jpg](./images/jpeg-ghost-images/test/edited/94.jpg) | 加工済み | -7.6667 | 低い | -1.3333 | ある |
| [96.jpg](./images/jpeg-ghost-images/test/edited/96.jpg) | 加工済み | -4.3333 | ある | -1.0000 | ある |
| [98.jpg](./images/jpeg-ghost-images/test/edited/98.jpg) | 加工済み | -5.0000 | ある | -1.6667 | ある |

### 本評価・未加工 JPEG

| 画像 | 正解 | 品質75スコア | 品質75判定 | 品質95スコア | 品質95判定 |
| --- | --- | ---: | --- | ---: | --- |
| [CRW_4814_scale.jpg](./images/micc-f220/authentic/CRW_4814_scale.jpg) | 未加工 | -2.6667 | ある | -2.0000 | 低い |
| [CRW_4820_scale.jpg](./images/micc-f220/authentic/CRW_4820_scale.jpg) | 未加工 | -4.6667 | ある | -2.3333 | 低い |
| [CRW_4825_scale.jpg](./images/micc-f220/authentic/CRW_4825_scale.jpg) | 未加工 | -4.0000 | ある | -2.6667 | 低い |
| [CRW_4831_scale.jpg](./images/micc-f220/authentic/CRW_4831_scale.jpg) | 未加工 | -3.0000 | ある | -2.3333 | 低い |
| [CRW_4836_scale.jpg](./images/micc-f220/authentic/CRW_4836_scale.jpg) | 未加工 | -2.0000 | ある | -2.0000 | 低い |
| [CRW_4841_scale.jpg](./images/micc-f220/authentic/CRW_4841_scale.jpg) | 未加工 | -3.3333 | ある | -2.6667 | 低い |
| [CRW_4853_scale.jpg](./images/micc-f220/authentic/CRW_4853_scale.jpg) | 未加工 | -5.6667 | ある | -3.0000 | 低い |
| [DSC_0535_scale.jpg](./images/micc-f220/authentic/DSC_0535_scale.jpg) | 未加工 | -4.6667 | ある | -3.6667 | 低い |
| [DSC_1539_scale.jpg](./images/micc-f220/authentic/DSC_1539_scale.jpg) | 未加工 | -2.3333 | ある | -2.0000 | 低い |
| [DSC_1549_scale.jpg](./images/micc-f220/authentic/DSC_1549_scale.jpg) | 未加工 | -2.0000 | ある | -2.0000 | 低い |
| [DSC_1561_scale.jpg](./images/micc-f220/authentic/DSC_1561_scale.jpg) | 未加工 | -2.6667 | ある | -2.0000 | 低い |
| [DSC_1571_scale.jpg](./images/micc-f220/authentic/DSC_1571_scale.jpg) | 未加工 | -3.0000 | ある | -2.3333 | 低い |
| [DSC_1576_scale.jpg](./images/micc-f220/authentic/DSC_1576_scale.jpg) | 未加工 | -5.3333 | ある | -3.6667 | 低い |
| [DSCF12_scale.jpg](./images/micc-f220/authentic/DSCF12_scale.jpg) | 未加工 | -4.6667 | ある | -2.6667 | 低い |
| [DSCF16_scale.jpg](./images/micc-f220/authentic/DSCF16_scale.jpg) | 未加工 | -5.0000 | ある | -3.3333 | 低い |
| [DSCF2059_scale.jpg](./images/micc-f220/authentic/DSCF2059_scale.jpg) | 未加工 | -3.3333 | ある | -2.0000 | 低い |
| [DSCF5_scale.jpg](./images/micc-f220/authentic/DSCF5_scale.jpg) | 未加工 | -3.3333 | ある | -2.3333 | 低い |
| [DSCF9_scale.jpg](./images/micc-f220/authentic/DSCF9_scale.jpg) | 未加工 | -6.0000 | ある | -3.3333 | 低い |
| [DSCN2323_scale.jpg](./images/micc-f220/authentic/DSCN2323_scale.jpg) | 未加工 | -2.3333 | ある | -2.0000 | 低い |
| [DSCN2327_scale.jpg](./images/micc-f220/authentic/DSCN2327_scale.jpg) | 未加工 | -2.0000 | ある | -2.0000 | 低い |
| [DSCN43_scale.jpg](./images/micc-f220/authentic/DSCN43_scale.jpg) | 未加工 | -3.0000 | ある | -2.0000 | 低い |
| [DSCN47_scale.jpg](./images/micc-f220/authentic/DSCN47_scale.jpg) | 未加工 | -2.3333 | ある | -2.0000 | 低い |
| [IMG_32_scale.jpg](./images/micc-f220/authentic/IMG_32_scale.jpg) | 未加工 | -6.3333 | ある | -3.0000 | 低い |
| [nikon_7_scale.jpg](./images/micc-f220/authentic/nikon_7_scale.jpg) | 未加工 | -6.3333 | ある | -3.0000 | 低い |
| [P1000318_scale.jpg](./images/micc-f220/authentic/P1000318_scale.jpg) | 未加工 | -2.6667 | ある | -2.3333 | 低い |
| [sony_65_scale.jpg](./images/micc-f220/authentic/sony_65_scale.jpg) | 未加工 | -2.0000 | ある | -2.0000 | 低い |
| [sony_69_scale.jpg](./images/micc-f220/authentic/sony_69_scale.jpg) | 未加工 | -2.6667 | ある | -2.0000 | 低い |

### 追加評価・コピー移動加工

| 画像 | 正解 | 品質75スコア | 品質75判定 | 品質95スコア | 品質95判定 |
| --- | --- | ---: | --- | ---: | --- |
| [CRW_4853tamp132.jpg](./images/micc-f220/edited/CRW_4853tamp132.jpg) | 加工済み | -5.6667 | ある | -3.0000 | 低い |
| [CRW_4853tamp25.jpg](./images/micc-f220/edited/CRW_4853tamp25.jpg) | 加工済み | -5.6667 | ある | -3.0000 | 低い |
| [CRW_4901_JFRtamp132.jpg](./images/micc-f220/edited/CRW_4901_JFRtamp132.jpg) | 加工済み | -2.3333 | ある | -2.0000 | 低い |
| [CRW_4901_JFRtamp25.jpg](./images/micc-f220/edited/CRW_4901_JFRtamp25.jpg) | 加工済み | -2.3333 | ある | -2.0000 | 低い |
| [DSC_0535tamp132.jpg](./images/micc-f220/edited/DSC_0535tamp132.jpg) | 加工済み | -4.6667 | ある | -3.6667 | 低い |
| [DSC_0535tamp25.jpg](./images/micc-f220/edited/DSC_0535tamp25.jpg) | 加工済み | -4.6667 | ある | -3.6667 | 低い |
| [DSC_0812tamp132.jpg](./images/micc-f220/edited/DSC_0812tamp132.jpg) | 加工済み | -2.0000 | ある | -2.0000 | 低い |
| [DSC_0812tamp25.jpg](./images/micc-f220/edited/DSC_0812tamp25.jpg) | 加工済み | -2.0000 | ある | -2.0000 | 低い |
| [DSC_1535tamp132.jpg](./images/micc-f220/edited/DSC_1535tamp132.jpg) | 加工済み | -3.3333 | ある | -2.0000 | 低い |
| [DSC_1535tamp25.jpg](./images/micc-f220/edited/DSC_1535tamp25.jpg) | 加工済み | -3.3333 | ある | -2.0000 | 低い |
| [DSC_1540tamp132.jpg](./images/micc-f220/edited/DSC_1540tamp132.jpg) | 加工済み | -4.0000 | ある | -2.3333 | 低い |
| [DSC_1540tamp25.jpg](./images/micc-f220/edited/DSC_1540tamp25.jpg) | 加工済み | -4.0000 | ある | -2.3333 | 低い |
| [DSC_1568tamp132.jpg](./images/micc-f220/edited/DSC_1568tamp132.jpg) | 加工済み | -3.0000 | ある | -2.0000 | 低い |
| [DSC_1568tamp25.jpg](./images/micc-f220/edited/DSC_1568tamp25.jpg) | 加工済み | -3.0000 | ある | -2.0000 | 低い |
| [DSCF8tamp132.jpg](./images/micc-f220/edited/DSCF8tamp132.jpg) | 加工済み | -6.0000 | ある | -3.3333 | 低い |
| [DSCF8tamp25.jpg](./images/micc-f220/edited/DSCF8tamp25.jpg) | 加工済み | -6.0000 | ある | -3.3333 | 低い |
| [DSCN41tamp132.jpg](./images/micc-f220/edited/DSCN41tamp132.jpg) | 加工済み | -3.3333 | ある | -2.0000 | 低い |
| [DSCN41tamp25.jpg](./images/micc-f220/edited/DSCN41tamp25.jpg) | 加工済み | -3.3333 | ある | -2.0000 | 低い |
| [DSCN45tamp132.jpg](./images/micc-f220/edited/DSCN45tamp132.jpg) | 加工済み | -4.0000 | ある | -2.3333 | 低い |
| [DSCN45tamp25.jpg](./images/micc-f220/edited/DSCN45tamp25.jpg) | 加工済み | -4.0000 | ある | -2.3333 | 低い |
| [sony_61tamp132.jpg](./images/micc-f220/edited/sony_61tamp132.jpg) | 加工済み | -2.6667 | ある | -2.0000 | 低い |
| [sony_61tamp25.jpg](./images/micc-f220/edited/sony_61tamp25.jpg) | 加工済み | -2.6667 | ある | -2.0000 | 低い |

### 瑠璃光院の写真

| 画像 | 正解 | 品質75スコア | 品質75判定 | 品質95スコア | 品質95判定 |
| --- | --- | ---: | --- | ---: | --- |
| `PXL_20251005_025541694 (1).jpg` | 未加工 | -17.6667 | 低い | -3.3333 | 低い |
| [1500x500.jpeg](./images/rurikoin/1500x500.jpeg) | 未加工 | -14.6667 | 低い | -2.3333 | 低い |

### スコアと境界の調整用

| 画像 | 正解 | 品質75スコア | 品質75判定 | 品質95スコア | 品質95判定 |
| --- | --- | ---: | --- | ---: | --- |
| [1.jpg](./images/jpeg-ghost-images/development/control/1.jpg) | 未加工 | -5.3333 | ある | -2.0000 | 低い |
| [11.jpg](./images/jpeg-ghost-images/development/control/11.jpg) | 未加工 | -5.3333 | ある | -1.3333 | ある |
| [13.jpg](./images/jpeg-ghost-images/development/control/13.jpg) | 未加工 | -5.6667 | ある | -1.3333 | ある |
| [15.jpg](./images/jpeg-ghost-images/development/control/15.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [17.jpg](./images/jpeg-ghost-images/development/control/17.jpg) | 未加工 | -6.0000 | ある | -2.0000 | 低い |
| [19.jpg](./images/jpeg-ghost-images/development/control/19.jpg) | 未加工 | -5.0000 | ある | -1.3333 | ある |
| [21.jpg](./images/jpeg-ghost-images/development/control/21.jpg) | 未加工 | -4.3333 | ある | -2.0000 | 低い |
| [23.jpg](./images/jpeg-ghost-images/development/control/23.jpg) | 未加工 | -5.3333 | ある | -1.3333 | ある |
| [25.jpg](./images/jpeg-ghost-images/development/control/25.jpg) | 未加工 | -4.0000 | ある | -2.0000 | 低い |
| [27.jpg](./images/jpeg-ghost-images/development/control/27.jpg) | 未加工 | -6.3333 | ある | -1.3333 | ある |
| [29.jpg](./images/jpeg-ghost-images/development/control/29.jpg) | 未加工 | -4.3333 | ある | -1.3333 | ある |
| [3.jpg](./images/jpeg-ghost-images/development/control/3.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [31.jpg](./images/jpeg-ghost-images/development/control/31.jpg) | 未加工 | -4.6667 | ある | -1.0000 | ある |
| [33.jpg](./images/jpeg-ghost-images/development/control/33.jpg) | 未加工 | -5.0000 | ある | -1.3333 | ある |
| [35.jpg](./images/jpeg-ghost-images/development/control/35.jpg) | 未加工 | -4.6667 | ある | -1.3333 | ある |
| [37.jpg](./images/jpeg-ghost-images/development/control/37.jpg) | 未加工 | -7.3333 | 低い | -2.0000 | 低い |
| [39.jpg](./images/jpeg-ghost-images/development/control/39.jpg) | 未加工 | -4.0000 | ある | -1.0000 | ある |
| [41.jpg](./images/jpeg-ghost-images/development/control/41.jpg) | 未加工 | -5.3333 | ある | -2.0000 | 低い |
| [43.jpg](./images/jpeg-ghost-images/development/control/43.jpg) | 未加工 | -5.6667 | ある | -2.0000 | 低い |
| [45.jpg](./images/jpeg-ghost-images/development/control/45.jpg) | 未加工 | -4.0000 | ある | -2.0000 | 低い |
| [47.jpg](./images/jpeg-ghost-images/development/control/47.jpg) | 未加工 | -3.0000 | ある | -2.0000 | 低い |
| [49.jpg](./images/jpeg-ghost-images/development/control/49.jpg) | 未加工 | -3.6667 | ある | -1.0000 | ある |
| [5.jpg](./images/jpeg-ghost-images/development/control/5.jpg) | 未加工 | -4.0000 | ある | -1.3333 | ある |
| [51.jpg](./images/jpeg-ghost-images/development/control/51.jpg) | 未加工 | -4.3333 | ある | -2.0000 | 低い |
| [53.jpg](./images/jpeg-ghost-images/development/control/53.jpg) | 未加工 | -4.0000 | ある | -2.0000 | 低い |
| [55.jpg](./images/jpeg-ghost-images/development/control/55.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [57.jpg](./images/jpeg-ghost-images/development/control/57.jpg) | 未加工 | -4.6667 | ある | -1.0000 | ある |
| [59.jpg](./images/jpeg-ghost-images/development/control/59.jpg) | 未加工 | -4.6667 | ある | -1.0000 | ある |
| [61.jpg](./images/jpeg-ghost-images/development/control/61.jpg) | 未加工 | -4.0000 | ある | -2.0000 | 低い |
| [63.jpg](./images/jpeg-ghost-images/development/control/63.jpg) | 未加工 | -6.6667 | ある | -2.0000 | 低い |
| [65.jpg](./images/jpeg-ghost-images/development/control/65.jpg) | 未加工 | -5.3333 | ある | -1.0000 | ある |
| [67.jpg](./images/jpeg-ghost-images/development/control/67.jpg) | 未加工 | -5.6667 | ある | -1.3333 | ある |
| [69.jpg](./images/jpeg-ghost-images/development/control/69.jpg) | 未加工 | -4.6667 | ある | -2.0000 | 低い |
| [7.jpg](./images/jpeg-ghost-images/development/control/7.jpg) | 未加工 | -4.0000 | ある | -2.0000 | 低い |
| [71.jpg](./images/jpeg-ghost-images/development/control/71.jpg) | 未加工 | -6.0000 | ある | -2.0000 | 低い |
| [73.jpg](./images/jpeg-ghost-images/development/control/73.jpg) | 未加工 | -3.0000 | ある | -1.0000 | ある |
| [75.jpg](./images/jpeg-ghost-images/development/control/75.jpg) | 未加工 | -5.6667 | ある | -2.0000 | 低い |
| [77.jpg](./images/jpeg-ghost-images/development/control/77.jpg) | 未加工 | -4.0000 | ある | -1.0000 | ある |
| [79.jpg](./images/jpeg-ghost-images/development/control/79.jpg) | 未加工 | -6.3333 | ある | -1.3333 | ある |
| [81.jpg](./images/jpeg-ghost-images/development/control/81.jpg) | 未加工 | -5.0000 | ある | -1.3333 | ある |
| [83.jpg](./images/jpeg-ghost-images/development/control/83.jpg) | 未加工 | -4.6667 | ある | -2.0000 | 低い |
| [85.jpg](./images/jpeg-ghost-images/development/control/85.jpg) | 未加工 | -5.3333 | ある | -1.3333 | ある |
| [87.jpg](./images/jpeg-ghost-images/development/control/87.jpg) | 未加工 | -6.3333 | ある | -1.3333 | ある |
| [89.jpg](./images/jpeg-ghost-images/development/control/89.jpg) | 未加工 | -5.0000 | ある | -2.0000 | 低い |
| [9.jpg](./images/jpeg-ghost-images/development/control/9.jpg) | 未加工 | -6.0000 | ある | -1.3333 | ある |
| [91.jpg](./images/jpeg-ghost-images/development/control/91.jpg) | 未加工 | -6.3333 | ある | -1.3333 | ある |
| [93.jpg](./images/jpeg-ghost-images/development/control/93.jpg) | 未加工 | -3.6667 | ある | -2.0000 | 低い |
| [95.jpg](./images/jpeg-ghost-images/development/control/95.jpg) | 未加工 | -3.0000 | ある | -1.0000 | ある |
| [97.jpg](./images/jpeg-ghost-images/development/control/97.jpg) | 未加工 | -4.3333 | ある | -2.0000 | 低い |
| [99.jpg](./images/jpeg-ghost-images/development/control/99.jpg) | 未加工 | -4.3333 | ある | -1.6667 | ある |
| [1.jpg](./images/jpeg-ghost-images/development/edited/1.jpg) | 加工済み | -5.3333 | ある | -1.3333 | ある |
| [11.jpg](./images/jpeg-ghost-images/development/edited/11.jpg) | 加工済み | -5.3333 | ある | -1.3333 | ある |
| [13.jpg](./images/jpeg-ghost-images/development/edited/13.jpg) | 加工済み | -5.6667 | ある | -1.3333 | ある |
| [15.jpg](./images/jpeg-ghost-images/development/edited/15.jpg) | 加工済み | -5.0000 | ある | -1.3333 | ある |
| [17.jpg](./images/jpeg-ghost-images/development/edited/17.jpg) | 加工済み | -5.6667 | ある | -2.0000 | 低い |
| [19.jpg](./images/jpeg-ghost-images/development/edited/19.jpg) | 加工済み | -5.0000 | ある | -1.6667 | ある |
| [21.jpg](./images/jpeg-ghost-images/development/edited/21.jpg) | 加工済み | -4.3333 | ある | -2.0000 | 低い |
| [23.jpg](./images/jpeg-ghost-images/development/edited/23.jpg) | 加工済み | -5.3333 | ある | -1.3333 | ある |
| [25.jpg](./images/jpeg-ghost-images/development/edited/25.jpg) | 加工済み | -4.0000 | ある | -2.0000 | 低い |
| [27.jpg](./images/jpeg-ghost-images/development/edited/27.jpg) | 加工済み | -6.3333 | ある | -2.0000 | 低い |
| [29.jpg](./images/jpeg-ghost-images/development/edited/29.jpg) | 加工済み | -4.3333 | ある | -1.3333 | ある |
| [3.jpg](./images/jpeg-ghost-images/development/edited/3.jpg) | 加工済み | -5.0000 | ある | -2.0000 | 低い |
| [31.jpg](./images/jpeg-ghost-images/development/edited/31.jpg) | 加工済み | -4.3333 | ある | -1.3333 | ある |
| [33.jpg](./images/jpeg-ghost-images/development/edited/33.jpg) | 加工済み | -5.0000 | ある | -1.3333 | ある |
| [35.jpg](./images/jpeg-ghost-images/development/edited/35.jpg) | 加工済み | -4.6667 | ある | -1.3333 | ある |
| [37.jpg](./images/jpeg-ghost-images/development/edited/37.jpg) | 加工済み | -7.0000 | ある | -2.0000 | 低い |
| [39.jpg](./images/jpeg-ghost-images/development/edited/39.jpg) | 加工済み | -4.0000 | ある | -1.3333 | ある |
| [41.jpg](./images/jpeg-ghost-images/development/edited/41.jpg) | 加工済み | -5.3333 | ある | -2.0000 | 低い |
| [43.jpg](./images/jpeg-ghost-images/development/edited/43.jpg) | 加工済み | -5.3333 | ある | -2.0000 | 低い |
| [45.jpg](./images/jpeg-ghost-images/development/edited/45.jpg) | 加工済み | -4.0000 | ある | -2.0000 | 低い |
| [47.jpg](./images/jpeg-ghost-images/development/edited/47.jpg) | 加工済み | -3.0000 | ある | -2.0000 | 低い |
| [49.jpg](./images/jpeg-ghost-images/development/edited/49.jpg) | 加工済み | -3.6667 | ある | -1.3333 | ある |
| [5.jpg](./images/jpeg-ghost-images/development/edited/5.jpg) | 加工済み | -4.0000 | ある | -1.3333 | ある |
| [51.jpg](./images/jpeg-ghost-images/development/edited/51.jpg) | 加工済み | -4.3333 | ある | -1.3333 | ある |
| [53.jpg](./images/jpeg-ghost-images/development/edited/53.jpg) | 加工済み | -4.0000 | ある | -2.0000 | 低い |
| [55.jpg](./images/jpeg-ghost-images/development/edited/55.jpg) | 加工済み | -4.6667 | ある | -2.0000 | 低い |
| [57.jpg](./images/jpeg-ghost-images/development/edited/57.jpg) | 加工済み | -4.6667 | ある | -1.0000 | ある |
| [59.jpg](./images/jpeg-ghost-images/development/edited/59.jpg) | 加工済み | -4.6667 | ある | -1.0000 | ある |
| [61.jpg](./images/jpeg-ghost-images/development/edited/61.jpg) | 加工済み | -4.0000 | ある | -2.0000 | 低い |
| [63.jpg](./images/jpeg-ghost-images/development/edited/63.jpg) | 加工済み | -6.6667 | ある | -1.6667 | ある |
| [65.jpg](./images/jpeg-ghost-images/development/edited/65.jpg) | 加工済み | -5.3333 | ある | -1.0000 | ある |
| [67.jpg](./images/jpeg-ghost-images/development/edited/67.jpg) | 加工済み | -5.6667 | ある | -1.3333 | ある |
| [69.jpg](./images/jpeg-ghost-images/development/edited/69.jpg) | 加工済み | -4.6667 | ある | -2.0000 | 低い |
| [7.jpg](./images/jpeg-ghost-images/development/edited/7.jpg) | 加工済み | -4.0000 | ある | -1.3333 | ある |
| [71.jpg](./images/jpeg-ghost-images/development/edited/71.jpg) | 加工済み | -5.6667 | ある | -2.0000 | 低い |
| [73.jpg](./images/jpeg-ghost-images/development/edited/73.jpg) | 加工済み | -3.0000 | ある | -1.0000 | ある |
| [75.jpg](./images/jpeg-ghost-images/development/edited/75.jpg) | 加工済み | -5.6667 | ある | -1.6667 | ある |
| [77.jpg](./images/jpeg-ghost-images/development/edited/77.jpg) | 加工済み | -4.0000 | ある | -1.3333 | ある |
| [79.jpg](./images/jpeg-ghost-images/development/edited/79.jpg) | 加工済み | -6.3333 | ある | -1.3333 | ある |
| [81.jpg](./images/jpeg-ghost-images/development/edited/81.jpg) | 加工済み | -4.6667 | ある | -1.0000 | ある |
| [83.jpg](./images/jpeg-ghost-images/development/edited/83.jpg) | 加工済み | -4.3333 | ある | -1.3333 | ある |
| [85.jpg](./images/jpeg-ghost-images/development/edited/85.jpg) | 加工済み | -5.0000 | ある | -1.3333 | ある |
| [87.jpg](./images/jpeg-ghost-images/development/edited/87.jpg) | 加工済み | -6.3333 | ある | -1.3333 | ある |
| [89.jpg](./images/jpeg-ghost-images/development/edited/89.jpg) | 加工済み | -5.0000 | ある | -2.0000 | 低い |
| [9.jpg](./images/jpeg-ghost-images/development/edited/9.jpg) | 加工済み | -5.6667 | ある | -1.3333 | ある |
| [91.jpg](./images/jpeg-ghost-images/development/edited/91.jpg) | 加工済み | -6.0000 | ある | -1.3333 | ある |
| [93.jpg](./images/jpeg-ghost-images/development/edited/93.jpg) | 加工済み | -3.6667 | ある | -1.6667 | ある |
| [95.jpg](./images/jpeg-ghost-images/development/edited/95.jpg) | 加工済み | -3.0000 | ある | -1.0000 | ある |
| [97.jpg](./images/jpeg-ghost-images/development/edited/97.jpg) | 加工済み | -4.3333 | ある | -2.0000 | 低い |
| [99.jpg](./images/jpeg-ghost-images/development/edited/99.jpg) | 加工済み | -4.0000 | ある | -1.3333 | ある |
| [CRW_4809_scale.jpg](./images/micc-f220/authentic/CRW_4809_scale.jpg) | 未加工 | -2.3333 | ある | -2.0000 | 低い |
| [CRW_4817_scale.jpg](./images/micc-f220/authentic/CRW_4817_scale.jpg) | 未加工 | -3.6667 | ある | -2.3333 | 低い |
| [CRW_4822_scale.jpg](./images/micc-f220/authentic/CRW_4822_scale.jpg) | 未加工 | -2.6667 | ある | -2.0000 | 低い |
| [CRW_4829_scale.jpg](./images/micc-f220/authentic/CRW_4829_scale.jpg) | 未加工 | -1.6667 | ある | -2.0000 | 低い |
| [CRW_4834_scale.jpg](./images/micc-f220/authentic/CRW_4834_scale.jpg) | 未加工 | -2.3333 | ある | -2.0000 | 低い |
| [CRW_4839_scale.jpg](./images/micc-f220/authentic/CRW_4839_scale.jpg) | 未加工 | -2.6667 | ある | -2.3333 | 低い |
| [CRW_4848_scale.jpg](./images/micc-f220/authentic/CRW_4848_scale.jpg) | 未加工 | -5.3333 | ある | -2.3333 | 低い |
| [DSC_1535_scale.jpg](./images/micc-f220/authentic/DSC_1535_scale.jpg) | 未加工 | -3.0000 | ある | -2.0000 | 低い |
| [DSC_1542_scale.jpg](./images/micc-f220/authentic/DSC_1542_scale.jpg) | 未加工 | -3.6667 | ある | -2.0000 | 低い |
| [DSC_1554_scale.jpg](./images/micc-f220/authentic/DSC_1554_scale.jpg) | 未加工 | -2.6667 | ある | -2.0000 | 低い |
| [DSC_1568_scale.jpg](./images/micc-f220/authentic/DSC_1568_scale.jpg) | 未加工 | -2.6667 | ある | -2.0000 | 低い |
| [DSC_1573_scale.jpg](./images/micc-f220/authentic/DSC_1573_scale.jpg) | 未加工 | -4.3333 | ある | -3.0000 | 低い |
| [DSC_1581_scale.jpg](./images/micc-f220/authentic/DSC_1581_scale.jpg) | 未加工 | -3.0000 | ある | -2.6667 | 低い |
| [DSCF10_scale.jpg](./images/micc-f220/authentic/DSCF10_scale.jpg) | 未加工 | -5.6667 | ある | -3.0000 | 低い |
| [DSCF14_scale.jpg](./images/micc-f220/authentic/DSCF14_scale.jpg) | 未加工 | -4.6667 | ある | -3.0000 | 低い |
| [DSCF18_scale.jpg](./images/micc-f220/authentic/DSCF18_scale.jpg) | 未加工 | -5.0000 | ある | -2.6667 | 低い |
| [DSCF3_scale.jpg](./images/micc-f220/authentic/DSCF3_scale.jpg) | 未加工 | -4.3333 | ある | -2.3333 | 低い |
| [DSCF7_scale.jpg](./images/micc-f220/authentic/DSCF7_scale.jpg) | 未加工 | -2.3333 | ある | -2.0000 | 低い |
| [DSCN2321_scale.jpg](./images/micc-f220/authentic/DSCN2321_scale.jpg) | 未加工 | -3.0000 | ある | -2.0000 | 低い |
| [DSCN2325_scale.jpg](./images/micc-f220/authentic/DSCN2325_scale.jpg) | 未加工 | -2.0000 | ある | -1.6667 | ある |
| [DSCN2329_scale.jpg](./images/micc-f220/authentic/DSCN2329_scale.jpg) | 未加工 | -2.6667 | ある | -2.3333 | 低い |
| [DSCN45_scale.jpg](./images/micc-f220/authentic/DSCN45_scale.jpg) | 未加工 | -4.0000 | ある | -2.3333 | 低い |
| [DSCN49_scale.jpg](./images/micc-f220/authentic/DSCN49_scale.jpg) | 未加工 | -3.6667 | ある | -2.3333 | 低い |
| [P1000231_scale.jpg](./images/micc-f220/authentic/P1000231_scale.jpg) | 未加工 | -2.6667 | ある | -2.0000 | 低い |
| [P1000528_scale.jpg](./images/micc-f220/authentic/P1000528_scale.jpg) | 未加工 | -2.6667 | ある | -2.0000 | 低い |
| [sony_63_scale.jpg](./images/micc-f220/authentic/sony_63_scale.jpg) | 未加工 | -2.3333 | ある | -2.0000 | 低い |
| [sony_67_scale.jpg](./images/micc-f220/authentic/sony_67_scale.jpg) | 未加工 | -4.0000 | ある | -2.3333 | 低い |
| [sony_71_scale.jpg](./images/micc-f220/authentic/sony_71_scale.jpg) | 未加工 | -2.3333 | ある | -2.0000 | 低い |
