# Entropic repulsion · 50 分钟报告

[离线放映](output/slides-1798577759751.html)　·　[逐步英文讲稿](output/rehearsal-1798577748479.html)　·　[两张 A4 提示单](output/pdf/lectern-cues-1798290575759.pdf)　·　[可编辑源稿](slides.md)　·　[20 分钟版](#20-分钟版)

在此工作区可以直接打开[本地预览](http://localhost:3147/)。带去别的电脑放映只用复制第一个 HTML。它包含字体、动画、模拟、讲者视图和全部页内备注。排练页 HTML 也能单独离线打开。当前主文件是项目根目录的 [slides.md](slides.md)。被替换的 24 页版文件备份在 [before-25-pages-20261225.zip](output/before-25-pages-20261225.zip)，六次修改开场动画之前的文件备份在 [before-opening-plan-3-20261225.zip](output/before-opening-plan-3-20261225.zip)、[before-opening-plan-4-20261226.zip](output/before-opening-plan-4-20261226.zip)、[before-opening-plan-7-20261226.zip](output/before-opening-plan-7-20261226.zip)、[before-opening-30s-20261226.zip](output/before-opening-30s-20261226.zip)、[before-opening-ticks-20261228.zip](output/before-opening-ticks-20261228.zip) 和 [before-opening-spin-20261229.zip](output/before-opening-spin-20261229.zip)，加物理背景之前的文件在 [before-physics-background-20261226.zip](output/before-physics-background-20261226.zip)。

## 现场操作

- 用 Chrome 双击离线文件后，按 `Home` 回到开头，`F` 全屏。按 `S` 打开讲者窗口。双屏时把原窗口放在投影上，**在讲者窗口里翻页和操作**。离线放映时 Slidev 只把讲者视图的页码变化发给观众视图。要关掉讲者窗口，先将鼠标移出幻灯区域，切回放映窗口后再翻页。若浏览器拦截弹窗，可以用主窗口配合手机上的英文提词页。
- `→` / `←` 逐步展开或返回，`↓` / `↑` 整页切换，`O` 总览，`End` 到结尾。第 6 页从后页返回时恢复第一栏的焦点。本版有 26 页。预览可直接进入 [Section I](http://localhost:3147/#/2)、[Section II](http://localhost:3147/#/12)、[Section III](http://localhost:3147/#/16) 和 [Section IV](http://localhost:3147/#/22)。
- 在带播放控件的画面用 `P` 暂停或继续，`R` 重播当前动作。拖动进度条可精确定位，键盘焦点还在控件上时按 `Esc` 再翻页。第 8 页起的逐步动画在系统开启“减少动态效果”时默认显示终点，仍能手动重播。第 19 页的分割滑块是手动参数。
- 按 `L` 打开激光笔，再按一次关闭，20 分钟版也一样。在讲者窗口里移动鼠标，红点同步到放映窗口，拖动、点击和翻页照常。切到别的窗口或打开画笔时，放映窗口上的红点会消失。画笔打开时 `L` 是画直线。键盘焦点还在进度条上时先按 `Esc`，`L` 才有反应。
- 第 1 页的曲面可以用鼠标拖动，播放和暂停时都行。左右拖是转动，向上拖是从更低处看，向下拖是从更高处看。只点一下仍是暂停或继续。按 `R` 恢复视角并重播。
- 封面进入时停在自由场，不会自动播放。开讲时点一下动画（按 `P` 或播放按钮也行），动画从头播放，右上角出现沙漏，从 00:00 开始计时。之后再点动画就是暂停或继续。没点动画就翻页时，从翻页那一刻开始计时。其他页的沙漏在页码左边，两个窗口显示同一个时间，章首页不显示。刷新或中途打开讲者窗口不影响计时。点一下沙漏就从 00:00 重新计时，两个窗口同步，不翻页。回到封面会停止计时，沙漏消失，等下一次点击或翻页。在封面点动画开始时，计时器和备注里的 reach 时间一致，沙漏上半部在 49:19 漏空，正是计划讲完的时刻。没点动画时不含封面的 1 分 40 秒，计时器比 reach 时间少 01:40，在 47:39 漏空。这些时刻由 [timing.mjs](scripts/timing.mjs) 算出。
- 第 26 页讲完后再按一次右键，图下的文字换成 “Thank you for your attention!”，图留在屏幕上。有人追问内部点的上界时按 `U`，再按一次看估计，第三次回到结语。这两个讨论画面不占主讲时间。
- 英文提词页点击任意一行展开相应讲稿。页内 `Start` 表示刚进入，箭头后的数字是同页累计点击数。`Show full notes` 展开全文。纸质版仅保留每一步的时间和动作。

## 时间分配

| 主讲时间 | 页码 | 章节 | 讲述重点 |
| --- | --- | --- | --- |
| 00:00–01:40 | 1 | Opening | 从一段硬墙模拟引出问题。 |
| 01:40–14:10 | 2–11 | I. The model and the question | 以自由场谷深为基准，比较二维、高维和二叉树。以树对平面的预测收尾。 |
| 14:10–17:52 | 12–15 | II. The main results | 先看二维内部没有树那样的二阶缺口，再把观测点移到边沿，看到和树一样的缺口。 |
| 17:52–35:44 | 16–21 | III. The cost of the hard wall | 从这里开始讲证明。先用能量定义共同抬升。总代价等于共同抬升加余场。为什么间隙为 1 的边界层决定余场的代价？为什么最省的分法是 $s=2\sqrt g\log t$？ |
| 35:44–49:19 | 22–26 | IV. Back to the bulk | 小盘如何补回共同抬升省下的高度？边沿附近的上下界如何得到？回看一条曲线上的两个高度。 |
| 49:19–50:00 | | 预留 | 留给停顿、设备或提问。 |

主线有 **79 个放映状态**，含 26 个起始画面与 53 次页内展开。四个章首页分别占 8、6、14、14 秒，已计入表中。它们均需手动翻页。每步的秒数见 [timing.mjs](scripts/timing.mjs)。这是排练预算，还没有按这个版本实际计时通讲，实际语速仍由主讲人决定。

## 第一遍排练

1. 第 6 页的三列都由我们指定盘内平均。到第 7 页，撤去这个人为设定，只留下硬墙。问完 “How can we tell?”，停一下再按一次右键，[并排展示两个期望](http://localhost:3147/#/7?clicks=1)。左边先固定内部一点，在全盘都非负的条件下读它的平均高度。右边撤去墙，在每份自由样本中找全盘最低点，取负后再做无条件平均。第 8 页从右边的量讲起，比较单点波动与全盘极值。请听众在镜头转动的 12 秒里跟随最低点的圆圈。点击曲面或按 `P` 可暂停和继续，`R` 从头重播。第一次展开时问约 $N^2$ 个点里最深的谷有多深。[第二次展开](http://localhost:3147/#/8?clicks=2)给出蓝色的 $m_N$，它是后面所有比较的标尺。口头说明若各点独立，首项相同，第二项的系数是 1/4，相关性把它变成 3/4。图下的 −5.77 只是这份样本的最小值。弱极限和极值点过程只提一句。回到第 7 页的左式，问硬墙下内部单点的条件均值能否也匹配这两项。第 9 页先看二维的一阶结果，问听众其他模型是否也一样。
2. [第 9 页](http://localhost:3147/#/9)先只有最深谷的虚线。展开后，排斥高度从墙面升到这条线，两者都是 100%。[第 10 页](http://localhost:3147/#/10)进入时，高度线从上一页的 100% 降到三维的 81.6%。展开后，左边两行公式用 4 秒原地合成一个比值，划掉公共的 $G(0)\log N$，得到一般维数的比值 $\sqrt{2/d}<1$。按 `P` 暂停或继续，按 `R` 重播。第 11 页先停在普通的二叉树上，问这个场长什么样。第一次展开只出两句话，树不动。[第二次展开](http://localhost:3147/#/11?clicks=2)用 5 秒把树转成横向、压平到零，再逐代加上独立的高斯步，每一步带动下面整棵子树。沿蓝线读出各步之和 $h_x$。第三次展开圈出最低的叶子，提醒听众硬墙约束所有叶子，也只约束叶子。第四次展开时两条高度线重合，第五次放大二阶差距。第六次展开时讲[树与平面的对应](http://localhost:3147/#/11?clicks=6)，接着问 “Does the plane follow the tree?” 停三到五秒，再问 “What would you guess?” 按右键进入[第二节](http://localhost:3147/#/12)。只需说 “Let me now tell you what we found.”
3. [第 13 页](http://localhost:3147/#/13)直接回答第 11 页的问题。进入时树和平面内部的缺口一样大，停一下后，平面内部的缺口在 2.6 秒内合上。先讲图，说内部没有二阶缺口，再读左侧的 Theorem 1 (i)，口头解释 log-star。定理在两步里都不动。[点击](http://localhost:3147/#/13?clicks=1)后只换图，口头说区域的形状不影响前两阶，只进入常数 $C$。0.8 秒后，右图的圆盘用 3 秒逐步变成科赫雪花。指向固定的观测点，说明内外边界都可以是分形。两步都可按 `P` 暂停或继续，按 `R` 重播。[第 14 页](http://localhost:3147/#/14)先停在平顶的整体抬升上，请听众猜观测点移向边沿时高度会不会变。[第一次展开](http://localhost:3147/#/14?clicks=1)时只看图，问题仍留在上方。黑点用 6.8 秒从盘心走到外边界，先沿蓝线下降，在锈红的环上停住，出墙后沿黑线降到零，曲面跟着黑点长出来。第二次展开时[切开并放平](http://localhost:3147/#/14?clicks=2)，切口就是二维的剖面，画面停在这里，读 Theorem 1 (ii)，对着三段曲线解释公式。第三次展开时[推近边沿](http://localhost:3147/#/14?clicks=3)，先指层宽 $N/\log N$，再指落差 $2\sqrt g\log\log N$。[第 15 页](http://localhost:3147/#/15)并排三种情形，进入后边沿的高度从平面内部的位置降到和树一样的位置，用 “Near the boundary, the plane follows the tree.” 回答第 11 页，再留下 “What fixes the height near the boundary?”。第 16 页是第三节的章首页，把这个问题写在屏幕上，说明结果讲完了，下面是证明。第 17 页平台上的五支等长箭头表示同一个单位抬升。第一次展开时平台不动、能量下降，第二次展开时从上方看两个不同的边沿权重。[第 18 页](http://localhost:3147/#/18) 四张曲面同步转动 16 秒，停稳后请听众沿圆圈读同一格点的四个高度。第三次展开前问听众四个数中哪些会变。点击后保留原探针位置，先读数，再视时间选 `Boundary` → `Resample interior` → `Centre`。在任一曲面上拖动可同时转动四图，滑块调俯角。被遮挡的格点用虚线圈表示。切到 `Top view` 后可点选或拖动探针，`3D view` 保留所选格点。回转箭头恢复原样本和初始视角。
4. 第 19 页沿着蓝线从右向左读，白点就是剩下的墙。最后一次展开时说清两部分独立，所以负对数代价相加。[第 20 页](http://localhost:3147/#/20)依次讲五步：数环带里的方盒，读单盒代价表，把各层加起来，抬高 $s$，最后放回调和项。[加各层](http://localhost:3147/#/20?clicks=2)时跟着柱子从左到右说，左边盒数少，右边单盒代价很快变小，总和由间隙为 1 的一层定阶。最高的柱子不一定正好在 $L_\star$，因为单盒代价只知道量级。[抬高 $s$](http://localhost:3147/#/20?clicks=3) 时提醒听众纵轴除以了 $e^{\beta s}$，柱高不变就说明总代价按 $e^{\beta s}$ 增长。
5. [第 21 页](http://localhost:3147/#/21)入场时绿点先试几种分法，再停在最低点。先请听众猜平衡位置。第一次展开时 $t$ 从 20.5 增到 2000，绿色窗口右移但不变宽，这时分别检验左右两侧。[最后一次展开](http://localhost:3147/#/21?clicks=3)把共同抬升的高度和层宽都对回第 14 页的平台。第 22 页把刚才省下的高度当作小盘的新目标。第 23 页两次缩域要分开讲。第二次可以按 `R` 重播、`P` 在半途停住，让听众指出哪一圈变成下一步的场边界。第 24 页可点击表中任意一行重看。表格里带系数的四步与证明里普通迭代对数的步数要分清。[第 25 页](http://localhost:3147/#/25)补上边沿附近：游走给下界，[沿平边滑动](http://localhost:3147/#/25?clicks=1)用到凸性，[拉远](http://localhost:3147/#/25?clicks=2)后对照两类点各用哪个界，最后两条游走说明盘外的调和延拓。

若时间紧，省去第 18 页的额外重抽，第 24 页中间两步连讲，第 25 页只讲下界和结论。保留第 20 页的加层与第 23 页的随机目标。最后仍在两个高度的对照图上结束。

### 开场 100 秒的口语试讲

封面的完整备注约 250 个英文词，逐字念会挤压看图的时间。下面这段可以直接试讲，时间点对应新的开场动画。先开好讲者窗口，画面停在自由场上。第一遍随画面指认，第二遍留时间让听众跟踪变化。

| 累计时间 | 动作 | 英文口语 |
| --- | --- | --- |
| 00:00 | 00:03 按 `P` 播放 | Watch what happens when a wall meets this random surface. |
| 00:05 | `P` 暂停，沿绿圈指一圈 | Inside the green circle there is a wall at height zero. Every green dot marks a site below the wall. How could the surface get rid of all those dots? |
| 00:20 | `P` 继续 | Pick one site at a time. Redraw its height given its neighbours. Inside the circle, the new height must be nonnegative. |
| 00:34 | 镜头从侧视沉到墙下，00:37 起画面慢转，不用按键，指盘外的蓝色尖刺 | Now look up through the wall. The blue spikes hang down only outside the circle. |
| 00:41 | 指两个平均值 | The dots are long gone, yet the surface kept rising. Inside, the average went from almost zero to more than four. Why should anything change outside the circle? There is no wall there. |
| 00:57 | `R` 重播 | Follow the edge this time. A site just outside the circle can have a neighbour inside. A local update can carry the effect of the wall across that edge. |
| 01:13 | 镜头一到侧视就按 `P` 暂停，指抬起的中间 | From the side you can see how far the middle has risen. This is one run, chosen for clarity. Pick one point well inside the disk. Under the hard-wall condition, how high is that point on average? That is the question Maximilian Fels, Oren Louidor and I set out to answer. |

动画在 12 秒时停住场，之后画面的变化只来自镜头：转到一条边正对观众，降到侧视停 1 秒，再沉到墙下方仰视。第一遍到末尾不用按键：从 00:37 起一直仰视，每 30 秒慢转一圈，不会从头循环，想停住细看再按 `P`。第二遍停在侧视，从 01:13 到 01:14 只有 1 秒，时机要准，晚了就先按 `P`，再把进度条往回拖一点。侧视时绿线下方也有蓝色尖刺，它们来自圆盘前后的盘外格点，有人问起时可以用第一遍末尾的仰视画面说明。第一次暂停宜早，墙放好约 1 秒后绿点还成片，再晚就散开了。

有人问这次运行是否典型时，可以答：“I picked this run because it is easy to read. Over about a thousand runs, the final average inside the disk was typically around 4.5. Here it is 4.4.”

01:40 翻到第一节。点明两步：先讲模型，再提问题。01:48 进入第 3 页，从协方差和密度解释刚才的单点更新，中间用约 20 秒把指数里的和读成表面张力的能量。第 5 页用一句话说明墙在物理里是界面不能穿过的基底。14:10 进入第二节，15:30 从内部一点移向边沿，17:52 进入第三节，24:52 开始拆分代价，35:44 回到中心点。47:29 进入结语。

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

- 主稿和 Slidev 英文备注在 [slides.md](slides.md)。章首页使用 [chapter.vue](layouts/chapter.vue)，第三、四节的图在 [ChapterDisk.vue](components/ChapterDisk.vue)。正文使用 [inquiry.vue](layouts/inquiry.vue) 和 [inquiry.css](lib/inquiry.css)。图在 [components](components)，离散计算在 [simulation](simulation)，三维视角由 [diskCamera.js](lib/diskCamera.js) 控制，曲面绘制见 [diskView.js](simulation/diskView.js)，逐步动画时钟在 [cue.js](lib/cue.js)。
- 每次构建都生成新文件名。修改展开次数时同步调整 [timing.mjs](scripts/timing.mjs) 和 [cues.mjs](scripts/cues.mjs)。重新生成的提词页可直接打印 A4。最上面的文件链接指向本次交付版。在 `.vue` 文件里写减去一个括号时，减号后要留空格。UnoCSS 会把 `name-(…)` 当成类名分组，去掉括号，算式就变了。
- 第 2–12 页的正文和讲者备注沿用 24 页版，只在第 3 页的正文与备注、第 5 页的备注里补了物理背景，增加的时间从第 3–5 页内部匀出。第 1 页换了开场动画，备注也相应改了几句。依据的是 12 月 25 日版论文，论文不放在本目录，在上一级的 `GFF_Talk/paper/`。旧稿可在根目录运行 `pnpm exec slidev slides-before-second-order.md --port 3149` 单独预览。
- [数学、图形和验收记录](CHECKS.md) 含原始文献、模拟含义、审查意见与验证范围。[第 23 页的外域比较](DISK-COMPARISON.md) 供作者核对，主讲时不用展开。

## 20 分钟版

[离线放映](output/slides-20min-1798577759696.html)　·　[中文逐步讲稿](output/rehearsal-20min-1798577748478.html)　·　[可编辑源稿](slides-20min.md)　·　[修改前备份](output/before-20261227-key-ideas.zip)

共 17 页，另有 3 个 section 页，51 个放映状态。第 1–13 页保留原有内容，接着是第三节“Ideas of the proof”的 section 页，第 14–16 页讲论文 §1.3 的证明思路，第 17 页总结。这里和中文讲稿的页码都是放映时右上角的数字，section 页不编号。网址里的页码算上 section 页，所以大 1 到 3。幻灯片为英文，备注和排练提示为中文。`pnpm dev:20min` 可打开[本地预览](http://localhost:3148/)。以下为排练预算，尚未按个人语速通讲。在封面点一下动画开始计时，计时器和表中时间一致，沙漏在 18:50 漏空。没点动画就翻页时，计时器比表中时间少 1 分钟。

| 主讲时间 | 页码 | 讲述重点 |
| --- | --- | --- |
| 00:00–01:00 | 1 | 开场动画引出问题。 |
| 01:00–10:00 | Section I，2–10 | 模型、硬墙、最深谷与树上的二阶缺口。 |
| 10:00–13:30 | Section II，11–13 | 定理 1 的两部分，再和树对比。 |
| 13:30–13:35 | Section III | 一句话带过。 |
| 13:35–14:45 | 14 | 用四个同步旋转的曲面讲正交分解，再加墙 $-m_N+t$，推出余场的墙。 |
| 14:45–16:05 | 15 | 直接报余场的代价，比较两种代价，得到双对数的缺口。 |
| 16:05–18:00 | 16 | 共同抬升之后，小一半的盘上还是同一个问题，墙高取一次对数。约 log-star 次后得到内部下界。 |
| 18:00–18:50 | 17 | 两个高度、未解决的问题和致谢。提问时按左键退回结论。 |
| 18:50–20:00 | | 留给停顿、设备或提问。 |

- [第 14 页](http://localhost:3148/#/17)进场只有[四个曲面](output/playwright/bare-page14-20261227/14-0.png)。看首尾两圈绿点，左边起伏、右边高度恒为零。第一次点击写出[墙高 $-m_N+t$ 和共同抬升 $t-s$](output/playwright/bare-page14-20261227/14-1.png)，第二次点击推出[余场的墙](output/playwright/bare-page14-20261227/14-2.png)，每句话对着它上面的曲面。口头点明 $t=m_N$ 就是硬墙。可以拖动曲面，用 P 暂停、R 重播。
- [第 15 页](http://localhost:3148/#/18)[同时报出两个概率](output/playwright/page15-result-20261229/15-0.png)：共同抬升超过 $t-s$，余场过墙，对应第 14 页拆出的两个事件，不推导指数。共同抬升是方差为 $1/(2\operatorname{Cap}^{W_N}(V_N))$ 的高斯变量，所以 $c$ 是极限容量 $\operatorname{Cap}^{\mathsf W}(\mathsf V)$，$o(1)$ 指 $N$ 和 $t-s$ 都趋于无穷。口头只留一句直觉：$s$ 每多一个固定的量（$2\sqrt g\log2\approx1.1$），图上的 $R\asymp Ne^{-s/(2\sqrt g)}$ 减半，这一圈的盒子就多一倍。最后[比较两项代价](output/playwright/page15-result-20261229/15-2.png)，得到 $s=2\sqrt g\log t+O(1)$，再取 $t=m_N$ 回到硬墙。
  - 有人问指数从哪来：离边界距离约 $R$ 的盒子里，最深的谷约为 $-m_R$。谷底刚好碰到墙时 $-m_R=-m_N+s+O(1)$，解出 $R\asymp Ne^{-s/(2\sqrt g)}$。这一圈约有 $N/R\asymp e^{s/(2\sqrt g)}$ 个盒子，每个代价是常数。注意 2 在根号外面，它来自 $m_N$ 的首项 $2\sqrt g\log N$。
  - 有人问层宽为什么是 $N/\log N$：把 $t=m_N$、$s=2\sqrt g\log t$ 代入上式，得 $R\asymp N/t\asymp N/\log N$，就是第 12 页的层宽。
  - 有人问为什么只算这一圈：往里每过一层，盒数减半，单盒代价至多按层数的平方增长；往外盒数翻倍，单盒代价降得更快。小盒里的场是同心双倍盒的零边界场，加上常数量级的调和扰动。
- [第 16 页](http://localhost:3148/#/19)只讲一个递推式。[进场](output/playwright/page16-remaining-wall-20261229/16-0.png)定义 $H_N(t)$，即墙高 $-m_N+t$ 时盘心的平均高度，再接上一页：共同抬升只有 $t-2\sqrt g\log t$，剩下的场还有一堵墙，在 $-m_N+2\sqrt g\log t$（差一个常数）。[点击](output/playwright/iteration-page16-20261228/16-1.png)时指出原来的橙圈成了蓝圈，再指两处红色：第一项少掉的 $2\sqrt g\log t$ 正好是第二项的新墙高，所以每步只损失常数，三个理由留给提问。最后[给出内部下界](output/playwright/iteration-page16-20261228/16-2.png)。论文里取半径 $2^n$，$\mathfrak H_n(t)$ 就是这里的 $H_{2^n}(t)$。平墙升高一，均值至多升高一，因为连外边界也升高一时均值更高，而整个场恰好平移一。
- 若时间紧，略过第 11 页的雪花。第 15 页只报余场估计，保留第 16 页的比较与递推。边界逐点的几何比较留给提问。
- [每步秒数](scripts/timing-20min.mjs)和[讲者提示](scripts/cues-20min.mjs)一行对应一页。改动后用 `pnpm notes:20min` 检查步数、更新提词页，用 `pnpm offline:20min` 新建离线放映文件。`pnpm check` 核对两版定理和图形计算。
