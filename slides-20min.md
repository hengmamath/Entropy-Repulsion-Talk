---
theme: default
layout: cover
title: Entropic repulsion for the 2D harmonic crystal
author: Heng Ma
canvasWidth: 1120
aspectRatio: 16/9
htmlAttrs:
  class: seminar
colorSchema: light
routerMode: hash
fonts:
  provider: none
favicon: 'data:,'
presenter: true
transition: fade
talk: 20min
drawings:
  enabled: true
---

 

# Entropic <br> *repulsion*

How high does a hard wall <br> push a random interface?

::author::

{{ $slidev.configs.author }} <span class="muted">Technion</span>

Joint work with

**Maximilian Fels** (University of Cologne) <br>
**Oren Louidor** (Technion)

::figure::

<OpeningField :seed="340" :size="128" />

<!--
大家好。这是一张随机曲面，暖色的尖峰在零以上，蓝色的谷在零以下。
现在，在曲面中间的下方放一堵高度为零的硬墙。每个深蓝色的点，都是一个还在墙下面的格点。
我们每次挑一个格点，根据邻居的高度重新抽取它的高度。在圆圈里面，新的高度必须非负。
蓝点很快就散开、消失了，可是曲面还在继续往上升。
最后我们从墙的下面往上看，蓝色的尖刺只挂在圆圈外面。
硬墙到底会把曲面推多高？这就是今天的问题。这是我和 Maximilian Fels、Oren Louidor 的合作工作。
-->

---
layout: chapter
section: I
title: I. The model and the question
level: 1
clicks: 0
---

# The model  *and the question*

 

<!--
先介绍场和墙，再提出问题：在圆盘里面的一点，场会升到多高？
-->

---
layout: definition
label: The model
class: field-definition dgff-definition
---

<script setup>
import FieldSurface from '/examples/gff/FieldSurface.vue'
</script>

# The discrete Gaussian free field

::body::

