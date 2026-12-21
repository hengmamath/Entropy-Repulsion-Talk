# Entropic repulsion · 50 分钟报告

[离线放映](output/slides-1797693411350.html)　·　[逐步英文讲稿](output/rehearsal-1797693411409.html)　·　[两张 A4 提示单](output/pdf/lectern-cues-free-valley.pdf)　·　[可编辑源稿](slides.md)

在此工作区可以直接打开[本地预览](http://localhost:3147/)。带去别的电脑放映只用复制第一个 HTML。它包含字体、动画、模拟、讲者视图和全部页内备注。排练页 HTML 也能单独离线打开。当前主文件是项目根目录的 [slides.md](slides.md)。旧稿已另存为 [slides-before-second-order.md](slides-before-second-order.md)。

## 现场操作

- 用 Chrome 双击离线文件后，按 `Home` 回到开头，`F` 全屏。按 `S` 打开讲者窗口。双屏时把原窗口放在投影上，**在讲者窗口里翻页和操作**。离线放映时 Slidev 只把讲者视图的页码变化发给观众视图。要关掉讲者窗口，先将鼠标移出幻灯区域，切回放映窗口后再翻页。若浏览器拦截弹窗，可以用主窗口配合手机上的英文提词页。
- `→` / `←` 逐步展开或返回，`↓` / `↑` 整页切换，`O` 总览，`End` 到结尾。原第 5 页从后页返回时恢复第一栏的焦点。本版有 20 页。预览中可直接进入 [Theorem 1](http://localhost:3147/#/8?clicks=2)、[Section I](http://localhost:3147/#/9)、[Section II](http://localhost:3147/#/13) 和 [Section III](http://localhost:3147/#/17)。
- 在带播放控件的画面用 `P` 暂停或继续，`R` 重播当前动作。拖动进度条可精确定位，键盘焦点还在控件上时按 `Esc` 再翻页。第 7 页起的新动画在系统开启“减少动态效果”时默认显示终点，仍能手动重播。第 14 页的分割滑块是手动参数。
- 演讲到第 20 页即可结束。有人追问上界时按 `U`，再按一次看估计，第三次回到结语。这两个讨论画面不占主讲时间。
- 英文提词页点击任意一行展开相应讲稿。页内 `Start` 表示刚进入，箭头后的数字是同页累计点击数。`Show full notes` 展开全文。纸质版仅保留每一步的时间和动作。

## 时间分配

| 主讲时间 | 页码 | 章节 | 讲述重点 |
| --- | --- | --- | --- |
| 00:00–14:50 | 1–8 | Introduction and Theorem 1 | 以自由场谷深为基准。内部单点的条件均值在二阶上仍与它一致。 |
| 14:50–23:50 | 9–12 | I. Measuring the common lift | 内部单点的高度有多少是整盘共有的？用能量定义共同抬升，再比较单点与边沿平衡平均。 |
| 23:50–37:30 | 13–16 | II. The cost of the hard wall | 少抬一部分后，余场付出什么代价？为什么边界层决定共同抬升的对数修正？ |
| 37:30–48:25 | 17–20 | III. Back to the bulk | 小盘如何补回共同抬升省下的高度？回看两个高度，留下下界误差能否有界的问题。 |
| 48:25–50:00 | | 预留 | 留给停顿、设备或提问。 |

主线有 **63 个放映状态**，含 20 个起始画面与 43 次页内展开。三个章首页各占 14 秒，已计入表中。它们均需手动翻页。每步的秒数见 [timing.mjs](scripts/timing.mjs)。这是排练预算，实际语速仍由主讲人决定。

## 第一遍排练

1. 第 5 页的三列都由我们指定盘内平均。到第 6 页，撤去这个人为设定，只留下硬墙。问完 “How can we tell?”，停一下再按一次右键，[并排展示两个期望](http://localhost:3147/#/6?clicks=1)。左边先固定内部一点，在全盘都非负的条件下读它的平均高度。右边撤去墙，在每份自由样本中找全盘最低点，取负后再做无条件平均。第 7 页从右边的量讲起，比较单点波动与全盘极值。请听众在镜头转动的 12 秒里跟随最低点的圆圈。点击曲面或按 `P` 可暂停和继续，`R` 从头重播。第一次展开时问最低点离零有几个单点标准差。第二次给出谷深的期望和方盒结果，注意图下的 −5.77 只是这份样本的最小值。[第三次展开](http://localhost:3147/#/7?clicks=3) 时，从中心化最大值的弱极限讲到极值点过程记录的位置、高度与聚簇。回到第 6 页的左式，问硬墙下内部单点的条件均值能否也匹配这两项。第 8 页在 Theorem 1 后再读同一对期望，它们在二阶上一致。请听众想想这是否意味着整盘共同上升了同样的高度。
2. 第 9 页开始第一章。五支等长箭头表示同一个单位抬升。第 10 页先看平台不动、能量下降，再从上方看两个不同的边沿权重。[第 11 页](http://localhost:3147/#/11) 四张曲面同步转动 16 秒，停稳后请听众沿圆圈读同一格点的四个高度。第三次展开前问听众四个数中哪些会变。点击后保留原探针位置，先读数，再视时间选 `Rim` → `Resample interior` → `Centre`。在任一曲面上拖动可同时转动四图，滑块调俯角。被遮挡的格点用虚线圈表示。切到 `Top view` 后可点选或拖动探针，`3D view` 保留所选格点。回转箭头恢复原样本和初始视角。
3. 第 12 页揭示边沿公式之前留几秒。第 13 页指出加权平均取在边沿上，方盒却在边沿以内。第 14 页沿着蓝线从右向左读，白点就是剩下的墙。第 15 页先固定目标，再锁定绿色的 1.00。缩小方盒能容纳更多盒子，也会让单盒测试变容易。五张小图停住时，提醒听众只根据局部场选点。
4. 第 16 页先猜平衡位置，再分别检验左右尾。第 17 页把刚才省下的高度当作小盘的新目标。第 18 页两次缩域要分开讲。第二次可以按 `R` 重播、`P` 在半途停住，让听众指出哪一圈变成下一步的场边界。第 19 页可点击表中任意一行重看。表格里带系数的四步与证明里普通迭代对数的步数要分清。

若时间紧，省去第 11 页的额外重抽，第 19 页中间两步连讲，保留第 15 页的条件化和第 18 页的随机目标。最后仍在两个高度的对照图上结束。

### 开场 100 秒的口语试讲

原封面的完整备注约 193 个英文词，逐字念会挤压看图的时间。下面这段可以直接试讲，时间点对应本次双窗排练。先开好讲者窗口。第一遍随画面指认，第二遍留时间让听众跟踪变化。

| 累计时间 | 动作 | 英文口语 |
| --- | --- | --- |
| 00:00 | `R` 重播 | Watch what happens when a wall meets this random surface. |
| 00:05 | `P` 暂停 | The disk is at height zero. Every dark blue dot marks a site below the wall. How could the surface get rid of all those dots? |
| 00:20 | `P` 继续 | Pick one site at a time. Redraw its height given its neighbours. Inside the disk, the new height must be nonnegative. |
| 00:35 | `P` 暂停 | The dots are gone. Look at the two averages. Why should anything change outside the disk? There is no wall there. |
| 00:53 | `R` 重播 | Follow the edge this time. A site just outside the disk can have a neighbour inside. A local update can carry the effect of the wall across that edge. |
| 01:13 | `P` 暂停 | This is one finite run. Now pick one point well inside the disk. Under the hard-wall condition, how high is that point on average? That is the question Maximilian Fels, Oren Louidor and I set out to answer. |

01:40 翻到第 2 页，从协方差和密度解释刚才的单点更新。用三个章首页校准进度。14:50 从内部一点转向共同抬升，23:50 看边沿内侧，37:30 回到中心点。46:25 进入结语。

## 编辑与复现

在本目录执行以下命令。现有工作区已经准备好依赖。新环境中请先在项目根目录运行 `pnpm install --frozen-lockfile`。本次使用 Node 26.8.2、pnpm 12.25.1、Slidev 53.2.1。

```sh
pnpm dev --port 3147
```

预览已在运行时无需重复启动。在另一个终端按需执行

```sh
pnpm check
pnpm offline
pnpm notes
```

- 主稿和 Slidev 英文备注在 [slides.md](slides.md)。章首页使用 [chapter.vue](layouts/chapter.vue) 和 [ChapterDisk.vue](components/ChapterDisk.vue)。正文使用 [inquiry.vue](layouts/inquiry.vue) 和 [inquiry.css](lib/inquiry.css)。图在 [components](components)，离散计算在 [simulation](simulation)，三维视角由 [diskCamera.js](lib/diskCamera.js) 控制，曲面绘制见 [diskView.js](simulation/diskView.js)，逐步动画时钟在 [cue.js](lib/cue.js)。
- 每次构建都生成新文件名。修改展开次数时同步调整 [timing.mjs](scripts/timing.mjs) 和 [cues.mjs](scripts/cues.mjs)。重新生成的提词页可直接打印 A4。最上面的文件链接指向本次交付版。
- 前五页和所用的原组件完整保留，页脚中的总页数随整稿改为 20。第 6 页的开场提问和展开后的比较都写在主稿备注中。论文在 `paper/`。旧稿可在根目录运行 `pnpm exec slidev slides-before-second-order.md --port 3148` 单独预览。
- [数学、图形和验收记录](CHECKS.md) 含原始文献、模拟含义、审查意见与验证范围。[第 18 页的外域比较](DISK-COMPARISON.md) 供作者核对，主讲时不用展开。
