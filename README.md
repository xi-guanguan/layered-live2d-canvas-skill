# Layered Live2D Canvas Skill

一个可直接发布到 GitHub 的通用模板，用透明底分层素材和零依赖 Canvas 驱动实现轻量 2D 角色预览。仓库只包含 Skill、拆件提示词、通用 JS/CSS 驱动、示例 manifest 和离线调试台，不包含具体角色立绘或个人资料。

## 适用边界与常见场景

适合透明底的平面角色、表情切换、眼球跟随、简单呼吸、眨眼、口型和状态预览。典型用法包括：
- **视频虚拟主持**：接入网页渲染管线（如 OpenFilm / Remotion），视线自动锁定画面重点卡片；
- **轻量直播皮套**：浏览器打开离线页面挂进 OBS 浏览器源即可使用；
- **AI 桌宠（桌面宠物）**：套入 Electron / Tauri 等透明无边框窗口，实现盯鼠标转眼、状态切换的轻量桌宠。

它面向图层合成与调试，不提供商业 VTB 级别的完整 Live2D 网格参数变形、物理模拟或音频识别管线。

## 3 步快速上手

1. 双击 `inspector/index.html`。移动鼠标观察跟眼，切换 14 套预设，用图层勾选、单独查看和爆炸视图检查每个部件。
2. 按 `skill/SKILL.md` 和拆件规范生成自己的透明底部件。复制 `manifest.example.json`，按素材修改路径、图层组合和关节坐标。示例路径是命名占位，内置演示使用 HTML 中的 SVG 图层。
3. 在自己的页面引入驱动，传入修改后的 manifest 对象。资源路径相对于页面解析。若要用调试台检查自制素材，替换调试台内嵌的 `manifest` 对象，并将 `shapes` 设为 `{}`，让页面从 `layers` 加载素材。

```html
<link rel="stylesheet" href="driver/live2d_rig.css">
<div class="layered-rig"><canvas></canvas><span class="rig-effect" hidden></span></div>
<script src="driver/live2d_rig.js"></script>
<script>
  // manifest 为调用方提供的配置对象。
  async function startRig(manifest) {
    const rig = LayeredRig.mount(document.querySelector('.layered-rig'), manifest);
    await rig.ready;
    let start;
    function render(now) {
      start ??= now;
      rig.frame((now - start) / 1000, manifest.default, { speaking: true });
      requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
  }
</script>
```

`frame` 接收秒数、预设键和可选参数。指针输入可映射为 `gazeX`、`gazeY`（−1 到 1）。`speaking` 驱动节奏口型，也可逐帧传入 `mouth` 接真实口型事件。`frame` 返回当前可见图层键。

## 目录结构

```text
driver/                       通用零依赖 Canvas 驱动
inspector/index.html          双击即开的离线调试台
skill/SKILL.md                Skill 入口
skill/references/             拆件规范与 Prompt 模板
manifest.example.json         图层、姿态和关节映射示例
LICENSE                       MIT 协议
```

## 致谢

- 特别感谢 B 站 UP 主 **@云诺羲**（[BV1j3krzNEUg](https://www.bilibili.com/video/BV1j3krzNEUg)）提供的 SVG 平替 Spine 提示词与骨骼思路；
- 感谢 [Misakago/langcore-live2d-studio](https://github.com/Misakago/langcore-live2d-studio) 提供的 Nano Banana 3 多层拆件参考；
- 感谢 B 站 UP 主 **@凡锐孚**（[BV1KNCYzcEuF](https://www.bilibili.com/video/BV1KNCYzcEuF)）与 **@UP进化论**（[BV1BynH65EzX](https://www.bilibili.com/video/BV1BynH65EzX)）的透明图层拆分与 SVG 分层灵感。

## 协议

本项目采用 MIT License，详见 `LICENSE`。