- For finite $W\subset\Z^2$, the *GFF* $h^W$ is a centred Gaussian field with **zero boundary condition** $h^W=0$ on $W^c$ and  covariance
  $$
  \E[h_x^W h_y^W]=\textcolor{#a33f1c}{\underbrace{\textcolor{#132239}{G_W(x,y)}}_{\mathclap{\text{Green function of SRW in }W}}}.
  $$

<div v-click>

- Its *density* is proportional to
  $$
  \exp\!\left\{-\tfrac{1}{16}
  \sum_{x\in\Z^2}\sum_{y\sim x}\smash[b]{\textcolor{#a33f1c}{\underbrace{\textcolor{#132239}{(h_x-h_y)^2}}_{\text{surface energy}}}}\right\}.
  $$

</div>

::figure::

<FieldSurface :seed="222" :size="128" :rotation-seconds="30" switchable />

<!--
这张曲面是什么？在方格网上取一块有限的区域 $W$，每个格点上放一个随机高度。这些高度服从联合高斯分布，均值为零。在 $W$ 外面高度都是零，也就是说，曲面在边界上被钉住了。协方差是简单随机游动的格林函数：从 $x$ 出发，离开 $W$ 之前平均访问 $y$ 多少次。

[click] 密度说的是同一件事。相邻两点的高度希望接近，每条边都要付出高度差的平方。在物理里，它描述两个相之间的界面，比如液体和它的蒸气。表面张力把界面拉平，热运动让它起伏。所以指数里的这个和就是能量。大家也可以把它想成时间是二维的布朗运动。
-->

---
layout: definition
label: The model
class: field-definition
clicks: 1
---

# From continuum to lattice

::body::

 

- Let $\sW\subset\R^2$ be a *domain*: nonempty, bounded, open and connected.

- Its **lattice approximation** is

<div class="primary-eq">

$$
W_N:=N\sW\cap\Z^2.
$$

</div>

<div v-click>

We study the GFF $h^{W_N}$ as $N\to\infty$.

</div>

::figure::

<LatticeApproximation :step="$clicks" />

<!--
先说格点怎么取。$\sW$ 是平面上的一个区域，也就是非空、有界、连通的开集。把它放大 $N$ 倍，取出里面的整数格点，就是 $W_N$。

[click] 我们研究 $W_N$ 上的场，让 $N$ 趋于无穷。为了画在同一张图里，这里把坐标又除以了 $N$，所以蓝色的轮廓不动。$N$ 每翻一倍，网格就细一半，原来的格点都保留。放墙的区域，也用同样的办法取格点。
-->

---
layout: question
label: The model
class: wall-event
clicks: 2
---

# A hard wall at height zero

::body::

Fix $\sV\Subset\sW$. Place a **hard wall** over $\sV$.

<div class="wall-inside">

On $V_N$, the field may touch the wall but cannot go below zero.

</div>

<div class="wall-outside">

On $W_N\setminus V_N$, either sign is allowed.

</div>

<div class="wall-condition" :class="{ 'wall-hidden': !$clicks }">

We study the GFF $h^{W_N}$ conditioned on

<div class="wall-equation">

$$
\Omega^{W_N}_{V_N,+}:=
\big\{h^{W_N}_x\ge0\ \text{for all }x\in V_N\big\}.
$$

</div>

</div>

::figure::

<HardWallDiagram :step="$clicks" />

<!--
现在放硬墙。再取一个区域 $\sV$，严格包含在 $\sW$ 里面，它的格点记作 $V_N$。硬墙放在 $V_N$ 的下方，高度为零。在物理里，它是界面不能穿过的基底。在 $V_N$ 上，场可以碰到墙，但不能低于墙。在 $V_N$ 外面没有墙。

[click] 所以我们对一个事件取条件：$V_N$ 上所有的高度同时非负。这是一个稀有事件，$N$ 变大的时候，它的概率趋于零。

[click] 这里画的是满足约束的一个例子。这个蓝点在零以下。这是允许的，因为它在圆盘外面。
-->

---
layout: visualization
label: Energy and entropy
tone: light
clicks: 3
restartFocusOnReturn: true
---

# How to stay above the hard wall?

::figure::

<HeatBathTriptych :step="$clicks" />

<!--
怎样才能待在硬墙上面？这里只画圆盘上方的一块。三列各把圆盘上的平均高度固定在一个值，这些值是我们自己选的，只用来比较。左边的平均高度是零。场在起伏，平均不变，它会穿过墙。

[click] 中间，平均高度抬到最深谷典型深度的一半，并且要求高度非负。深谷被墙排除掉了，场能起伏的余地变小。

[click] 右边，平均高度抬到最深谷的整个典型深度。向下起伏的余地大多了。这一段没有穿过墙，是我们挑出来的。在同样的高度，别的样本也可能穿过墙。

[click] 比较后面这两种办法。抬得更高，能量代价更大，但是允许更大的向下起伏。那么场自己会怎么选？
-->

---
layout: question
label: The question
class: repulsion-question
---

# The repulsion height

::body::

A larger lift costs more <mark>energy</mark> but gains <mark>entropy</mark> by leaving
room for deeper valleys above the wall.

<div class="balance-question">

***Question.*** **Energy or entropy — which wins? Or is there a compromise?**<br>
*How can we tell?*

</div>

<div v-click class="balance-answer height-pair">
<div>

**Repulsion height** at a  site $x \in V_N$

<div class="primary-eq">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
$$

</div>
</div>
<div>

**Expected depth** of the deepest valley

<div class="primary-eq">

$$
-\E\Big[\min_{y\in V_N}h_y^{W_N}\Big]
$$

</div>
</div>
</div>

<!--
刚才的平均高度是我们自己定的，现在让场自己决定升多高。这里有两种效应在竞争。抬得越高，能量代价越大，因为曲面在外边界上必须回到零。但是抬得越高，就能容纳更深的谷，场因此得到更多的熵。哪一个赢？还是会有折中？

[click] 我们来比较两个数。左边，固定一个格点 $x$，在硬墙的条件下，取 $x$ 处的平均高度。这叫排斥高度。右边，把墙撤掉，在每个样本里找最低点，再对它的深度取平均。如果这两个数一致，就是熵赢了：最深的谷有多深，场就抬多高。
-->

---
layout: inquiry
label: The free field
level: 2
class: depth
clicks: 2
---

# The deepest valley

<div class="spread">
<article>

At **one fixed site** in $V_N$,

<div class="equation compact">

$$
\operatorname{Var}(h^{W_N}_x)=g\log N+O(1),\quad g=2/\pi.
$$

</div>

<div v-if="$clicks===1" class="question aside enter">

The disk has order $N^2$ sites. How deep is the deepest valley?

</div>

<div v-if="$clicks>=2" class="enter below">

Over the **whole disk**,

<div class="equation compact">

$$
-\E\Big[\min_{y\in V_N} h^{W_N}_y\Big]=m_N+O(1),
$$

</div>

<div class="result compact" style="font-size:35px">

$$
m_N=2\sqrt g\,\log N-\tfrac34\sqrt g\,\log\log N.
$$

</div>
</div>
</article>

<FreeValley />
</div>

<div v-if="$clicks>=2" class="credit enter below">

**In a box.** Mean: Bramson–Zeitouni (2012). Limit laws: Bramson–Ding–Zeitouni (2016), Biskup–Louidor (2016–2020).

</div>

<!--
先看右边，也就是没有墙的情形。在一个固定的格点上，方差是 $g\log N$，所以典型的高度是 $\sqrt{\log N}$ 的量级。曲面转动的时候，请大家看这个圆圈，它标出了这个样本在圆盘上的最低点。

[click] 圆盘里有 $N^2$ 量级的格点，而且相邻的高度强相关。最深的谷有多深？

[click] 它是 $\log N$ 的量级，比固定一点处的典型高度大得多。在有界误差之内，它由这个公式给出，我们记作 $m_N$。如果各点的高度是独立的，第一项一样，但第二项的系数是四分之一，不是四分之三。所以相关性到第二项才体现出来。在方盒上，这是 Bramson 和 Zeitouni 的定理。后面我们一直用 $m_N$ 当尺子。
-->

---
layout: inquiry
level: 2
label: The planar GFF
clicks: 1
---

# Entropy wins, at least to first order

<div class="spread wider">
<article class="copy">

**Bolthausen, Deuschel and Giacomin (2001)**

For a smooth wall region $\sV\Subset\sW=(0,1)^2$,

<div class="display">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
\sim 2\sqrt g\,\log N
$$

</div>

uniformly in $x\in V_N$.

<div v-if="$clicks" class="enter bar">

The same as the **deepest valley**,

<div class="display compact">

$$
-\E\Big[\min_{y\in V_N}h_y^{W_N}\Big]
\sim 2\sqrt g\,\log N.
$$

</div>
<div class="question">Does entropy always win?</div>
</div>
</article>

<HeightComparison plane :step="$clicks" />

</div>

<!--
把墙放回来。虚线是最深谷的深度。场会升到多高？Bolthausen、Deuschel 和 Giacomin 在 2001 年求出了首项：在墙上方的每一点，平均高度都是 $2\sqrt g\log N$。

[click] 它一直升到了虚线。所以在一阶上，熵赢了。熵总是会赢吗？我们再看两个别的模型。
-->

---
layout: inquiry
level: 2
label: A compromise?
clicks: 1
---

# The GFF in higher dimensions

<div class="spread wider">
<article class="copy">

**Bolthausen, Deuschel and Zeitouni (1995)**

Take the infinite-volume GFF on $\Z^d$, $d\ge3$, with a hard wall on the box $D_N=(0,N)^d\cap\Z^d$.

<RatioMorph :step="$clicks">A compromise already at first order.</RatioMorph>

<div class="credit">

Here $G(0)=\Var(h_0^{\Z^d})$.

</div>
</article>

<HeightComparison :step="$clicks" />

</div>

<!--
Bolthausen、Deuschel 和 Zeitouni 研究了三维以及更高维的情形。取无穷体积的场，在一个方盒上放硬墙。大家看这条线往下降。在三维，排斥高度大约只有最深谷深度的百分之八十二。

[click] 用排斥高度除以最深谷的深度，方差和 $\log N$ 都消掉了，剩下 $\sqrt{2/d}$。维数越高，这个比值越小。所以在一阶上就已经有折中了。那么，离平面更近的模型呢？
-->

---
layout: inquiry
level: 2
label: A guide for the plane
clicks: 5
---

# The GFF on a binary tree

<div class="spread tree-comparison">

<TreeField v-if="$clicks<3" :step="$clicks" />
<HeightComparison v-else tree :step="$clicks-2" />

<article v-if="$clicks<2" class="copy">

Pin the root of $\mathbb T_n$ at zero. The *GFF* $h^{\mathbb T_n}$ has density proportional to

<div class="equation compact">

$$
\exp\!\Big\{-\tfrac12\sum_{\text{edges }y\sim z}(h_y-h_z)^2\Big\}.
$$

</div>

<div v-if="!$clicks" class="question aside">

What does this field look like?

</div>
<div v-else class="bar enter">

A tree has no loops, so the differences along its edges are **independent** $\mathcal N(0,1)$.

<div class="below">

This is a **branching random walk**. The height at $x$ is the sum of the steps on the path to $x$.

</div>
</div>
</article>

<article v-else-if="$clicks<5" class="copy enter">

<div>

**Expected depth of the deepest valley**

<div class="equation compact">

$$
-\E\Big[\min_{y\in\mathbb L_n}h_y^{\mathbb T_n}\Big]=m_n+O(1),
$$

$$
m_n=c_0 n-\frac{3}{2c_0}\log n,\qquad c_0=\sqrt{2\log 2}.
$$

</div>
</div>

<div v-if="$clicks===2" class="bar">

**Hard wall at the leaves** $\mathbb L_n$

<div class="equation compact">

$$
\Omega_n^+=\big\{h_y^{\mathbb T_n}\ge 0\text{ for all }y\in\mathbb L_n\big\}.
$$

</div>

</div>
<div v-else class="bar enter">

**Repulsion height at a fixed leaf** $x\in\mathbb L_n$

<div v-if="$clicks===3">

<div class="equation compact">

$$
\E[h_x^{\mathbb T_n}\mid\Omega_n^+]=c_0 n+o(n).
$$

</div>

<div class="question" style="color:var(--blue)">Entropy wins at first order, as in the plane.</div>
</div>
<div v-else class="enter">

<div class="equation compact">

$$
\E[h_x^{\mathbb T_n}\mid\Omega_n^+]
=m_n-\underbrace{c_0\log_2n}_{\text{height saved}}+O(1).
$$

</div>

<div class="question">A compromise at second order.</div>
<div class="credit">Roy (2024) · Sharp estimate by Fels, Hartung and Louidor (2024)</div>
</div>
</div>
</article>

<article v-else class="copy enter">

**Repulsion height at a fixed leaf** $x\in\mathbb L_n$

<div class="equation compact">

$$
\E[h_x^{\mathbb T_n}\mid\Omega_n^+]=m_n-c_0\log_2 n+O(1).
$$

</div>

<div class="bar">
<div class="equation">

$$
\begin{array}{ccc}
\text{Tree} && \text{Plane}\\
n &\longleftrightarrow& \log N\\
\log n &\longleftrightarrow& \log\log N
\end{array}
$$

</div>

<div class="aside">
<div class="question">Does the plane follow the tree?</div>
<div class="equation compact">

$$
\E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]
\overset{\textcolor{#a33f1c}{?}}{=}m_N-\Theta(\log\log N).
$$

</div>
</div>
</div>
<div class="credit">Conjectured by Fels, Louidor and Wu (2026)</div>
</article>
</div>

<style scoped>
.tree-comparison {grid-template-columns:382px minmax(0,1fr);gap:40px}
.tree-comparison .bar {margin-top:18px;padding-top:15px}
.tree-comparison .question + .credit {margin-top:8px}
</style>

<!--
这就是二叉树。取一棵 $n$ 代的二叉树，把根固定在零，能量的形式一样，每条边贡献一个平方。这个场长什么样？

[click] 把树横过来，现在纵向表示高度。树上没有圈，所以沿着各条边的增量是独立的标准高斯变量。大家看，每一步都会带动后面的整棵子树。这就是分支随机游动，叶子的高度等于路径上各步之和。

[click] 在叶子里找最深的谷。它的平均深度 $m_n$ 有一个线性项和一个对数修正。墙只放在叶子下面，锈红色的叶子都低于墙。

[click] 现在要求所有的叶子都非负。在一片固定的叶子上，排斥高度的首项和最深谷一样。所以在一阶上熵赢了，和平面一样。

[click] 把图放大。排斥高度其实比最深谷低，差距是 $\log n$ 的量级。Roy 求出了这个量级，Fels、Hartung 和 Louidor 把差距精确到了有界误差，这里的对数以二为底。所以在树上，二阶出现了折中。

[click] 这是树和平面的对照。树上的一代，对应平面上的一个尺度。所以 $n$ 对应 $\log N$，$\log n$ 对应 $\log\log N$。Fels、Louidor 和 Wu 猜测，平面上也有类似的差距。平面会和树一样吗？

**停三秒。**

大家猜会怎样？
-->

---
layout: chapter
section: II
title: II. The main results
level: 1
clicks: 0
---

# The main *results*

<!--
下面讲我们的结果。
-->

---
layout: inquiry
section: II
level: 2
label: Back to the plane
class: height-answer
clicks: 1
---

# Entropy wins in the bulk, even to second order

<div class="spread wider">
<article class="copy">

<Theorem name="Theorem 1 (i)">

For <span :style="{color:$clicks?'var(--blue)':''}">any domains</span> $\sV\Subset\sW$ there is $C$ such that,<br>
for every $\delta>0$, all large $N$ and all $x$<br>
in the <span :style="{color:$clicks?'':'var(--blue)'}">bulk</span>, $d(x/N,\sV^c)\ge\delta$,

<div class="equation compact" style="font-size:27px">

$$
m_N-C\log^\star N
\le \E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]
\le m_N+C.
$$

</div>

</Theorem>

</article>

<div>
<HeightGauges v-show="!$clicks" :step="$clicks" />
<BulkSite v-show="$clicks" bulk :step="$clicks" />
</div>

</div>

<!--
先回答刚才的问题。在区域内部，平面和树不一样。先看图：树上有差距，而平面上的差距合上了。准确的说法是这样的。任取两个区域。所谓内部，是说 $x$ 到墙区域边界的距离，至少是 $N$ 的一个固定比例。这时排斥高度就是 $m_N$。上界的误差是有界的，下界的误差是 log-star，也就是反复取对数，要取多少次才降到一以下。哪怕 $N$ 是十的一百万次方，它也只有四。所以在内部，熵在二阶上也赢了。

[click] 这个定理对任意两个区域都成立，边界甚至可以是分形。区域的形状只影响常数。这是内部的情形。那么边界附近呢？
-->

---
layout: inquiry
section: II
level: 2
label: From the bulk to the boundary
class: height-profile
clicks: 3
---

# Height profile

<HeightProfile :step="$clicks">
<template #default="{ flat }">

<div v-if="$clicks<2" class="question">

The height is $m_N$ in the bulk. What happens near the boundary of $V_N$?

</div>

<div v-else-if="flat" class="enter">

<Theorem name="Theorem 1 (ii)">

If $\sV\Subset\sW$ is convex with $C^{1,1}$ boundary, then uniformly in $x\in W_N$,

<div class="equation compact">

$$
\E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]
=\psi(x)\Bigl[\,\textcolor{#104f7e}{m_{d(x,V_N^c)\textcolor{#a33f1c}{\,\vee\,\frac N{\log N}}}}+O(\log^\star N)\Bigr].
$$

</div>

</Theorem>

<div class="legend">

Here $\psi=\psi^{W_N}_{V_N}$ is $1$ on $V_N$, $0$ off $W_N$ and harmonic in between.

</div>

</div>

</template>
</HeightProfile>

<!--
假设整块区域作为一个整体升高 $m_N$，就是图上这个平顶。在墙的外面，高度调和地降到零。现在把 $x$ 往外移，高度会怎么变？

[click] 请看这个黑点，曲面跟着它长出来。在里面，把 $m_N$ 里的 $N$ 换成 $x$ 到边界的距离，就是 $x$ 处的高度。这正好是以 $x$ 为中心、放得下的最大圆盘里最深谷的深度。到了边界附近，黑点碰到锈红色的环，高度不再下降。墙的外面是调和延拓。

[click] 从中心把曲面切开，从侧面看。这是定理的第二部分，这里要求墙的区域是凸的，边界足够光滑。一个公式管所有的点，公式的颜色和曲线对应。在墙上，$\psi$ 等于一。在外面，它把高度降到零。

[click] 把边界附近放大。虚线继续往下掉，但场没有跟着掉。离边界 $N/\log N$ 以内，高度停在同一个水平上，误差是 log-star。这个水平比 $m_N$ 低大约 $2\sqrt g\log\log N$。所以在边界附近，二阶上确实少了一块。这个现象我们是不是见过？
-->

---
layout: inquiry
section: II
level: 2
label: The plane and the tree
class: height-comparison
clicks: 0
---

# Near the boundary, the plane follows the tree

<HeightGauges full>
<div class="question">On the tree, every leaf is at the boundary.</div>
</HeightGauges>

<!--
见过，在树上。令 $N=2^n$，比较两边的水平。树上的深度 $n-\log_2 n$，对应平面上的尺度 $N/\log N$。为什么是在边界附近？因为树上的每片叶子都在边界上，而平面上只有很小一部分格点靠近边界。所以折中确实存在，只是要找对地方。最后几分钟，我来解释这两个高度是怎么来的。
-->

---
layout: chapter
section: III
title: III. Key ideas
level: 1
plain: true
clicks: 0
---

# Key *ideas*

<!--
下面讲证明的关键想法，分三步。
-->

---
layout: inquiry
section: III
level: 2
label: Proof · The common lift
class: field-split
clicks: 2
---

# An orthogonal decomposition

<FieldIdentity compare-rims :step="$clicks" />

<div class="steptext gap">
<div v-if="!$clicks">

Before conditioning, the three terms on the right are **independent**.

</div>
<div v-else-if="$clicks===1" class="enter">

On the boundary, **only the common lift survives the weighted average**.

</div>
<div v-else class="enter residual-wall">

With wall $-m_N+t$ $(1\le t\le m_N)$ and common lift $\textcolor{#104f7e}{t-s}$,<br>
$\varphi^\perp+h^{V_N^\circ}\ge(-m_N+t)-\textcolor{#104f7e}{(t-s)}=-m_N+\textcolor{#a33f1c}{s}.$

</div>
</div>

<style scoped>
.steptext .residual-wall {font-size:25px;line-height:1.22;margin-top:-7px;}
</style>

<!--
树上叶子对称，平面上该取哪个平均？先看两圈绿点。同一圈边界，左边的高度在起伏，右边却处处为零。左边的边值去哪儿了？把边值调和延拓，再沿平顶函数 $\psi$ 做正交投影，就得到中间两项。加上最右边的零边界自由场，就恢复了原场。加墙前，右边三项相互独立。

[click] 把圆圈移到边界。最右边这项等于零，调和余项的加权平均为零，剩下的就是这块平板。$\mu$ 是 $V_N$ 的平衡测度，正比于 $-\Delta\psi$，是只放在边界上的概率分布。这个样本里平板略低于零。

[click] 现在加墙。把墙放在 $-m_N+t$，让 $t$ 从一到 $m_N$，最后就是零墙。假如平板抬了 $t-s$，扣掉它，余场就要越过 $-m_N+s$。那么，留下多大的 $s$ 最划算？
-->

---
layout: inquiry
section: III
level: 2
label: Proof · The cost of the wall
clicks: 3
---

# How far does the common lift fall short?

<div v-if="$clicks<2" class="layer-spread">

<AnnulusBoxes :step="$clicks" />

<article v-if="!$clicks" class="copy">

First consider the zero-boundary GFF.<br>
In the blue strip, the distance to the boundary lies between $R$ and $2R$.

<div class="below">

In a box $B$ of side $\asymp R$, the typical minimum is **about $-m_R$**.

</div>
<div class="aside">

At the critical scale, this minimum is within a constant of the remaining wall.

<div class="equation compact">

$$
\textcolor{#104f7e}{-m_R}=\textcolor{#a33f1c}{-m_N+s}+O(1).
$$

</div>
</div>
</article>

<article v-else class="copy enter">

Each box costs order one in $-\log\P$.<br>
How many boxes fit in the strip?

<div class="equation compact">

$$
\frac{\text{area of strip}}{\text{area of box}}
\asymp \frac{NR}{R^2}=\frac NR.
$$

</div>
<div class="bar">

**Further in**, boxes get scarcer as $R$ grows.

</div>
<div class="gap">

**Nearer the edge**, the cost per box falls faster than the count grows.

</div>
<div class="equation compact">

$$
\begin{gathered}
s=2\sqrt g\log(N/R)+O(1)\\
\frac NR\asymp e^{s/(2\sqrt g)}
\quad (1\ll s\le\sqrt g\log N).
\end{gathered}
$$

</div>
</article>
</div>

<article v-else class="copy pricing">
<div>

The common lift and the remaining field are independent, so their costs add.

</div>
<div class="equation">

$$
\underbrace{\textcolor{#104f7e}{\Cap^{W_N}(V_N)\,(t-s)^2}}_{\text{Gaussian lift}}
\quad+\quad
\underbrace{\textcolor{#a33f1c}{\Theta\!\left(e^{s/(2\sqrt g)}\right)}}_{\text{remaining field}}
$$

</div>
<div v-if="$clicks===2" class="enter">

For $1\ll s\le\sqrt g\log N$, the key estimate includes the harmonic term.

<div class="equation compact">

$$
-\log\P\!\left(\varphi^\perp+h^{V_N^\circ}\ge -m_N+s\ \text{on }V_N\right)
\asymp\frac NR\asymp\textcolor{#a33f1c}{e^{s/(2\sqrt g)}}.
$$

</div>
<div class="question aside">

How much do we save by lifting one unit less?

</div>
</div>
<div v-else class="enter optimum">

A unit drop saves order $t$ when $t-s\asymp t$. Compare this with the second cost.

<div class="equation compact">

$$
\frac NR\asymp e^{s/(2\sqrt g)}\asymp t
\quad\Longrightarrow\quad
\textcolor{#a33f1c}{s=2\sqrt g\log t+O(1)}.
$$

</div>
<div class="bar">

At $t=m_N$, $R\asymp N/\log N$. The **boundary average** concentrates around

<div class="equation compact">

$$
\textcolor{#104f7e}{m_N-2\sqrt g\log\log N}=m_{N/\log N}+O(1).
$$

</div>
</div>
</div>
</article>

<style scoped>
.layer-spread {display:grid;grid-template-columns:427px minmax(0,1fr);gap:36px;align-items:center;min-height:405px;}
.layer-spread .equation {font-size:28px;}
.pricing>.equation {font-size:37px;margin:24px 0 25px;}
.pricing .optimum .bar {margin-top:17px;padding-top:16px;}
</style>

<!--
先看余场里的零边界自由场。代价指的是过墙概率的负对数。蓝圈里，每个点到边界的距离介于 $R$ 和 $2R$ 之间。看橙色盒子，在虚线大盒上用马尔可夫性质，小盒里的场就是大盒的零边界场，加上一个常数量级的调和扰动。所以小盒里的最低点大约是 $-m_R$。选一圈，让它刚好碰到剩下的墙。

[click] 在这一圈，每个盒子过墙的负对数代价是常数量级。沿边界能放多少个？用环带面积除以方盒面积，得到 $N/R$。再往里走，每过一层，盒数减半，单盒代价至多按层数的平方增长。往外走，盒数翻倍，单盒代价降得更快。所以临界尺度附近决定总代价。在图示范围，$m_N-m_R$ 和 $2\sqrt g\log(N/R)$ 只差常数。解出来，盒数随 $s$ 指数增长。

[click] 共同抬升和余场独立，所以代价相加。蓝色来自高斯密度，系数是容量，在这里跟一同阶。橙色才是技术难点。盒子之间有相关性，还有整个盘上的随机调和项。我们的估计说明，算上这些影响，代价仍和刚才数出的盒数同阶。

[click] 少抬一个单位，平方项省下的代价和 $t$ 同阶。让指数项也到这个量级，解出 $s$ 是 $2\sqrt g\log t$。留得再多，指数项占优。留得太少，高斯代价又太大。比较两侧积分，配合远处的单侧尾界，得到平均绝对误差有界。回到零墙，环带宽度是 $N/\log N$ 量级，边界平均少了一个双对数。逐点结论还需要几何比较。那盘心呢？
-->

---
layout: inquiry
section: III
level: 2
label: Proof · The bulk lower bound
clicks: 3
---

# The missing height becomes the next target

<div v-if="$clicks<2" class="recursive-disk">

<DiskRecursion :inner="$clicks===1" />

<article v-if="!$clicks" class="copy">

For a lower bound at a bulk point, shrink the domain and the zero wall to concentric disks.

<div class="below">

Let $\mathfrak H_n(t)$ be the conditional mean at the centre for a wall at $-m_{2^n}+t$.

</div>
</article>

<article v-else class="copy enter">

Fix the boundary values. Halving the wall radius can only lower the mean.

<div class="below">

Under the original wall condition, the harmonic remainder is still small here.

</div>
</article>
</div>

<div v-if="!$clicks" class="copy bar centre-target">

The boundary average contributes $\textcolor{#104f7e}{t-2\sqrt g\log t}$ up to a bounded error.<br>
The centre has **zero weight** in this average. How high can it rise?

</div>
<div v-else-if="$clicks===1" class="copy enter control">

<div class="equation compact">

$$
\E\!\left[\max_{D_{2^{n-2}}}|\varphi^\perp|\ \middle|\ \text{wall condition}\right]\le C.
$$

</div>

Moving a flat wall by one unit changes the mean at the centre by at most one.

</div>

<article v-else class="copy recursion">
<div>

Halving the radius changes the depth of the minimum by only $O(1)$.

<div v-if="$clicks===2" class="equation compact">

$$
(-m_{2^n}+t)-\bigl(t-\textcolor{#a33f1c}{2\sqrt g\log t}\bigr)
= -m_{2^{n-1}}+\textcolor{#a33f1c}{2\sqrt g\log t}+O(1).
$$

</div>

</div>
<div class="equation recurrence">

$$
\mathfrak H_n(t)\ \ge\
\underbrace{t-\textcolor{#a33f1c}{2\sqrt g\log t}}_{\text{common lift}}
\ +\
\underbrace{\mathfrak H_{n-1}\bigl(\textcolor{#a33f1c}{2\sqrt g\log t}\bigr)}_{\text{next disk}}
\ -C.
$$

</div>
<div v-if="$clicks===2" class="enter">

<div class="question">What is still missing at the centre?</div>
<div class="equation compact">

$$
t-\mathfrak H_n(t)
\ \le\
\textcolor{#a33f1c}{2\sqrt g\log t}
-\mathfrak H_{n-1}\bigl(\textcolor{#a33f1c}{2\sqrt g\log t}\bigr)+C.
$$

</div>

Each step adds at most a constant to the shortfall.

</div>
<div v-else class="enter">

After $\log^\star t+O(1)$ steps the target is bounded. Since $\mathfrak H_n(t)\ge 0$,

<div class="equation compact">

$$
\mathfrak H_n(t)\ge t-C(1+\log^\star t).
$$

</div>
<div class="bar">

At the zero wall, $t=m_{2^n}$ and $2^n\asymp N$ for a bulk point $x$.

<div class="equation compact">

$$
\textcolor{#104f7e}{\E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]\ge m_N-C\log^\star N.}
$$

</div>
</div>
</div>
</article>

<style scoped>
.recursive-disk {display:grid;grid-template-columns:400px minmax(0,1fr);gap:52px;align-items:center;}
.centre-target {line-height:1.55;}
.control {text-align:center;}
.control .equation {font-size:31px;margin:7px 0 17px;}
.recursion .recurrence {font-size:37px;margin:26px 0 32px;}
.recursion .bar {margin-top:17px;padding-top:14px;}
.recursion .question {margin:30px 0 22px;}
</style>

<!--
我们来证内部下界。以内部点 $x$ 为圆心，先缩小零墙，再缩小场的区域，条件均值只会降低。看图，场的半径是 $2^n$，墙的半径是它的一半。把一般墙高下的中心均值记作 $\mathfrak H_n(t)$。刚才算出共同抬升是 $t-2\sqrt g\log t$，盘心还可以往上走。

[click] 给定原来橙色圆周上的值，里面是调和延拓加零边界自由场，再施加墙条件。原来的橙圈成了蓝圈，墙盘成了新场的区域。把墙的半径也减半，由 FKG，均值只会降低。扣掉调和延拓，墙就弯了。关键是即使在这个稀有事件下，调和余项在内半盘的最大绝对值，期望仍有界。把曲墙降平，损失多少？只把平墙升高一，影响至多是一。因为连外边界也升高一，均值只会更高，而此时整个场恰好平移一。

[click] 看第一行。半径减半，最深谷只浅了一个常数。用刚才的比较、调和项估计和边界平均的集中，把随机墙高换成这里的高度，平均只损失常数。看递推式里两个橙色的量。第一项少抬的，恰好是第二项要补的。把式子移项，这一轮的缺口最多比下一轮多一个常数。

[click] 每做一次，目标就取一次对数。做大约 log-star 次，剩下的目标有界，中心均值又非负，所以总损失至多是常数乘 log-star。回到零墙，在内部点可以放下半径和 $N$ 同阶的盘，这就证明了下界。树上到了叶子已经没有下一层，平面上还有一个更小的盘。
-->

---
layout: inquiry
title: One wall, two heights
label: Entropic repulsion · Fels, Louidor and M.
class: return-wall
clicks: 1
---

<Discussion>
<template #default>

# One wall, two heights

<HeightProfile summary />

<div v-if="!$clicks">

<div class="spread even heights">
<section>

**In the bulk**, for any domains $\sV\Subset\sW$<br>
$m_N+O(\log^\star N)$<br>
The depth of the deepest valley.

</section>
<section>

<span class="rust"><strong>Near the boundary</strong></span>, for convex $C^{1,1}$ $\sV$<br>
$m_N-2\sqrt g\,\log\log N+O(\log^\star N)$<br>
The height of the common lift.

</section>
</div>

<div class="question aside">

Can the error $O(\log^\star N)$ be replaced by a constant?

</div>

</div>

<div v-else class="thanks enter">Thank you for your attention!</div>
</template>

<template #geometry>

# Can the centre rise much higher?

<div class="spread wider">

<article class="copy">

For the **upper bound in the bulk**, put $M=N\log N$ and take $a>1+\operatorname{diam}(\sW)$.

<div class="below">

Move $x$ to any $z$ on the inner vertex boundary of $D_{M-aN}$. The translated domain fits inside $D_M$.

</div>

<div class="below">

Enlarge the field domain to $D_{2M}$ and the zero wall to $D_M$. Both changes increase the conditional mean at $z$.

</div>

<div class="aside">

Average these bounds with the equilibrium weights of $D_{M-aN}$ in $D_{2M}$.

</div>
</article>

<LargerDisk />

</div>
</template>

<template #estimate>

# The extra scale cancels the saving

Let $Y$ be that equilibrium average. The Gaussian entropy bound gives

<div class="equation compact navy">

$$
\begin{aligned}
\E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]^2
&\le 2\Var(Y)\log\frac{1}{\P(\Omega^{D_{2M}}_{D_M,+})}\\
&=\frac{\Cap^{D_{2M}}(D_M)}{\Cap^{D_{2M}}(D_{M-aN})}
(m_M-2\sqrt g\,\log\log M)^2+O(\log M).
\end{aligned}
$$

</div>

The ratio is $1+O(N/M)$. At $M=N\log N$,

<div class="equation compact">

$$
m_M-2\sqrt g\,\log\log M=m_N+o(1).
$$

</div>

<div class="aside">

Taking square roots gives the upper bound $m_N+O(1)$.

</div>
</template>
</Discussion>

<!--
一堵墙，两个高度。在边界附近，我们看到的是共同抬升。它停在 $m_N$ 以下，因为最后的 $2\sqrt g\log\log N$ 留给场的其余部分更便宜。在内部，一层层更小的圆盘把缺的高度补了回来，熵在二阶上也赢了。递推的每一步损失一个常数，加起来就是 log-star。这个误差是真实存在的，还是我们的证明带来的？能不能改进到有界？这还不知道。

[click] 谢谢大家。

**Optional discussion, after the talk.** 按 U 看上界的比较，再按一次看估计，第三次回到这一页。

第一屏：取一个大得多的圆盘，把 $x$ 平移到它内侧一个圆周上的每一点。对着图说明两次单调性比较：扩大场的区域，扩大零高度的墙，条件均值都只会变大。然后按平衡权重取平均。

第二屏：第一行是高斯变量的熵不等式。在事件的条件下对指数矩用 Jensen 不等式，再对参数取最优。平衡平均在无条件时的方差，是较小那个容量的两倍的倒数。两个容量之比与一相差圆环的相对宽度，用游动的逃逸估计得到。取 $M=N\log N$，多出来的尺度正好抵消省下的 $\log\log$ 项。平方里剩下的误差是 $\log N$ 的量级，除以 $m_N$ 的量级，高度的误差就有界。
-->
