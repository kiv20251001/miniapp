# 第三方素材与许可清单

小程序里每一张图片、每一个字体、每一份数据都要能说清楚「从哪来、什么许可、能不能商用」。规则写在根目录 `AGENTS.md` 的「版权」一节，这份是清单。新增素材时在这里加一行；说不清来源的素材不要上线。

## 正在使用

| 素材 | 用在哪里 | 来源 | 许可 | 注意 |
| --- | --- | --- | --- | --- |
| 霞鹜文楷 GB 子集（`cloud-storage/fonts/copybook-kai.ttf`，家族名改成 UdayKai） | 字帖楷体，放云存储 | [lxgw/LxgwWenkaiGB](https://github.com/lxgw/LxgwWenkaiGB) | SIL OFL 1.1，可商用 | 子集是派生字体。OFL 把「霞鹜」「LXGW」列为保留名称，所以家族名改成 UdayKai；name 表里的版权和许可保留（`build-copybook-font.mjs`）。不能单独售卖字体。手机画布要用 TTF，不用 WOFF |
| 思源黑体 Noto Sans SC | 生成分享图、工具图标时的文字 | [notofonts/noto-cjk](https://github.com/notofonts/noto-cjk) | SIL OFL 1.1，可商用 | 只在生成脚本里用（`scripts/open-fonts.mjs`），字体文件不随包发布 |
| hanzi-writer-data（Make Me a Hanzi） | 字帖笔顺、工具图标和分享图里的「米」等汉字笔画 | [chanind/hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) | Arphic Public License，可商用、可再分发 | 派生数据（`subpages/copybook/strokes.ts`）沿用同一许可，文件头已写明 |
| pinyin-pro | 字帖读音表；「拼音听写」的多音词表 `subpinyin/words.ts`、合法音节表（生成后只引用结果） | npm | MIT | — |
| 汉语拼音音节录音（`cloud-storage/pinyin/pinyin-v4.bin`） | 「拼音听写」的声母、韵母、拼读和听写 | 主录音 [davinfifield/mp3-chinese-pinyin-sound](https://github.com/davinfifield/mp3-chinese-pinyin-sound)。缺的 45 个（o、eng 的四声，shen4、sheng4，以及 biao1、diao1、jing2、lin1、zai2 等）用 [hugolpz/audio-cmn](https://github.com/hugolpz/audio-cmn) 的 `64k/syllabs`，发音人 Chen Wang | 主录音 The Unlicense（公有领域），可商用、不必署名。补上的是 CC BY-SA 3.0，可商用 | 文件头 JSON 的 `credit` 写了两套来源和补录名单，不要删。ong 不是音节，包里的 ong1–ong4 是同一人读的 dong 切掉声母，只给韵母表和三拼用。没有轻声，播放时用该音节的一声。digmandarin 等网站上的拼音表录音没有可商用许可，不要换进去 |
| Natural Earth 1:110m 陆地 | 「3D 太阳系」地球的海陆轮廓 `subsolar/earth-mask.ts` | [naturalearthdata.com](https://www.naturalearthdata.com/about/terms-of-use/) | 公有领域 | 不需要署名 |
| BodyParts3D 4.0（`cloud-storage/body/body-v1.bin` 的皮肤、肌肉、骨骼、大脑、心脏、血管、消化和泌尿器官） | 「3D 人体器官」写实人体，放云存储 | [DBCLS LSDB Archive](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)，经 [tahfimism/human-atlas](https://github.com/tahfimism/human-atlas)（固定提交 `02c8184`）转成米、Y 朝上的整理版 | CC BY 4.0（官方许可页 2025-02-27 起；2013 年的 OBJ 文件头还写着 CC BY-SA 2.1 JP，按许可页为准，旧许可下商用也允许），可商用、可改编 | 必须署名「BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International」并注明修改：页面「身体里有什么」卡片底部和模型文件头 `credits` 都写了，不要删。我们的修改：减面、改色、量化、去掉外生殖器（`scripts/build-body-model.mjs` 的 `mannequin()`）。正式商用前建议发邮件请 DBCLS 书面确认一次 |
| HuBMAP 人体参考图谱 3D 器官（男性肺 v1.4） | 「3D 人体器官」写实人体的肺（BodyParts3D 没有完整的肺表面） | [HuBMAP HRA](https://cdn.humanatlas.io/digital-objects/ref-organ/lung-male/v1.4/) | CC BY 4.0，可商用 | 同上署名并注明修改（减面、按支气管树对齐到 BodyParts3D） |
| Cell Atelier 3D 细胞模型（`cloud-storage/cell/animal-v1.bin`、`plant-v1.bin`、`bacteria-v1.bin`、`neuron-v1.bin`） | 「3D 细胞结构」动物细胞、植物细胞、蓝细菌、神经元，放云存储 | [Irissunsun/cell-atelier](https://github.com/Irissunsun/cell-atelier) | MIT License，可商用、可修改 | 经 `scripts/build-cell-models.mjs` 焊接顶点、meshoptimizer 减面并量化为 UCM1 二进制格式；页面底部和文件头 `credits` 均已标注来源与 MIT 许可 |
| meshoptimizer | 生成写实人体时减面（只在构建脚本里用） | npm | MIT | 不随包发布 |
| Open Letter Sounds（Purple Computer） | 自然拼读闯关，26 个美式基础字母音 | [固定版本 en-us/marin](https://github.com/purplecomputerorg/openlettersounds/tree/4f3263be3a961587d175f73b19553e3c07a016e5/sounds/en-us/marin) | [音频 CC0 1.0](https://github.com/purplecomputerorg/openlettersounds/blob/4f3263be3a961587d175f73b19553e3c07a016e5/sounds/LICENSE) | 来源为合成音；校验 `reviewed` 和 IPA，转单声道 MP3。没有使用该项目的参考录音。 |
| Kokoro-82M v1.0（hexgrad） | 自然拼读的组合音、整词、地标与英文对话 | [模型卡](https://huggingface.co/hexgrad/Kokoro-82M)、[ONNX 量化版](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX)、npm `kokoro-js@1.2.1` | Apache-2.0 | 仅构建时在本机合成，每个对话角色固定一个音色。组合音指定音素，单词和整句各自独立合成。调峰值、裁静音后转成 44.1 kHz MP3。再用 Whisper base.en（OpenAI，Apache-2.0，只在本机验收，不分发）听写这段 MP3；被听成别的词，就换音色、语速、指定音标，或把同一个词连念两遍。已缓存的录音再次打包前也会按 MP3 重新听写，不合格就重录。小程序只分发示范音，不分发模型、推理工具或第三方课程。 |
| three.js r162 | 「3D 太阳系」「3D 几何体」「3D 人体器官」「3D 细胞结构」3D 渲染 | npm `three` | MIT | 各 3D 分包的 `vendor/three.js` 保留了文件头的版权声明，不要删 |
| dayjs、vue、pinia、uni-app | 运行时 | npm | MIT / Apache-2.0 | — |

## 项目自己画或自己写的

这些没有第三方版权，但要保证以后改动时不混进别人的东西：

- `src/static/icons/`：`scripts/render-icons.mjs` 里手写的 SVG 路径。
- 自然拼读的开放小镇冒险：`src/subphonics/town.ts`、`map.ts`、`trail.ts`、`sprites.ts` 中的探索标记、主题招牌、伙伴、围栏、灯、小屋、风车和领奖台等为项目原创像素画，代码实时绘制。按人教版 PEP（三年级起点）公开目录中的单元主题编排，任务、情境和台词自编，不使用教材插图、原文或配套录音。
- 「自然拼读闯关」的小镇、邮差、兔子和 48 枚物品邮票是 `src/subphonics/town.ts`、`sprites.ts` 手写的像素画，词表、规则说明和对话为项目原创，工具箱图标与分享图用项目脚本自绘。语音示范来源见上表，由 `scripts/build-phonics-audio.mjs` 生成 `cloud-storage/phonics/` 下的语音包。跳跃、挥开、冲刺、吹哨、捡道具、开宝箱、种菜收成等短音效由 `src/subphonics/tune.ts` 用代码现场合成，没有循环背景音，也没有现成曲库或音频文件。
- `src/static/tools/`、`cloud-storage/share/`、`src/static/share-cover.jpg`：`render-tool-icons.mjs`、`render-share-covers.mjs`、`render-share-cover.mjs` 生成，文字用思源黑体。
- `src/static/logo-u.svg`、`src/static/brand/yimu-logo.svg`：本项目品牌标识，源文件在 `docs/prd/UI/`。
- 「3D 太阳系」的星球表面：`src/subsolar/textures.ts` 用着色器现场生成，没有贴图文件；天体讲解文字为本项目原创，数字取自公开天文常数。
- 「3D 几何体」：几何体的顶点由代码算出（`src/subcube/solids.ts`），面上的字和颜色由 `src/subcube/textures.ts` 在画布上现场画，没有贴图文件；知识点和题目为本项目原创，参考网站只借鉴了交互方式。
- 「单位换算」：天平、砝码、尺子、量杯、物品小图标都是 `src/subpages/units/art.ts` 里手写的 SVG（运行时转成 data URI，没有图片文件），天平和刻度用 view + CSS 画；工具箱图标 `static/tools/units.png` 和分享图 `cloud-storage/share/units.jpg` 由 `scripts/render-tool-icons.mjs`、`scripts/render-share-covers.mjs` 生成；物品重量、长度等常识数据和题目为本项目原创。
- 「3D 人体器官」：写实人体用上表的 BodyParts3D 和 HuBMAP 肺；下载不到时退回的简化人体由 `src/subbody/procedural.ts` 用代码生成（球体变形、管道、车削体），器官位置和形状按常识自己摆，没有描摹任何图谱或参考网站的模型。食物旅行、呼吸、血液循环的路线由 `scripts/build-body-model.mjs` 从网格算出。讲解文字、演示文案为本项目原创；工具箱图标 `static/tools/body.png` 和分享图 `cloud-storage/share/body.jpg` 由 `scripts/render-tool-icons.mjs`、`scripts/render-share-covers.mjs` 生成。
- 「3D 细胞结构」：动物细胞、植物细胞、蓝细菌、神经元模型来自上表 MIT 开源的 Cell Atelier；T4 噬菌体、冠状病毒、DNA 双螺旋、RNA 单链模型由 `scripts/build-cell-models.mjs` 用几何算法程序化生成并打包为 `cloud-storage/cell/*.bin`；离线或下载失败时由 `src/subcell/procedural.ts` 代码生成兜底模型。初高中生物学知识点讲解与对照表为本项目原创；工具箱图标 `static/tools/cell.png` 和分享图 `cloud-storage/share/cell.jpg` 由 `scripts/render-tool-icons.mjs`、`scripts/render-share-covers.mjs` 生成。
- 「逻辑思维」：青蛙、河岸、船、人物、灯、水管、鸡、兔、天平、箱子、方块、连线、跳子、火柴、拼板、桥、滚珠、摩天楼、马步、皇后、破译、点灯、骨牌、齿轮、围栏、扫雷、密码盘，都是页面画布里用代码画的，没有图片素材，局面和线索为本项目原创。工具箱图标 `static/tools/logic.png` 和分享图 `cloud-storage/share/logic.jpg` 由 `scripts/render-tool-icons.mjs`、`scripts/render-share-covers.mjs` 生成。
- 「拼音听写」：嘴形、前后鼻音、声调曲线是 `src/subpinyin/art.ts` 里手写的 SVG，b d p q、声调小球、田字格和四线格用 view + CSS 画，打印题用画布现场画；儿歌口诀、拼写规则说明、题目和示例词为本项目原创，按小学拼音教学的公共知识点整理，没有照抄教材原文。工具箱图标 `static/tools/pinyin.png` 和分享图 `cloud-storage/share/pinyin.jpg` 由 `scripts/render-tool-icons.mjs`、`scripts/render-share-covers.mjs` 生成。
- 页面文字：小程序运行时用手机系统字体显示，不随包带字体文件。

## 待确认

- `src/static/user_icon.jpg`（孩子头像四宫格雪碧图，网页端对应 `apps/web/src/assets/user_icon.png`）：仓库里没有记录来源。请确认是自己绘制、AI 生成后有商用权，或购买了授权；确认不了就换成自绘或可商用的头像，并在上表补一行。
