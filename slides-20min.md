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
大家好，今天讲的是我和 Maximilian、Oren 合作的工作。这是一个随机界面，颜色的冷暖表示高度。

**［点击，墙放好后按 P 暂停］** 现在在中间这个圆盘上，高度零的地方放一堵硬墙。绿色的地方，界面还在墙下面。如果我们要求界面不能穿过这堵墙，它会变成什么样？用蒙特卡洛模拟, 每次随机挑一个格点，重新抽取它的高度。圆盘里的点，新高度不能低于墙。

**［按 P 继续］** 大家看，绿色越来越少，没了。不能穿墙的要求已经满足了。可是界面还在不断上升。

**［侧视］** 从侧面看，中间整片有一个拱起。我们从墙下往上看， 界面和硬墙之间还有一些空间, 像是受到了某种排斥。

**［画面慢转，不用按键］** 可是墙本身没有力，它只是不让界面穿过。这个排斥来自界面随机的起伏，所以叫熵排斥。那么，硬墙到底会把界面推多高？这就是今天的问题。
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
这个界面就是离散高斯自由场，简称 GFF。有限区域 $W$ 的每个格点上有一个随机高度，它们是联合高斯的，均值为零。在 $W$ 外面高度都是零，所以界面被钉在边界上。
协方差是格林函数：随机游动从 $x$ 出发，离开 $W$ 之前平均访问 $y$ 多少次。

[click] 再看它的密度。指数里是一个求和，每条边贡献两端高度差的平方。这个和就是界面的能量：界面起伏得越厉害，能量越高，出现的可能性就越小。

物理里，可以把它想成两种相之间的分界面，比如水和水蒸气。表面张力想把界面拉平，但分子热运动又让它不断起伏。
-->

---
layout: definition
label: The model
class: field-definition
clicks: 3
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
先说格点怎么取。$\sW$ 是平面上的一个有界区域。把它放大 $N$ 倍，里面的整数格点就是 $W_N$。

[click] 这是 $N=8$。图里把坐标又除以了 $N$，所以蓝色的轮廓不动。我们关心的是 $N$ 趋于无穷时，$W_N$ 上的 GFF。

[click] $N=16$，网格细了一半，原来的格点都还在。

[click] $N=32$，格点越来越密，慢慢填满整个区域。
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
现在放硬墙。再取一个区域 $\sV$，紧包含在 $\sW$ 里面，用同样的办法取格点，记作 $V_N$。硬墙放在 $V_N$ 的下方，高度为零。在物理里，它是界面不能穿过的基底, 比如固体表面。因为对称性, 我们可以考虑在 $V_N$ 上，界面总是在墙上方的情况。

[click] 所以我们对一个事件取条件：$V_N$ 上所有的高度同时非负。这是一个稀有事件，$N$ 变大的时候，它的概率趋于零。

[click] 这里画的是满足约束的一个例子。这个蓝点在零以下。这是允许的，因为它在硬墙区域外面。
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
场怎样才能待在墙的上方？先看什么都不做：平均高度是零，场照常起伏，大约一半的格点都在墙下面。要它碰巧全部待在墙上方，概率极小。所以我们把场抬高一些，严格说，是调整它在硬墙区域上的平均高度。

[click] 抬多少呢？先抬到最深谷典型深度的一半。这还不够，深谷仍会碰到墙，所以场还必须压住向下的起伏。

[click] 再抬高一倍，抬到最深谷的典型深度 $m_N$。这时场基本可以照常起伏，不用再压。当然，这一段是挑出来的，别的样本仍可能穿过墙。

[click] 所以有两种办法：抬得少，能量代价小，但起伏受限；抬得多，起伏自由，但能量代价大。场自己会怎么选？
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
刚才抬多高是我们定的，现在让场自己决定。抬得高，要付出能量，因为界面在外边界上必须回到零。抬得低，要损失熵，因为向下的起伏被压住，能选的形状少了。能量和熵，哪一个赢？还是会有折中？怎么判断呢？

