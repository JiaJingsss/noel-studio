# 素材与许可

仓库根目录的 [MIT 许可](LICENSE) 适用于本项目的原创代码。第三方组件、字体与模型沿用上游的许可。网页「使用指南」中的素材与许可说明也会随互动贺卡一起打包。

## 运行库与模型

| 组件 | 在项目中的位置 | 许可与来源 |
| --- | --- | --- |
| mp4-muxer 5.2.2 | `vendor/mp4-muxer.js` | [原始项目](https://github.com/Vanilagy/mp4-muxer) · [MIT](licenses/mp4-muxer.txt) |
| MediaPipe Tasks Vision 0.10.14 | `assets/vision.json` | [MediaPipe](https://github.com/google-ai-edge/mediapipe) · [Apache 2.0 及附带声明](licenses/mediapipe.txt) |
| MediaPipe Hand Landmarker | `assets/handModel.bin` | [模型说明](https://huggingface.co/litert-community/MediaPipe-HandLandmarker-Full) · [Apache 2.0](licenses/mediapipe.txt) |
| MediaPipe MagicTouch | `assets/cutModel.bin` | [模型卡](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MagicTouch.pdf) · [Apache 2.0](licenses/mediapipe.txt) |

模型以 gzip 压缩保存。视觉运行库的 JavaScript、ES 模块和 WebAssembly 分别经过 gzip 与 Base64 编码后存入 JSON。以下是解压后文件的 SHA-256，便于核对版本。

| 原始文件 | SHA-256 |
| --- | --- |
| [hand_landmarker.task](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task) | `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1` |
| [magic_touch.tflite](https://storage.googleapis.com/mediapipe-models/interactive_segmenter/magic_touch/float32/1/magic_touch.tflite) | `e24338a717c1b7ad8d159666677ef400babb7f33b8ad60c4d96db4ecf694cd25` |

## 字体

以下字体以 WOFF2 格式提供，采用 SIL Open Font License 1.1。每个字体的版权声明及许可全文见下表。

| 字体 | 项目文件 | 许可 |
| --- | --- | --- |
| [Great Vibes](https://github.com/google/fonts/tree/main/ofl/greatvibes) | `src/inline/Vibes.woff2` | [OFL](licenses/fonts/greatvibes.txt) |
| [Caveat](https://github.com/google/fonts/tree/main/ofl/caveat) | `src/inline/Caveat.woff2` | [OFL](licenses/fonts/caveat.txt) |
| [LXGW Marker Gothic](https://github.com/google/fonts/tree/main/ofl/lxgwmarkergothic) | `assets/type-Marker.woff2` | [OFL](licenses/fonts/lxgwmarkergothic.txt) |
| [ZCOOL KuaiLe](https://github.com/google/fonts/tree/main/ofl/zcoolkuaile) | `assets/type-Happy.woff2` | [OFL](licenses/fonts/zcoolkuaile.txt) |
| [ZCOOL QingKe HuangYou](https://github.com/google/fonts/tree/main/ofl/zcoolqingkehuangyou) | `assets/type-Butter.woff2` | [OFL](licenses/fonts/zcoolqingkehuangyou.txt) |
| [Long Cang](https://github.com/google/fonts/tree/main/ofl/longcang) | `assets/type-Cang.woff2` | [OFL](licenses/fonts/longcang.txt) |
| [Zhi Mang Xing](https://github.com/google/fonts/tree/main/ofl/zhimangxing) | `assets/type-Mang.woff2` | [OFL](licenses/fonts/zhimangxing.txt) |
| [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) | `assets/type-Shan.woff2` | [OFL](licenses/fonts/mashanzheng.txt) |

## 美术与音乐

冬夜背景和礼物贴纸由图像生成工具制作，原始描述保存在 [art-prompts.txt](src/inline/art-prompts.txt)。五首内置 MP3 来自项目的 [配乐合成脚本](scripts/compose.py)，八音盒旋律在浏览器中合成。用户自行导入的照片、音频和创作内容不属于本仓库。
