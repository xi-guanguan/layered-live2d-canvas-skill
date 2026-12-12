---
name: layered-live2d-canvas
description: Use when creating a transparent, layered 2D character for Nano Banana 3 and driving it with a zero-dependency Canvas rig.
---
# Layered Live2D Canvas

把角色拆成透明底、可独立开关的 SVG/PNG 图层，并用 `driver/live2d_rig.js` 在 Canvas 中驱动眼球、呼吸、眨眼、口型和 14 个预设状态。先阅读 [references/part-decomposition.md](references/part-decomposition.md) 设计拆件，再按 `manifest.example.json` 建立映射。

## 工作顺序

1. 先确定角色的画布尺寸、头部支点、眼睛中心线、嘴部中心线和手臂关节坐标。
2. 用 Nano Banana 3 的 Canvas Lock 提示词生成透明底拆件。每个部件保留相同画布尺寸、相同注册点和可复现的命名。
3. 把导出的文件映射进 `layers`、`base`、`eyes`、`mouths`、`arms`、`presets` 和 `rig`，按 README 接入调试台再验证。
4. 先检查眼白与虹膜遮罩、缺臂身体与动作手臂组合，再检查拆件爆炸视图中的切口、部件位置和关节标记是否对齐。

## 硬约束

- 所有角色素材都必须是透明底，不能把背景、阴影底板或文字烧进图层。
- 眼白 `sclera` 与虹膜 `iris` 分离。虹膜必须在眼白区域内移动，不能依赖整张脸裁切。
- 动作手臂必须使用缺臂身体图层组合。动作手臂不可覆盖完整身体，否则会在肩膀处穿帮。
- 至少提供 `closed`、`open`、`smirk`、`o` 四种嘴型，并单独映射配饰层。
- 所有部件保持同尺寸画布。禁止导出后裁边、改变锚点或混用不同缩放比例。
- 运行时只使用零依赖浏览器 API。驱动不依赖框架、构建工具或远程资源。

## Prompt 模板

```text
Nano Banana 3 Canvas Lock。生成一个正面、居中、完整可见的角色拆件，透明背景，画布 {WIDTH}x{HEIGHT}，与参考角色严格保持同一构图、比例、透视、颜色和注册点。只绘制 {PART_NAME}，其余区域完全透明，不要背景、文字、阴影底板、水印或额外部件。保留与原角色一致的外轮廓和遮挡关系，输出适合逐层 Canvas 合成的平面素材。

部件要求：{PART_SPEC}
锚点要求：头部支点 {HEAD_PIVOT}，眼睛中心线 {EYE_LINE}，嘴部中心线 {MOUTH_LINE}，肩/肘关节 {JOINTS}。保持画布边界和坐标系不变。
```

透明底和拆件细节见 [references/part-decomposition.md](references/part-decomposition.md)。