[click] 我们比较两个数。左边，在硬墙的条件下，固定一点 $x$，看它的平均高度，这叫排斥高度。右边，把墙撤掉，看最深的谷平均有多深。如果这两个数一致，就是熵赢了：场宁可多付能量，也要保住起伏的自由。如果左边明显更小，说明能量和熵有一个平衡或者折中。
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

**Mean, in a box.** Bramson and Zeitouni, *Comm. Pure Appl. Math.* 2012<br>
**Limit law.** Bramson, Ding and Zeitouni, *Comm. Pure Appl. Math.* 2016<br>
**Extremal process.** Biskup and Louidor, *Comm. Math. Phys.* 2016, 2020, *Adv. Math.* 2018

</div>

<!--
先看右边，也就是没有墙的情形。在一个固定的格点 $x$ 上，高度 $h_x$ 的方差是 $g\log N$，所以典型的高度是 $\sqrt{\log N}$ 的量级。

[click] 圆盘里有 $N^2$ 量级的格点。如果它们相互独立，这很容易算，但是它们强相关。最深的谷有多深？

[click] 答案是这个 $m_N$，误差有界。

先看第一项，$2\sqrt g\log N$。它和独立的情形完全一样，比一点处的典型高度 $\sqrt{\log N}$ 大得多。

再看第二项。独立时系数是四分之一，这里是四分之三，正好三倍。直观上，正相关让低点成簇出现，有效的独立点变少了，所以谷稍微浅一点。这个三倍不是平面特有的：有一大类场，两点的相关性随距离按对数衰减，它们都是这样，等会我们还会看到。

后面我们一直用 $m_N$ 当尺子。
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

For a smooth wall region $\sV\Subset\sW=(0,1)^2$,

<div class="display">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
\sim 2\sqrt g\,\log N
$$

</div>

uniformly in $x\in V_N$.

<div class="credit">Bolthausen, Deuschel and Giacomin, <em>Ann. Probab.</em> 2001</div>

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
回到硬墙之上，场会被推到多高的问题？Bolthausen、Deuschel 和 Giacomin 求出了首项：在硬墙区域里的每一点，包括边界上，排斥高度的渐进都是 $2\sqrt g\log N$。

[click] 虚线是最深谷地的深度，排斥高度正好升到这里。所以按刚才的标准，至少在一阶渐进上，熵赢了。

熵总是会赢吗？我们看两个别的模型。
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

Take the infinite-volume GFF on $\Z^d$, $d\ge3$, with a hard wall on the box $D_N=(0,N)^d\cap\Z^d$.

<RatioMorph :step="$clicks">A compromise already at first order.</RatioMorph>

<div class="credit">

Here $G(0)=\Var(h_0^{\Z^d})$.<br>
Bolthausen, Deuschel and Zeitouni, *Comm. Math. Phys.* 1995

</div>
</article>

<HeightComparison :step="$clicks" />

</div>

<!--
不是。看三维和更高维，这是 Bolthausen、Deuschel 和 Zeitouni 的结果。大家看这条线往下降：在三维，排斥高度只有最深谷深度的百分之八十二左右。

[click] 一般的维数，比值是 $\sqrt{2/d}$。代入 $d=2$ 正好是一，和平面一致。为什么高维抬不到顶？因为场变得更加独立了，抬高一个点，带不动远处的点，所以整体抬高的能量非常昂贵。场就希望少抬高一些，然后把剩下的深谷一个个压住。这样在一阶上就有折中了。

那么，有没有和平面更像、又更简单的模型呢？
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
-\E\Big[\min_{y\in\mathbb L_n}h_y^{\mathbb T_n}\Big]=m_n^{\mathbb T}+O(1),
$$

