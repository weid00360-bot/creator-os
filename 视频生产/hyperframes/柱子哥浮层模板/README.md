# 柱子哥浮层模板（HyperFrames · 真人口播+浮层卡）

真人永远是底，信息全部浮层。三个数据驱动组件叠在 TalkingHead 视频上，任何一秒观众都能看到人。
风格规范原文见 `../../模板库/柱子哥风格_章节页眉浮层卡.md`。

## 目录
- `demo/index.html` — 模板本体（数据驱动，既是模板也是范例，内容=从0到1前60秒）
- `demo/base.mp4` — 真人底层视频（换成你的口播素材即可）
- `demo/gsap.min.js` — 本地 GSAP（勿删，渲染/校验不依赖 CDN）

## 复用一条新片（改数据，不改编排）
1. 复制 `demo/` 到新目录，把 `base.mp4` 换成你的口播竖屏视频（1080×1920，含原声）。
2. 用 whisper 出 `words.json`（`~/.crv-venv/bin/crv` 或项目里的转写），拿词级时间戳。
3. 打开 `index.html`，只改脚本顶部四处：`BRAND` + 三个数组。编排引擎不用动。
4. 改 `<div id="root" data-duration="…">` 和三条 `.clip` 的 `data-duration` 为你的片长（秒）。
5. 线上验证：`npm run dev` 起 Studio 拖时间轴，或 `npx hyperframes@0.7.44 snapshot --at 关键秒 -o 快照 --no-end` 抽帧看。**默认不渲染下载，除非明确要成片。**

## 三个数组

### CHAPTERS 章节页眉（左上，杂志页眉感）
```js
{ t: 秒, en: "STEP 01 · *TOPIC*", zh: "第一步 · 选题" }
```
`t` = 讲到该章的时间点；`en` 里 `*星号*` 包住的词高亮（金黄）。每章一条，换章自动滑入。

### CARDS 浮层卡（四种 variant，读完即走）
```js
{ tIn: 进场秒, tOut: 出场秒, variant: "A|B|C|D", payload: {...} }
```
- **C 大字题卡**（左上）：`{kk, icn, big, note}`，抛问题/转段。`big` 里 `<span class="b">`蓝 / `class="r"`红。
- **A 确认清单卡**（右侧）：`{kk, hd, items:[{n,t,s}]}`，证据/清单。
- **D 情绪大字卡**（上部背景区）：`{strike, do, en}`，删除线否定 + 蓝色肯定，情绪节点。
- **B 双栏对比表**（下部肩线下）：`{left:{h,zh,rows}, right:{h,zh,rows}}`，新旧/双身份对比，右栏 `<b>` 高亮金黄。

⚠️ 卡位已按"人脸永远露"调好：C/D 在上部背景区，A 靠右，B 在肩线以下。换了机位/构图后抽帧复查别压脸。

### CAPS 双语字幕（底部常驻）
```js
[开始秒, 结束秒, "中文", "English"]
```
按 words.json 短句切分，中文大字+英文小字，seek-safe。

## 配色（迪迪双色，锁死）
`--ikb:#0B3D91`（宝蓝）· `--red:#D62C2C`（红）· 高亮蓝 `#6FA8FF` / 金黄 `#FFD35A`。
柱子哥原风格金黄为主，此处已换成迪迪宝蓝+红，其余规格不变。
