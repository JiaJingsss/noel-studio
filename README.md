# Noël Studio · 圣诞树工坊

把想说的话藏进圣诞树。挑一棵树，挂上照片，写一封信，再把它做成可以点开的互动贺卡，或配上音乐导出视频。

**[打开在线编辑器](https://gicp.fun/s/ot41qc)** · [本地运行](#本地运行) · [修改与部署](#修改与部署) · [素材与许可](THIRD_PARTY_NOTICES.md)

![Noël Studio 中文编辑器，左侧预览星光粒子树，右侧可选树形、背景与配色](docs/editor.jpg)

## 做一张贺卡

1. 从星光粒子、常青松枝、丝带和串灯里选一棵树。可以调整树顶、颜色、光效和开场动画。
2. 在「挂件」里添加照片和文字，在「贺卡」里写下收件人、正文和落款。选好配乐后，点「演示」观看圣诞树散成星海，照片和挂件沿圆环转动，依次展示后再聚回树上。
3. 在「光效 → 星海」里调整「星海粒子」。默认值为 100%，调到 0% 会保留基础星光，最高可调到 180%。点「星海」可以拖动圆环、轻点相框或挂件。
4. 点「生成视频」保存互动贺卡或导出视频。自动生成默认开启「先进入 3D 环绕星海，再逐个展开」，也可以关闭它，直接展示树上的惊喜。

| 作品 | 默认输出 | 操作提示 |
| --- | --- | --- |
| 互动 HTML | 保留可点击的挂件、信件与动画 | 可离线打开，也可回到首页选择「导入互动贺卡」继续编辑 |
| 竖屏视频 | 1080 × 1920 | 先点「预览竖屏 9:16」检查祝福和结尾卡片，可调整贺卡停留时间 |
| 横屏视频 | 1920 × 1080 | 可自动生成，也可录制自己的操作 |
| 方形视频 | 1440 × 1440 | 适合方形动态 |

「视频清晰度」默认选中「全高清」，适合保留照片、手写字和星光的细节。全高清视频通常需要更长的生成时间和更多存储空间。选择「小文件」可以导出 720 × 1280 竖屏、1280 × 720 横屏或 960 × 960 方形视频。

视频会优先尝试 MP4，根据设备的编码能力也可能输出 WebM。手机上可用「下载」或「打开视频」，支持文件分享的浏览器还会显示「保存或分享」。应用内浏览器可能限制下载，建议制作前就用系统浏览器打开。

**保存与隐私**　编辑和视频生成都在浏览器中完成，照片、配乐和信件不会由编辑器上传到服务器。手势控制需要摄像头权限。发出去的互动 HTML 包含作品用到的素材，开启音乐时还包含所选的完整音频。关闭或刷新网页前请先保存作品。

## 本地运行

仓库包含可直接运行的 `index.html` 和 `assets/`。安装 Python 3 后，在终端运行以下命令。

```sh
git clone https://github.com/JiaJingsss/noel-studio.git
cd noel-studio
python -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 [http://127.0.0.1:8000](http://127.0.0.1:8000)。部分系统需要把 `python` 换成 `python3` 或 `py`。编辑器会按需加载字体、音乐和模型，请通过本地服务器访问。部署给手机时建议使用 HTTPS。

## 修改与部署

修改 `src/` 中的源码。构建脚本使用 Python 标准库，无需安装前端依赖。根目录的 `index.html` 由脚本生成，提交源码改动时请一起更新。

```sh
python scripts/build.py
python scripts/build.py --check
python scripts/build.py --zip
```

- 第一条命令把样式、JavaScript、内嵌素材和许可说明写入 `index.html`。
- 第二条命令检查源码与页面是否一致，并校验资源文件、模型及 WebAssembly 包。
- 第三条命令生成 `dist/noel-studio.zip`。将压缩包内的 `index.html` 与 `assets/` 放在静态网站根目录即可。

默认构建只包含项目自带的配乐。维护者在本地备齐 `assets/music-yuanYuChou.mp3` 和 `assets/music-brokenHeart.mp3` 后，可用 `python scripts/build.py --site-music` 另存带这两首配乐的 `dist/noel-studio-music.zip`。两份音频均不随源码分发。

### 源码导航

| 位置 | 内容 |
| --- | --- |
| [src/index.html](src/index.html) · [src/styles.css](src/styles.css) | 页面结构和响应式布局 |
| [src/core](src/core) | 编辑器与贺卡共用的绘图、动画、手势、音乐和中英文界面 |
| [src/editor](src/editor) | 编辑面板、抠图、贺卡导入、导出与视频保存 |
| [src/bundles.json](src/bundles.json) | 脚本拼接顺序。新增脚本时在对应列表中登记 |
| [src/inline](src/inline) · [assets](assets) | 内嵌素材与按需加载的静态文件 |
| [scripts/compose.py](scripts/compose.py) | 可选的配乐合成工具。安装 NumPy、SciPy 和 FFmpeg 后运行，输出到 `dist/music/` |

改动导出功能后，建议用一段较长的中文祝福测试竖屏预览，下载视频并确认能播放，再把导出的互动贺卡重新导入编辑器。

## License

Noël Studio is a bilingual, browser-based Christmas tree editor for interactive cards and videos. Serve the repository root with a static HTTP server, or run `python scripts/build.py --zip` to build a standalone web deployment.

项目原创代码采用 [MIT 许可](LICENSE)。第三方代码、模型和字体保留各自的许可，详见 [素材与许可](THIRD_PARTY_NOTICES.md)。