$$
m_n^{\mathbb T}=c_0 n-\frac{3}{2c_0}\log n,\qquad c_0=\sqrt{2\log 2}.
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
=m_n^{\mathbb T}-\underbrace{c_0\log_2n}_{\text{height saved}}+O(1).
$$

</div>

<div class="question">A compromise at second order.</div>
<div class="credit">Roy, <em>J. Appl. Probab.</em> 2024 · Fels, Hartung and Louidor, arXiv 2024</div>
</div>
</div>
</article>

<article v-else class="copy enter">

**Repulsion height at a fixed leaf** $x\in\mathbb L_n$

<div class="equation compact">

$$
\E[h_x^{\mathbb T_n}\mid\Omega_n^+]=m_n^{\mathbb T}-c_0\log_2 n+O(1).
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
<div class="credit">Conjecture: Fels, Louidor and Wu, arXiv 2026</div>
</article>
</div>

<style scoped>
.tree-comparison {grid-template-columns:382px minmax(0,1fr);gap:40px}
.tree-comparison .bar {margin-top:18px;padding-top:15px}
.tree-comparison .question + .credit {margin-top:8px}
</style>

<!--
我们看一个更简单的模型：二叉树。从根出发，每个点分成两支，一共分 $n$ 代。根固定在零，能量和平面一样，每条边贡献一个平方。这个场长什么样？

[click] 从根出发，每走一条边，就加上一个独立的高斯步。大家看，每一步都带动后面的整棵子树。所以两片叶子分开得越晚，共同走过的路越长，高度就越接近。这叫分支随机游动。

[click] 最深的谷也是一个首项，减去一个对数修正，系数又是独立情形的三倍。墙只放在叶子下面，锈红色的叶子都低于墙。

[click] 现在要求所有的叶子都非负。在一阶上，排斥高度和最深的谷一样，熵赢了，和平面一样。

[click] 但是把图放大，看二阶：排斥高度低了一截，差距是 $c_0\log_2 n$。所以这里也有折中：场少抬一点，省下能量。这是 Roy，以及 Fels、Hartung 和 Louidor 的结果。

[click] 回到平面。平面上离得越近的两点，高度也越接近，就像分开得越晚的叶子。树上每过一代，相当于平面上距离缩小一半，所以树的代数 $n$，对应平面上的 $\log N$。最深的谷，两边连第二项都对得上。那么排斥高度呢？我的合作者 Fels 和 Louidor，之前和 Wu 一起，由树的结果猜测：平面上也有类似的差距，量级是 $\log\log N$。这个猜测很自然。大家猜，是这样吗？

**停三秒。**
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
答案是：在内部，不是这样。我发现，在内部，这个差距会被补上。先看图：树上有一截差距，平面上的差距却合上了。

准确的说法是这样。在 $\sW$ 里面取一个区域 $\sV$，墙就放在 $\sV$ 上。所谓内部，是说 $x$ 到墙区域边界的距离，至少是 $N$ 的一个固定比例。这时排斥高度就是 $m_N$：上界只差一个常数，下界只差 log-star。log-star 就是反复取对数，要取多少次才降到一以下。哪怕 $N$ 是十的一百万次方，它也只有四，比猜测里的 $\log\log N$ 小得多。所以在内部，熵在二阶上也赢了。

[click] 这里的区域是任意的，边界甚至可以是分形，形状只影响常数。那么边界附近呢？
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
在内部，高度是 $m_N$。所以第一个猜测是：整块区域像平板一样，一起抬高 $m_N$，就是图上这个平顶。到了墙的外面，再调和地降到零。但是靠近边界的点，真的也有这么高吗？

[click] 请看这个黑点往外走。以它为中心，放一个不出边界的最大圆盘，它的高度，就是这个圆盘里最深谷的深度。越靠近边界，圆盘越小，高度就越低，所以平顶变成了圆顶。但是到了锈红色这一圈，高度不再下降。出了墙，再调和地降到零。

