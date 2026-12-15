# My GFF Talk

在 output/ 中双击最新生成的 slides-时间戳.html，即可用 Chrome 离线放映。复制这一个文件即可带走讲稿、字体、演讲备注和完整模拟。My-GFF-Talk.html 保留初版内容。

## 排练

- 用左右键逐步展开，用上下键整页切换。F 全屏，O 总览，S 开演讲者窗口。
- 第 1–4 页播放动画时，P 暂停或继续，R 从头重播。在第 2 页的热图上按 R，会返回动画并重播。绘图模式下 R 仍选矩形工具。第 5 页起保留原操作。
- 第 1 页默认自动播放一次。0–3 秒旋转 45°，3–4 秒放入半透明圆盘。4–10 秒观察圆盘上深蓝色的负值簇破碎、消失，读数为盘内仍低于零的格点数。10–20 秒视角逐渐放低，接着显示当前样本的盘内外空间平均高度。每步在全域内部格点中均匀有放回选一点做热浴，只有盘内截断。播放逐渐加快，最终每个内部格点平均更新 512 次。点击图形暂停或继续，拖动进度条可以定位，回转箭头重播。系统开启减少动态效果时需手动播放。
- 第 2 页展示 N = 128、种子 222 的无约束场，30 秒转一圈。拖动可接管旋转，Reset 恢复视角，Heatmap 切换到俯视图，3D view 返回。
- 第 3 页固定蓝色区域，依次显示 N = 8、16、32、64 时的格点。点数字可以停在相应的尺度，右侧按钮可暂停、继续或重播。
- 第 4 页沿用 N = 64 的格点。12 秒动画先放入橙色硬墙，再转到斜视图。红色标出盘内穿墙的部分。示意曲面抬升后，指向左侧仍低于零的盘外谷底。图下可暂停、拖动或重播。按一次右方向键，只有右侧文字切换到内部点的条件均值问题，左图保持当前播放状态。开启减少动态效果时默认显示末帧。
- 第 5 页取 N = 256。点 Replay，看固定样本在圆盘内的最低点升至零。New sample 可切换随机种子。
- 第 5 页可用 D 切换明暗。Full simulation 在新标签页打开你提供的中文原版，进入机制场景。完整模拟参数独立，默认 N 为 512，方形墙。若要对应幻灯片，把 N 改为 256，选择圆盘，将种子设为 7。主讲稿中第 5 页使用恰好消除负值的抬升量作为滑块终点。演讲者窗口与观众窗口同步幻灯片内的控件，独立标签页需在投影屏上操作。
- 第 9 页拖动半径，看单位抬升的容量如何随墙的大小变化。滑块获得键盘焦点后，按 Esc 返回翻页。

## 修改讲稿

以后新增的动画默认支持 P 暂停或继续、R 重播。组件在 setup 中调用 `useAnimationKeys(live, toggle, replay)`（来自 `lib/animation.js`），复用播放控件的操作。`live` 只在当前放映页和对应的演讲者视图为真。按组件接入，调换页序不影响快捷键。

只需在这个目录里编辑 slides.md，备注放在每页末尾的 HTML 注释中。使用 pnpm dev 本地预览。修改完运行 pnpm offline，新的 HTML 保存到 output/，文件名含时间戳。My-GFF-Talk.html 是第一次交付的版本，构建命令会保留旧稿。

starter.md 是空白骨架。gff.md、examples/gff/slides.md 和 walk.md 是继承的母模板示例，和主演示文稿分开。主稿直接使用 examples/gff 下的曲面、热图、域示意图和径向容量组件。请保留这些文件。

## 讲稿依据

数学陈述采用工作区 paper/entropyrepulsion_new.tex。英文顺序参考 Oren Louidor 的 Entropic Repulsion - Talk.html 第 3–8、25–30 页。主稿取舍如下。

| 页码 | 讲述重点 | 论文定位 |
| --- | --- | --- |
| 1–7 | 从条件分布和固定样本的区别引出排斥高度 | eq:intro-green、eq:center_max、thm:Repulsion-height |
| 8–11 | 容量、极小值右尾与硬墙概率 | eq:cap-continuum、thm:HW-prob、cor:HW-11g |
| 12–16 | 平衡平均、同心圆盘上的递推与 log-star 下界 | eq:intro-decomp-VN、lem:equilibrium-average-concentration、prop:lower-bnd-ball、eq:h-iteration、eq-h-recursion、eq:low-bnd-all-point |

这里采用论文中更强的 log-star 下界以及偏移参数 t。最后部分是证明思路，省略调和余项的集中估计证明和上界证明。树模型、整个区域和 L-内部的完整尾估计没有展开。第 16 页末句是供讨论的问题。

## 数值演示源文件

simulation/engine.js 取自所提供模拟的 src/engine.js，改用 ES module 并导出原有的单点更新函数 heatBath。simulation/opening.js 负责封面随机选点、播放节奏和负值投影。components/LatticeApproximation.vue 绘制第 3 页的格点。simulation/frames.js 准备第 5 页演示帧，components/GffLab.vue 和 components/FieldSlice.vue 负责投影交互。simulation/demo.html 是原 dist/gff-entropic-repulsion.html 的独立副本，场高度和穿墙点已改用讲稿配色，放映时会移除原网页外部字体请求。数值设置与检查见 FIGURES.md。
