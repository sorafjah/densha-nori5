# 電車に乗ろう

駅に行ってから、目的の駅の改札を出るまでを練習する、中学生向けの教材アプリです。

公開ページ: https://sorafjah.github.io/densha-nori5/

- 入り口は「見るだけ」「さわって試す」「問題」の3つ
- 路線、駅、運賃は、すべて架空のもの
- タブレットの横向き・縦向きが基本。スマホでも使えます

## 直し方

`index.html` は `src/` から組み立てます。直接は直しません。

```
node src/build.mjs 版名   # 組み立て
node src/lint.mjs         # ふりがなのない漢字をさがす
```

- `src/data.js` 文章、問題、駅員さんへの言い方
- `src/scenes.js` `src/art.js` 絵
- `src/app.js` 画面の動き、「先生・家の人へ」のページ
- `src/ruby.js` ふりがなの辞書

読み上げは [ぴよよみあげ](https://sorafjah.github.io/tts/) を使い、使えないときは端末の声で読みます。