[click] 把曲面从中间切开，从侧面看，这就是定理的第二部分。这里要求墙的区域是凸的，边界足够光滑。看方括号里的下标：蓝色是 $x$ 到边界的距离，锈红色是 $N/\log N$，两个里面取大的。前面的 $\psi$ 管墙的外面：在墙上它等于一，出了墙就降到零。

[click] 把边界附近放大。如果只看圆盘，高度会沿着蓝色虚线一直掉下去，但场没有跟着掉：离边界 $N/\log N$ 以内，它停在同一个水平。这个水平比 $m_N$ 低大约 $2\sqrt g\log\log N$，比误差 log-star 大得多。所以猜测里的那个差距，在这里真的出现了。这个现象，我们是不是见过？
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
<div class="question" style="color:var(--ink)">On the tree, every leaf is at the boundary.</div>
</HeightGauges>

<!--
见过，就在树上。看左边和右边这两列：都低了一截，量级都是 $\log\log N$。树上相当于少了最后 $\log_2 n$ 代，平面上相当于圆盘缩小到了 $N/\log N$。树上每过一代，就相当于距离缩小一半，所以这其实是同一件事。

为什么平面上只在边界附近？因为叶子就是树的边界，每片叶子都在边界上。而平面上绝大多数格点都在内部，就是中间这一列：没有差距，熵赢了。

所以折中确实存在，只是要找对地方。

**停一下，再翻页。**
-->

---
layout: chapter
section: III
title: III. Ideas of the proof
level: 1
plain: true
clicks: 0
---

# Ideas *of the proof*

<!--
那么，这两个高度是怎么来的？下面讲证明的想法，分三步。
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

<div class="wall-split">
<div :class="$clicks<1?'later':'enter'">

Suppose

$h^{W_N}\ge -m_N+t$

($t=m_N$: hard wall event)

</div>
<div :class="$clicks<1?'later':'enter'">

with common lift

