# My GFF Talk

当前主稿是根目录的 [slides.md](slides.md)，共 26 页，依据 12 月 25 日版论文。请直接编辑这份主稿。操作说明、时间表和导出文件见[排练指南](REHEARSAL.md)，改了哪些页、依据论文哪些行，见 [CHECKS.md](CHECKS.md) 的第一节。

[第一节](http://localhost:3147/#/2)介绍模型和问题，第 2–12 页沿用 24 页版，只在第 3 页和第 5 页补了物理背景。[第 1 页](http://localhost:3147/#/1)的开场动画最近一次修改是 12 月 29 日，画法和检查见 [FIGURES.md](FIGURES.md) 与 [CHECKS.md](CHECKS.md)。[第二节](http://localhost:3147/#/12)给出主要结果：[第 13 页](http://localhost:3147/#/13?clicks=1)是定理 1 (i)，[第 14 页](http://localhost:3147/#/14?clicks=2)是定理 1 (ii)，[第 15 页](http://localhost:3147/#/15)把它和树对比。[第三节](http://localhost:3147/#/16)讨论硬墙的代价，证明思路在[第 20 页](http://localhost:3147/#/20)和[第 21 页](http://localhost:3147/#/21)。[第四节](http://localhost:3147/#/22)先证墙内每一点的下界，再用[第 25 页](http://localhost:3147/#/25)处理边沿附近和盘外。

在项目根目录运行 `pnpm dev --port 3147` 打开[本地预览](http://localhost:3147/)。用 `pnpm check` 检查数学计算，`pnpm offline` 生成离线放映文件，`pnpm notes` 生成英文提词页。

[20 分钟版](slides-20min.md)共 17 页，另有 3 个不编号的 section 页。第 1–13 页的画面与主稿第 1–15 页相同。第 14–16 页用 4 分半钟讲论文 §1.3 的正交分解、余场代价和内部下界的递推，第 17 页总结。用 `pnpm dev:20min` 打开[本地预览](http://localhost:3148/)，离线文件、中文讲稿和时间表见[排练指南](REHEARSAL.md#20-分钟版)。

---

以下为[替换前的讲稿](slides-before-second-order.md)的原始说明，页码和操作仅对应旧版。

在 output/ 中双击最新生成的 slides-时间戳.html，即可用 Chrome 离线放映。复制这一个文件即可带走讲稿、字体、演讲备注和页内动画。My-GFF-Talk.html 保留初版内容。

## 排练

- 用左右键逐步展开，用上下键整页切换。F 全屏，O 总览，S 开演讲者窗口。
- 第 1、2、4、5 页和第 7 页播放动画时，P 暂停或继续，R 从头重播。在第 2 页的热图上按 R，会返回动画并重播。绘图模式下 R 仍选矩形工具。
- 第 1 页进入时停在自由场，点一下图形才开始播放：动画走 19 秒，之后一直从墙下方仰视，每 30 秒慢转一圈，不会从头循环。画面按透视绘制，开头仰角 45°，一个角对着观众。0.5–1.5 秒从下方放入零高度的圆盘，只有曲面低于圆盘的地方才露出绿色。1.5–7.5 秒观察圆盘上绿色的负值簇破碎、消失，点变少时颜色加深，读数为盘内仍低于零的格点数。8.5 秒起改为显示当前样本的盘内外空间平均高度。12 秒时场停住，之后只有镜头在动：12–14 秒转约 52°，让一条边正对观众，14–16 秒降到侧视，停到 17 秒，再用 2 秒沉到墙下方 30°，透过圆盘仰视。转动时圆盘边线外侧会淡入一圈短刻度，跟着曲面一起转，转完淡出，末尾慢转时一直显示。每步在全域内部格点中均匀有放回选一点做热浴，只有盘内截断。播放逐渐加快，最终每个内部格点平均更新 512 次。点击图形暂停或继续，左右拖动图形转动曲面，上下拖动改变仰角。拖动进度条可以定位，回转箭头重播并恢复视角。旧版与主稿共用这个动画，旧版用种子 2026，主稿用种子 340。
- 第 2 页展示 N = 128、种子 222 的无约束场，30 秒转一圈。拖动可接管旋转，Reset 恢复视角，Heatmap 切换到俯视图，3D view 返回。
- 第 3 页进入时只有蓝色区域，按一次右方向键后区域不动，显示 N = 8 时的格点，再按两次依次换成 N = 16 和 32。点图形也会前进一步，点数字直接跳到相应的尺度。
- 第 4 页沿用第 3 页的格点。橙色圆盘画完后，右侧同时出现红蓝两条说明，停在俯视图。第一次按右方向键显示条件事件及公式。第二次按键后，镜头直接降至 6° 仰角，显示完整曲面，再淡化盘外部分。蓝点标出盘外一处负值。两段动画均可暂停、拖动或重播，开启减少动态效果时各段直接显示末帧。
- 第 5 页同时播放三组热浴模拟。开始时聚焦左图，点击图形区域或按右方向键依次聚焦中图、右图、中右两图。三图同步循环，每轮 30 秒。切换焦点不会重播。可暂停、拖动进度条，点击倍速在 1×、0.5× 和 0.25× 之间切换。蓝色虚线标记固定的盘内空间平均高度，橙色圆盘表示零高度的硬墙，红色标出穿墙部分。
- 第 6 页用文字和公式提出排斥高度问题。
- 第 7 页先标出自由场在圆盘上的最低点。第一次按右方向键显示极小值公式和 $m_N$ 的定义，第二次将同一个样本在圆盘上抬高 $m_N$，并提出对排斥高度的猜想。开启减少动态效果时直接显示末帧。
- 第 8 页固定显示定理 1。第一次按右方向键，定理下方的 $\log^\star N$ 定义换成二阶极限，第二次显示结论。按左方向键可逐步返回。
- 第 10 页拖动半径，看单位抬升的容量如何随墙的大小变化。滑块获得键盘焦点后，按 Esc 返回翻页。

两个版本都可以按 `L` 打开或关闭激光笔。在讲者窗口移动鼠标，红点同步到放映窗口。

## 修改讲稿

以后新增的动画默认支持 P 暂停或继续、R 重播。组件在 setup 中调用 `useAnimationKeys(live, toggle, replay)`（来自 `lib/animation.js`），复用播放控件的操作。`live` 只在当前放映页和对应的演讲者视图为真。按组件接入，调换页序不影响快捷键。

只需在这个目录里编辑 slides.md，备注放在每页末尾的 HTML 注释中。使用 pnpm dev 本地预览。修改完运行 pnpm offline，新的 HTML 保存到 output/，文件名含时间戳。My-GFF-Talk.html 是第一次交付的版本，构建命令会保留旧稿。

starter.md 是空白骨架。gff.md、examples/gff/slides.md 和 walk.md 是继承的母模板示例，和主演示文稿分开。主稿直接使用 examples/gff 下的曲面、热图、域示意图和径向容量组件。请保留这些文件。

## 讲稿依据

数学陈述采用工作区 paper/entropyrepulsion_new.tex。英文顺序参考 Oren Louidor 的 Entropic Repulsion - Talk.html 第 3–8、25–30 页。主稿取舍如下。

| 页码 | 讲述重点 | 论文定位 |
| --- | --- | --- |
| 1–8 | 从硬墙约束和能量、熵的权衡引出排斥高度 | eq:intro-green、eq:center_max、thm:Repulsion-height |
| 9–12 | 容量、极小值右尾与硬墙概率 | eq:cap-continuum、thm:HW-prob、cor:HW-11g |
| 13–17 | 平衡平均、同心圆盘上的递推与 log-star 下界 | eq:intro-decomp-VN、lem:equilibrium-average-concentration、prop:lower-bnd-ball、eq:h-iteration、eq-h-recursion、eq:low-bnd-all-point |

这里采用论文中更强的 log-star 下界以及偏移参数 t。最后部分是证明思路，省略调和余项的集中估计证明和上界证明。树模型、整个区域和 L-内部的完整尾估计没有展开。第 17 页末句是供讨论的问题。

## 数值演示源文件

simulation/engine.js 取自所提供模拟的 src/engine.js，改用 ES module 并导出原有的单点更新函数 heatBath。simulation/opening.js 负责封面随机选点、播放节奏、镜头和负值投影，封面的圆盘由 simulation/surface.js 与曲面一起按透视绘制。components/LatticeApproximation.vue 绘制第 3 页的格点。第 5 页由 components/HeatBathTriptych.vue 控制播放和焦点，simulation/triptych.js 生成轨迹，simulation/triptychSurface.js 绘制曲面。旧版单样本抬升演示保留在 components/MechanismScene.vue。simulation/mechanism.js 复用原网页的机制场景，simulation/mechanism.css 只调整内嵌版的排版。simulation/demo.html 是原 dist/gff-entropic-repulsion.html 的独立副本，场高度和穿墙点已改用讲稿配色，放映时会移除原网页外部字体请求。数值设置与检查见 FIGURES.md。