$\textcolor{#104f7e}{t-s}$

</div>
<div :class="$clicks<2?'later':'enter rest'">

Then the remaining field satisfies

$\varphi^\perp+h^{V_N^\circ}\ge\textcolor{#a33f1c}{-m_N+s}$

</div>
</div>

<style scoped>
/* The same columns as the four pictures. Each bracket covers the pictures it speaks about. */
.wall-split {display:grid;grid-template-columns:1fr 38px 1fr 38px 1fr 38px 1fr;text-align:center;margin-top:6px;}
.wall-split>div {border-top:2px solid var(--hair);padding-top:14px;}
.wall-split>div:nth-child(2) {grid-column:3;}
.wall-split>div:nth-child(3) {grid-column:5/-1;}
.wall-split>.rest {border-color:var(--rust);}
.wall-split p {margin:0;font-size:23px;}
.wall-split p+p {margin-top:10px;font-size:31px;white-space:nowrap;}
.wall-split p+p+p {margin-top:8px;font-size:20px;color:var(--muted);}
.wall-split .later {visibility:hidden;}
</style>

<!--
第一步，把场拆开。看左边和右边的两圈绿点：同一圈边界，左边的高度在起伏，右边却处处为零。左边的边界值去哪儿了？拆成了中间两项：一块平板，加上一个平均为零的调和部分。平板的高度，就是边界上的加权平均，我们叫它共同抬升。请记住，它只看边界，后面会用到。加墙之前，右边三项相互独立。这个分解来自 Fels、Louidor 和 Wu 之前的文章。

[click] 现在加墙，放在 $-m_N+t$，$t=m_N$ 就是硬墙。假设平板只抬了 $t-s$，少抬了 $s$。

[click] 那么这个 $s$，就要由后面两项自己承担：它们加起来，必须处处不低于 $-m_N+s$。留多大的 $s$ 最划算？
-->

---
layout: inquiry
section: III
level: 2
label: Proof · The cost of the wall
clicks: 3
---

# Balancing energy and entropy

<div v-if="$clicks<2" class="layer-spread">

<AnnulusBoxes :step="$clicks" />

<article v-if="!$clicks" class="copy">

$$
\min_B h^{V_N^\circ}\approx\textcolor{#104f7e}{-m_R}
$$

It just touches the wall when

$$
\begin{aligned}
&{\textcolor{#104f7e}{-m_R}}=\textcolor{#a33f1c}{-m_N+s}+O(1)\\[8pt]
&\Longrightarrow\ R\asymp N\textcolor{#a33f1c}{e^{-s/(2\sqrt g)}}
\end{aligned}
$$

</article>

<article v-else class="copy enter">

$N/R\asymp\textcolor{#a33f1c}{e^{s/(2\sqrt g)}}$ boxes,<br>
each costing order one.

<div class="bar shown">

We show that

$$
\begin{aligned}
&\P\bigl(\varphi^\perp+h^{V_N^\circ}\ge\textcolor{#a33f1c}{-m_N+s}\bigr)\\
&\qquad=\exp\bigl\{-\Theta\bigl(\textcolor{#a33f1c}{e^{s/(2\sqrt g)}}\bigr)\bigr\}
\end{aligned}
$$

</div>

</article>
</div>

<article v-else class="copy pricing">

By independence, the costs add.

<div class="equation total">

$$
\underbrace{\textcolor{#104f7e}{c\,(t-s)^2}}_{\text{energy: common lift}}
\quad+\quad
\underbrace{\textcolor{#a33f1c}{\Theta\!\left(e^{s/(2\sqrt g)}\right)}}_{\text{entropy: remaining field}}
$$

</div>
<div v-if="$clicks===3" class="enter">

Minimising over $s$ gives $\;\textcolor{#a33f1c}{s=2\sqrt g\log t+O(1)}$.

<div class="found">

The <mark>common lift</mark> concentrates around $\textcolor{#104f7e}{t-2\sqrt g\log t}$.

</div>
<div class="hard">

At the hard wall, $t=m_N$, this is $\textcolor{#104f7e}{m_N-2\sqrt g\log\log N}=m_{N/\log N}+O(1)$.

</div>
</div>
</article>

<style scoped>
.layer-spread {display:grid;grid-template-columns:427px minmax(0,1fr);gap:48px;align-items:center;min-height:405px;}
.layer-spread article {display:grid;gap:24px;font-size:30px;}
.layer-spread article :deep(:is(p,.katex-display)) {margin:0;}
.layer-spread :deep(.katex-display) {font-size:36px;text-align:left;}
.layer-spread :deep(.katex-display>.katex) {text-align:left;}
.layer-spread .shown {display:grid;gap:14px;margin:4px 0 0;padding-top:22px;}
.pricing .total {font-size:40px;margin:30px 0 38px;}
.pricing .enter {font-size:28px;text-align:center;}
.pricing .enter :deep(p) {margin:0;}
.pricing .found {margin-top:26px;}
.pricing .hard {margin-top:26px;padding-top:24px;border-top:1px solid var(--hair);}
</style>

<!--
第二步，算代价。先看剩下的场：要让它处处不低于这堵墙，代价有多大？看离边界距离大约是 $R$ 的这一圈，放一个橙色盒子，盒子里最深的谷大约是 $-m_R$。离边界越近，谷越浅，本来就碰不到墙；越往里，谷越深。选一圈，让谷底刚好碰到墙，就解出了 $R$。

[click] 在这一圈，每个盒子的代价是常数，大约能放 $N/R$ 个，随 $s$ 指数增长。再往里，盒子太少；再往外，几乎不用付代价。所以这一圈决定了总代价。当然，盒子之间并不独立，还有那个随机的调和部分，这是技术上最难的地方。我们证明了：算上这些，代价的量级不变。

[click] 两部分独立，所以代价相加。蓝色是能量：平板抬得越高越贵。锈红色是熵：留给剩下的场越多，也越贵。

[click] 那就求最小。少抬一个单位，能量省下 $t$ 的量级；指数那一项也到这个量级时，就平衡了，所以 $s$ 是 $2\sqrt g\log t$。取 $t=m_N$ 回到硬墙，正好少了 $2\sqrt g\log\log N$，这就是边界附近的高度。可是内部并没有少，它是怎么补回来的？
-->

---
layout: inquiry
section: III
level: 2
label: Proof · Smaller and smaller disks
clicks: 2
---

# Lower bound in the bulk by iteration

<div class="recursive-disk">

<DiskRecursion :inner="$clicks>0" />

<article class="copy">

Let $H_N(t)$ be the mean height at $x$<br>
when the wall is at $-m_N+t$.

<div v-if="!$clicks">

The common lift only sees the boundary of the wall. **The centre can rise further.**

</div>
<div v-else class="enter">

After the common lift, the **same problem**<br>
remains on half the scale:

</div>
</article>
</div>

<div v-if="$clicks" class="enter step">

$$
H_N(t)\;\ge\;\underbrace{t-\textcolor{#a33f1c}{2\sqrt g\log t}}_{\text{common lift}}
\;+\;\underbrace{H_{N/2}\bigl(\textcolor{#a33f1c}{2\sqrt g\log t}\bigr)}_{\text{half the disk, lower wall}}\;-\;C
$$

</div>
<div v-if="$clicks>1" class="enter iterated">

About $\log^\star N$ steps from $t=m_N$ give

$$
\textcolor{#104f7e}{\E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]\ge m_N-C\log^\star N.}
$$

</div>

<style scoped>
.recursive-disk {display:grid;grid-template-columns:400px minmax(0,1fr);gap:52px;}
.recursive-disk article {display:grid;gap:26px;align-content:start;padding-top:32px;font-size:30px;}
.recursive-disk article :deep(p) {margin:0;}
.step :deep(.katex-display) {font-size:34px;margin:0;}
.iterated {display:flex;align-items:center;justify-content:center;gap:26px;margin-top:10px;border-top:1px solid var(--hair);padding-top:12px;font-size:28px;}
.iterated :deep(:is(p,.katex-display)) {margin:0;}
.iterated :deep(.katex-display) {font-size:34px;}
</style>

<!--
第三步，补回来。我的想法是：共同抬升只看墙的边界，盘心不在里面，所以可以在更小的盘上再抬一次。看这张图：场在半径为 $N$ 的盘上，墙在一半的盘上，盘心是 $x$。墙放在 $-m_N+t$ 时，盘心的平均高度记作 $H_N(t)$。

[click] 先做一次共同抬升，得到第一项。抬完以后，看橙色圆盘里面：还是同一个问题，只是盘小了一半，墙低了很多。看两处红色：第一项少掉的 $2\sqrt g\log t$，正好是第二项里新的墙高。它没有丢，留给了下一次抬升。每一步真正损失的，只有一个常数。

[click] 从 $t=m_N$ 开始，每做一次，$t$ 就取一次对数，所以大约 log-star 次就结束了。每次损失一个常数，加起来就是常数乘 log-star，这就证明了下界。树上的叶子已经到了尽头，没有下一层；而在平面的内部，还有一个更小的盘。
-->

---
layout: inquiry
title: One wall, two heights
label: Entropic repulsion · Fels, Louidor and M.
class: return-wall
clicks: 1
---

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

<!--
一堵墙，两个高度。开头我们问：硬墙到底会把界面推多高？现在可以回答了。在内部，推到最深谷的深度 $m_N$：熵赢了，在二阶上也赢。在边界附近，要再低 $2\sqrt g\log\log N$：这里是折中，场少抬一点，省下能量。为什么不一样？内部的点周围还有更小的盘，可以一次次补上去；而边界附近，放不下够大的盘。

还剩一个问题：log-star 这个误差，能不能换成常数？我们还不知道。

[click] 谢谢大家。
-->
