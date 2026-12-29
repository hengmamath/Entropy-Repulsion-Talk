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
Warm peaks rise above zero and blue valleys dip below it.
Now put a disk at height zero under the middle of the interface.
Each green dot on the disk marks a site where the field is still negative. Watch the clusters break up. The last few dots grow a little and darken so you can see them. The green disk itself shows only where the field dips below it.
At each step we choose one interior site uniformly with replacement and resample its height given its four neighbours. Inside the disk we truncate the Gaussian at zero.
During initialization a negative site inside the disk disappears from the map the first time we update it. Once the count reaches zero the field satisfies the constraint.
Watch the mean outside the disk. The neighbouring heights transmit the effect of the wall beyond its boundary.
The two means are spatial averages of the current configuration. Playback speeds up. Updates per site gives the total number of draws divided by the number of interior sites.
After about five hundred updates per site the averages rise only slowly. Then the field stops. The view turns until one edge of the square faces us, and sinks. It rests for a moment in the side view and ends below the wall, looking up through it while the view keeps turning slowly. From every side, the blue spikes hang down only outside the disk.
This is one finite trajectory. How high is the conditional mean at a point deep inside the disk?
This is joint work with Maximilian Fels and Oren Louidor.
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
**8 s · reach 01:48**

Let’s define the field and the wall, then ask how high the field rises at a point inside the disk.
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
Here is an unconstrained sample on a square with N = 128 and seed 222. It turns once in 30 seconds.
Look at the boundary of the square. The field is pinned to zero there and outside.
Drag to rotate it or switch to the heatmap and point to a site. Both views use the same field.
The covariance is the Green function of simple random walk killed on leaving W. It counts the starting visit. Its inverse on W is the negative discrete Laplacian with zero boundary conditions.
[click] The density is with respect to Lebesgue measure on the heights in W. In the sum, extend h by zero outside W.
In physics this is a model for the interface between two phases, say a liquid and its vapour. Heat makes it fluctuate. Surface tension pulls it flat. For small slopes the extra area is about half the gradient squared. So the sum is an energy, and the GFF is its Gibbs measure.
Fix all heights except one. Its conditional law is Gaussian with variance one and mean equal to the average of its four neighbours. In the opening animation, we truncate this Gaussian at zero inside the disk.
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
Throughout, a domain is nonempty, bounded, open and connected.
Imagine enlarging the domain by a factor of N and keeping the integer lattice sites inside it.
[click] We study the field on W_N as N tends to infinity. To fit the picture on the screen, divide all coordinates by N again. The blue outline stays fixed.
[click] Each time N doubles, the old sites remain and the mesh size halves.
[click] We will use the same construction for the region carrying the wall.
-->

---
layout: question
label: The model
class: wall-event
clicks: 2
---

# A hard wall at height zero

::body::

Fix $\sV\Subset\sW$. Place a **hard wall** over $V_N$.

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
Keep the same domain and mesh size of 1/32. The orange disk is the region carrying the wall at height zero.
In physics the wall is a substrate that the interface cannot cross. The question goes back to the study of wetting.
Inside the disk the field must be nonnegative. Outside the disk, within the blue domain, either sign is allowed.
[click] We condition on all the sites in the disk being nonnegative at the same time.
[click] The field is fixed at zero outside the domain. This configuration comes from a finite run of heat-bath updates.
Every site in the disk is nonnegative. The blue dot on the left is below zero, which is allowed because it lies outside the disk.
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
We see only the patch above the disk. Each column fixes a spatial average over
the disk. These levels are chosen for comparison. They are not estimates of
the conditional expectation at a site.

At zero mean the field crosses the wall. Inside the disk we update pairs of
sites by heat bath at fixed sum, so the disk average stays constant.
[click] At half the usual extreme scale, the wall rules out deep valleys.
Only this middle chain restricts both updated heights to be nonnegative.
[click] At m_N the fluctuations have more room. We selected a 30-second
run without crossings. Other runs at this same height can cross the wall.
[click] Compare the two ways to clear the wall. The larger lift costs more
energy but allows a wider range of downward fluctuations.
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
**1 min 06 s · reach 09:36**

In the last experiment we chose the disk average ourselves. Now let the field choose how far to rise. A larger lift costs energy, but it leaves room for deeper valleys. How can we tell which effect wins?

[click] How deep is the deepest valley without the wall? And how high does the field rise when we impose the wall?

On the left, fix a site $x$ well inside the disk before sampling. Condition on every site in the disk being nonnegative, then take the mean height at that one site.

On the right, remove the wall. Find the lowest point in each sample, reverse the sign and average. Its location can change from sample to sample. Let’s start on this side.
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
**1 min 48 s · reach 11:24**

Follow the ring as the surface turns. The minimum in this sample is minus 5.77. To get a sense of its depth, first pick a site without looking at the field. The diagonal Green function gives the variance there.

[click] Now let the sample pick the site. The disk has order $N^2$ sites, but neighbouring heights are strongly correlated. How deep is the deepest valley? Think about how the answer grows with $N$.

[click] It is of order $\log N$, much deeper than the typical size at one site, which is of order $\sqrt{\log N}$. If the sites were independent, we would get the same first term. The correlations only change one quarter to three quarters in the second term. The blue line is the ruler for the rest of the talk. The number under the picture is one signed minimum. Reverse the sign and average over free samples to get the quantity on the left. By symmetry this is the expected maximum.

Bramson and Zeitouni give this expansion in a box. For the disk, put a box inside it and enclose the entire field domain in a larger box, both of side comparable to $N$. Enlarging the domain adds an independent centred harmonic field. By convexity this can only increase the expected maximum. Both bounds have the same two terms.

Much more is known in a box, including the limit law and the extremal process. For our comparison, remember just the two terms in the mean. Put the wall back and fix a site in the bulk. Does its conditional mean match both terms?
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
**45 s · reach 12:09**

Put the wall back. The dashed line is the depth of the deepest valley. How far up does the field go? Bolthausen, Deuschel and Giacomin found the leading term of the conditional mean. In their square, the answer is uniform over the whole wall region. Even a site right at the boundary has this same leading term.

[click] It goes all the way up to the dashed line. To first order the field makes room for the full depth. So entropy wins. Does entropy always win? Let us look at two other models.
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
**30 s · reach 12:39**

Bolthausen, Deuschel and Zeitouni studied dimension three and higher. Take the infinite-volume field and put the wall under a box. Watch the line drop. In three dimensions the repulsion height is only about eighty-two percent of the depth of the deepest valley.

[click] Put the repulsion height over the depth of the valley. The variance and the log N cancel. What is left is the square root of two over d, so the ratio falls further as the dimension grows. We see a compromise already at first order. What about a model closer to the plane?
-->

---
layout: inquiry
level: 2
label: A guide for the plane
clicks: 6
---

# The GFF on a binary tree

<div class="spread tree-comparison">

<TreeField v-if="$clicks<4" :step="Math.max(0,$clicks-1)" />
<HeightComparison v-else tree :step="$clicks-3" />

<article v-if="$clicks<3" class="copy">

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

<article v-else-if="$clicks<6" class="copy enter">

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

<div v-if="$clicks===3" class="bar">

**Hard wall at the leaves** $\mathbb L_n$

<div class="equation compact">

$$
\Omega_n^+=\big\{h_y^{\mathbb T_n}\ge 0\text{ for all }y\in\mathbb L_n\big\}.
$$

</div>

</div>
<div v-else class="bar enter">

**Repulsion height at a fixed leaf** $x\in\mathbb L_n$

<div v-if="$clicks===4">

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
**1 min 31 s · reach 14:10**

On the tree the GFF has the same kind of energy as on page three, one square for each edge. The root is pinned at zero. What does it look like?

[click] A tree has no loops, so the steps along the edges are independent standard Gaussians. This is a branching random walk.

[click] Turn the tree on its side. Now up means height. Watch one step move the whole subtree below it. Follow the blue path and add its steps.

[click] Look for the deepest valley among the leaves. Its expected depth has a linear term and a logarithmic correction. The wall stands under the leaves only. The rust leaves are below it.

[click] Now condition every leaf to be nonnegative. At a fixed leaf, entropy wins at first order, just as in the plane.

[click] Zoom in. Roy found a gap of order $\log n$. Fels, Hartung and Louidor identified it up to a bounded error. The logarithm here is to base two. The compromise changes the second term.

[click] Think of $n$ generations as $\log N$ scales. Fels, Louidor and Wu conjectured a similar gap in the plane. Does the plane follow the tree?

**Pause for three to five seconds.**

What would you guess?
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
**6 s · reach 14:16**

Let me now tell you what we found.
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
**1 min 14 s · reach 15:30**

The conjecture was a gap of order $\log\log N$, as on the tree. Watch the picture on the right. In the bulk of the plane the gap closes. Here is the precise statement. Bulk means that x keeps a fixed fraction of N away from the boundary of the wall. There the repulsion height is $m_N$. The upper error is bounded and the lower error is log-star. Start at $N$ and keep taking natural logarithms until the result is at most one. The number of steps is $\log^\star N$. This is negligible next to $\log\log N$. Before, we knew that entropy wins at first order. In the bulk it also wins at second order.

[click] The theorem holds for any two domains. Watch the disk turn into a Koch snowflake. The dashed curve still marks the same distance from the boundary. Even the outer boundary could be fractal. The shape does not matter for the first two terms. The constant depends only on the two domains. The margin decides how large N has to be. This was the bulk. Did the whole disk rise that far?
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
**1 min 46 s · reach 17:16**

We know the height in the bulk. Suppose the whole disk rose by $m_N$ as one piece. That is this flat top. Outside the wall, the height falls harmonically to zero. Move the site outwards. What should happen?

[click] Follow the dot. The surface grows behind it. Inside, the height is m of the distance to the boundary. That is the depth of the deepest valley in the largest disk that still fits around x. Then the dot reaches the rust ring and the height stops falling. Outside the wall we see the harmonic extension. We draw the main term only.

[click] Cut the surface through the centre and look at the cut from the side. Now the second part of our theorem, for a convex wall region with a smooth boundary. One formula covers every site of the outer domain. Its colours match the curve. The factor psi is the chance that a walk from x reaches the wall region before it leaves the outer domain.

[click] Now zoom in on the boundary. The dashed curve keeps falling. The field does not follow it. Within distance $N/\log N$ of the boundary the height stays at one level, up to log-star. That level is below $m_N$ by about $2\sqrt g\,\log\log N$. This is the order of the second term in $m_N$. So near the boundary there is a loss at second order. Have we seen this before?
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
**36 s · reach 17:52**

Yes, on the tree. Put N equal to $2^n$ and compare the two levels. Depth $n-\log_2 n$ on the tree becomes the scale $N/\log N$ in the plane. So the two gaps agree, not only in order. Why there? By symmetry, every leaf of the tree counts as boundary. In the plane only a small fraction of the sites do. The compromise is there. We just had to look in the right place. What fixes the height near the boundary?
-->

---
layout: chapter
section: III
title: III. The cost of the hard wall
level: 1
clicks: 0
---

# The cost of <br> *the hard wall*

What fixes the height near the boundary?

<!--
**14 s · reach 18:06**

That was the result. Now the idea of the proof. What does the wall cost? We lift the whole disk as one piece. Then we suppress the deep valleys that remain, just inside the boundary, in these boxes. Start with the lift.
-->

---
layout: inquiry
section: III
level: 2
label: The energy of a shift
class: potential
clicks: 3
---

# Capacity and the common lift

<div class="spread">
<article class="copy">

<div v-if="$clicks<2">

Lift every site of $V_N$ by one unit. Keep the height zero off $W_N$.

<div class="below">

The quadratic cost of a shift by $f$ comes from the density on page 3.

<div class="equation compact">

$$
\tfrac12\cE(f,f)=\tfrac12\langle f,-\Delta f\rangle.
$$

</div>

</div>

<div v-if="!$clicks" class="question aside">

Can we lower the energy by changing only the heights outside the disk?

</div>

<div v-else class="enter">

The minimiser $\psi$ is **harmonic** on $W_N\setminus V_N$. Its energy is the capacity

<div class="equation compact navy">

$$
\Cap^{W_N}(V_N)=\tfrac12\cE(\psi,\psi).
$$

</div>
</div>
</div>

<div v-else-if="$clicks===2" class="enter">

Where in $W_N$ can $-\Delta\psi$ be nonzero?

<div class="aside">

Only on the **inner vertex boundary** of $V_N$.

</div>

<div class="below">

There, the value is the probability of exiting $W_N$ before returning to $V_N$.

</div>

<div class="equation compact navy">

$$
\overline{\mathrm{esc}}_{V_N}
=\frac{-\Delta\psi}{2\Cap^{W_N}(V_N)}
\quad\text{on } W_N.
$$

</div>

These weights sum to one.

</div>

<div v-else class="enter">

Project the free field onto $\psi$ in the Dirichlet inner product.

<div class="equation navy">

$$
\frac{\cE(h^{W_N},\psi)}
     {\cE(\psi,\psi)}
=\langle h^{W_N},\overline{\mathrm{esc}}_{V_N}\rangle .
$$

</div>

This **weighted boundary average** is the common lift, constant on the disk.

<div class="aside">

It is Gaussian with variance
$\displaystyle\frac{1}{2\Cap^{W_N}(V_N)}$.

A lift by $a$ costs $\Cap^{W_N}(V_N)\,a^2$, and the capacity **stays bounded** as $N\to\infty$.

</div>

</div>
</article>

<CapacitorView :step="$clicks" />

</div>

<!--
**3 min 36 s · reach 21:42**

Imagine raising every site in the disk by one unit. How can we pick out this direction in a random surface? The energy gives us a way.

Why not use the arithmetic average? A bump strictly inside the disk changes that average without moving one boundary site. Instead, let us find the cheapest way to lift the entire disk by one unit.

Start with a plateau and a cliff. Here minus Delta means the value minus the average of its four neighbours. The energy is exactly the quadratic form in the exponent of our density. Each undirected edge appeared twice on page three.

[click] Keep the plateau and the outer zeros fixed. Watch the energy drop from 17.50 to about 1.88. We interpolate towards the minimiser. No heat bath is running. Vary one free coordinate. Vanishing derivative says its value is the average of the four neighbours. This determines the whole continuation. It is the function psi from the theorem. Its energy is our discrete capacity.

[click] Now look down. Apply minus Delta to this cheapest profile. Outside the disk it vanishes by the equation. Inside, away from the boundary, it vanishes because the profile is constant. On the boundary, use the random walk interpretation. The profile is the probability of hitting the disk before exiting the square. Take one step from the boundary and subtract that probability from one. These orange weights are the escape probabilities, normalised by their sum. Even on this round patch the largest weight is more than three times the smallest. The sum before normalisation is twice the capacity because the profile equals one on their support.

[click] Write down the coefficient of an orthogonal projection. Moving the Laplacian onto the profile gives exactly this weighted average. It has a particularly simple law. The field is a standard Gaussian in the energy inner product. A unit direction has variance one, so this coefficient has variance the reciprocal of the squared norm. So lifting the whole disk by a costs the capacity times a squared. The capacity converges as N grows. The number of sites does not enter the price. What is left when we remove this lift?
-->

---
layout: inquiry
section: III
level: 2
label: Following Fels, Louidor and Wu, arXiv 2026
class: field-split
clicks: 3
---

# An orthogonal decomposition

<FieldIdentity :step="$clicks" />

<div class="steptext gap">

<div v-if="!$clicks">Before conditioning, the three terms on the right are <strong>independent</strong>.</div>
<div v-else-if="$clicks===1" class="enter">

The interior GFF is **zero at all 96 boundary sites** in this example.

</div>
<div v-else-if="$clicks===2" class="enter">

The harmonic part has **weighted boundary average zero**. Redraw the interior?

</div>
<div v-else class="enter">On the boundary, <strong>only the common lift survives the weighted average</strong>.</div>

</div>

<!--
**3 min 10 s · reach 24:52**

Follow the four rings as the surfaces turn. They mark one site, the low point from our first sample. The camera angle has changed. Read across, allowing for rounding. The dashed arc marks zero. The common lift here is slightly negative.

How do we split the sample? Reveal the inner vertex boundary and extend those heights harmonically. By Gibbs–Markov the fluctuation left over is an independent zero-boundary GFF. That is the last panel.

Now use the projection we just found. Take the equilibrium average out of the extension as a constant. The remainder is harmonic and has zero average with those same weights. Gaussian orthogonality makes the two pieces independent.

[click] The probe moves to a boundary site. The green dots mark the boundary of the last surface. Remove those sites to get $V_N^\circ$. The interior field vanishes at all of them. Read the last number, then add the first two terms.

[click] Return to the original low site. Look at the harmonic remainder in the third panel. Its weighted boundary average is zero. It need not vanish at the centre. Keep the ring here. Which numbers will change if I redraw just the interior GFF?

[click] Keep every boundary value and resample the last field. Look at the same site. It was at minus 5.77 and now it is above one and a half. The middle two surfaces did not move. If time permits, select Boundary, then resample again. The value stays fixed. Select Centre to see what the new interior did.

Independence holds for the three terms as random fields before conditioning. Selecting a site by its height can bias the readings. Imposing the wall ties the three terms together. Now read the last line on the screen. On the boundary the interior field vanishes and the harmonic part averages to zero. What is left there, on average, is the common lift. It stops short of $m_N$. What limits how much we can save?
-->

---
layout: inquiry
section: III
level: 2
label: A moving wall
class: cost-density
clicks: 3
---

# Splitting the cost of repulsion

<div v-if="!$clicks">

For smooth simply connected domains $\sV\Subset\sW$ and large $N$,

<div class="verdict display">

$$
-\log\P(\Omega^{W_N}_{V_N,+})
=\Cap^{W_N}(V_N)\big[m_N-\theta_N\log\log N\big]^2.
$$

</div>

Here $0<c\le\theta_N\le C$. The energy of lifting by $m_N$ is $\Cap^{W_N}(V_N)\,m_N^2$.

<div class="credit">Fels, Louidor and Wu, arXiv 2026</div>

<div class="question aside">

What determines the coefficient of $\log\log N$?

</div>
</div>

<div v-show="$clicks>0" class="moving-wall">

<div class="equation compact">

$$
\min_{x\in V_N}h^{W_N}_x\ge -m_N+t,\qquad 1\le t\le m_N.
$$

</div>

<ThresholdSplit v-show="$clicks<3" :step="$clicks" />

<div v-if="$clicks===1" class="below enter">

$t=m_N$ gives the hard wall at zero.

<div class="aside">

We need **lower walls** too. Removing a common lift leaves a lower wall for the rest of the field.

</div>
</div>

<div v-else-if="$clicks===2" class="enter">

If the equilibrium average is **$t-s$**, we need

<div class="display compact">

$$
\varphi^\perp+h^{V_N^\circ}\ge \textcolor{#a33f1c}{-m_N+s}
\quad\text{on }V_N.
$$

</div>

</div>

<div v-else-if="$clicks>=3" class="enter">

<div class="below">

The two parts are independent. On the negative log scale, **their costs add**.

</div>

<div class="verdict equation split-density">

$$
\underbrace{\Cap^{W_N}(V_N)\,(t-s)^2}_{\text{the common lift is }t-s}
\ +\
\underbrace{-\log\P\big(\varphi^\perp+h^{V_N^\circ}\ge -m_N+s\ \text{on }V_N\big)}_{\text{the remainder clears its own wall}}
$$

</div>

<div class="aside">

A larger $s$ lowers the first cost for $s<t$.<br>
**How fast does the second one grow?**

</div>

</div>
</div>

<!--
**2 min 48 s · reach 27:40**

Measure cost by minus the log probability. A common shift has a Gaussian cost, with the capacity in front. Fels, Louidor and Wu proved that the actual event costs less. Here is the smooth hard-wall case in our notation. Their bounds put the coefficient of log log N between positive constants. They did not identify it. Even this probability estimate does not tell us the height at a point.

[click] Watch the target move left from zero. Measure the target up from minus m N, so the distance to cover is t. We allow all these targets because once a part of the lift is removed, we face a new problem with a lower wall.

[click] Say the common component brings us t minus s. Read the axis backwards from the target. Remove the blue segment. The white point is exactly the wall left for the remainder. Drag the slider to the right, then back. Each unit saved on the common lift moves the remaining wall up by one. This is just subtraction. The picture illustrates an interior split. In the calculation s can have either sign.

[click] Before the constraint, the two pieces were independent. Fix the common component and multiply its Gaussian density by the chance that the remainder succeeds. Take minus the logarithm. The two costs add. Up to one normalising constant, this is minus the log density of s given the event.

The first cost is explicit. For the second one even a tight limit law is not enough. We need a tail at a level growing with N. What prevents the remainder from simply lifting as well?
-->

---
layout: inquiry
section: III
level: 2
label: Suppressing deep valleys
class: covering
clicks: 4
---

# The critical boundary layer

<div v-if="$clicks<4" class="spread covering">
<article class="copy">

<div v-if="!$clicks">

First set $\varphi^\perp$ aside. The field $h^{V_N^\circ}$ is zero on the inner boundary. Take the **boundary annulus**

<div class="equation compact navy">

$$
A_{N,R}=\{x\in V_N^\circ:\ R\le d(x,V_N^c)<2R\}.
$$

</div>

It holds **order $N/R$ boxes** $B$ of side comparable to $R$, and

<div class="equation compact navy">

$$
\min_{x\in B} h_x^{V_N^\circ}=-m_R+O_{\P}(1).
$$

</div>

Correlations between boxes decay like $R^2/|x-y|^2$, summable along the boundary. The boxes are **almost independent**.

</div>

<div v-else-if="$clicks===1" class="enter">

How far is the wall above the typical minimum of one box? The **gap** is

<div class="equation compact navy">

$$
\mathsf H_{N,s}(R)=(-m_N+s)-(-m_R).
$$

</div>

Up to constants, one box then costs

<div class="layer-costs">
<div class="layer-math">

| Gap | The box must | Cost |
|:---|:---|:---:|
| $\mathsf H\ge1$ | rise as a whole | $1+\mathsf H^2$ |
| $\mathsf H<1$ | avoid a deep valley | $(1+\lvert\mathsf H\rvert)\,e^{-\sqrt{2\pi}\,\lvert\mathsf H\rvert}$ |

</div>
</div>

**Nearer the boundary** there are more boxes, and each is easier.

</div>

<div v-else-if="$clicks===2" class="enter">

Add the layers $R=N/2^k$. When $R$ is halved, the number of boxes doubles and the gap drops by about $2\sqrt g\,\log2$.

The layer with **gap one** sets the order,

<div class="equation compact navy">

$$
L_\star(s)=\min\{R\ge1:\ \mathsf H_{N,s}(R)\ge1\}.
$$

</div>

<div class="layer-costs">
<div class="layer-math">

| Layer | Relative count | Cost per box |
|:---|:---:|:---:|
| $2^jL_\star$ | $2^{-j}$ | $O((1+j)^2)$ |
| $2^{-j}L_\star$ | $2^j$ | $O(2^{-2j})$ |

</div>

**Both products are summable** over $j\ge1$.

</div>

</div>

<div v-else class="enter">

As $s$ grows, the bars slide<br>**towards the boundary**.<br>
For large $s$ with $s\le\sqrt g\,\log N$,

<div class="display">

$$
\frac N{L_\star(s)}\asymp e^{\beta s},\qquad \beta=\frac1{2\sqrt g}.
$$

</div>

At $L_\star(s)$ one box costs a constant. The total cost has the order of the **number of boxes in the critical layer**.

<div class="question aside">

Can $\varphi^\perp$ lift all these boxes at once?

</div>

</div>

</article>

<BoundaryLayer v-show="$clicks<2" :step="$clicks" />
<ScaleCosts v-show="$clicks>=2" :step="$clicks" />
</div>

<div v-else class="enter">

<Theorem name="Cost of the remainder">

Fix $C^{1,1}$ domains $\sV\Subset\sW$ and a sufficiently large $s_0$.<br>
For large $N$ and $s_0\le s\le\sqrt g\,\log N$,

<div class="equation navy">

$$
-\log\P\big(\varphi^\perp+h^{V_N^\circ}\ge -m_N+s\ \text{on }V_N\big)
\asymp e^{\beta s}.
$$

</div>

</Theorem>

<div class="below">

The variance of $\varphi^\perp$ can reach order $\log N$ near the boundary. Still, it **does not change the order** of the cost.

</div>

<div class="aside">

Its weighted boundary average is zero. Its weighted average over the critical boxes has variance $O(L_\star/N)$, so lifting them all by a constant costs at least $cN/L_\star$.

</div>
</div>

<!--
**4 min 26 s · reach 32:06**

The remainder has weighted boundary average zero. It can rise in the middle, but it cannot rise everywhere. Set the harmonic term aside for a moment. The field left over has zero boundary values here. Look at the sites at distance between R and 2R from the boundary.

Point to B. Put a slightly larger box around it. On B, the harmonic contribution from outside has bounded expected supremum in absolute value. So the minimum on B is centred at $-m_R$. Divide the strip area by the box area. Only the order of the count matters. For two boxes at distance d, the covariance is of order R squared over d squared. Sum along the boundary and the result is bounded. So we think of the boxes as independent.

[click] Hold the wall fixed. Watch the count rise and the gap fall. A positive gap means the wall lies above the typical minimum. Then the whole box has to rise, at a Gaussian cost. When the gap is negative, only an unusually deep valley can fail. That exponent is the left tail of the minimum. All these costs are known up to constants. The numbers in the picture use the centring formula at $N=2^{64}$.

[click] Now add the layers. Each bar is the number of boxes times the cost of one box. Start in the bulk and go out. Each halving doubles the count, and the gap drops by about 1.1. While the gap is large, the count wins and the bars grow. Once the gap is below one, the price of a box falls by a factor of about sixteen per halving. The bars die at once.

Positive association bounds the total cost by the sum of the layers. Any single layer gives a lower bound. So the total has the order of the layer with gap one. The tallest bar need not sit exactly there, because we only know these costs up to constants.

[click] Raise the wall. The same picture slides towards the boundary. We divided by $e^{\beta s}$, and the bars keep their height. So the total cost grows like $e^{\beta s}$. In the critical layer each box costs a constant. We are counting boxes. The speed beta is one over the leading coefficient of the free minimum. One piece is still missing.

[click] Put the harmonic term back. Near the boundary its variance can be of order log N. Could it lift all the critical boxes for free? Its equilibrium average on the boundary is zero. Average it over the critical boxes with their own equilibrium weights. The variance is at most of order $L_\star/N$. A constant gain costs at least the number of boxes.

In the other direction we show that the harmonic term does no harm. This takes a chaining argument and sharp covariance estimates near the boundary. The order is the same with or without the harmonic term. Now put the two costs together.
-->

---
layout: inquiry
section: III
level: 2
label: The wall probability
class: why-log
clicks: 3
---

# Balancing energy and entropy

<div v-if="$clicks<2" class="spread">
<article class="copy">

<div v-if="!$clicks">

If the common lift is $t-s$, the total cost is

<div class="equation navy">

$$
\Cap^{W_N}(V_N)\,(t-s)^2+\Theta\big(e^{\beta s}\big).
$$

</div>

For large $t$ and $1\le s\le t/2$, leaving one more unit to the remainder **saves order $t$** on the common lift.

<div class="question aside">

When does the cost of the remainder reach the scale of the saving?

</div>

<div class="credit below">

Drawn for concentric disks, with constant $1$ in $\Theta(e^{\beta s})$

</div>
</div>

<div v-else class="enter">

<div class="equation compact navy">

$$
e^{\beta s}\asymp t
\iff s=2\sqrt g\,\log t+O(1).
$$

</div>

Test the guess with $s=2\sqrt g\,\log t+u$.

<div class="gap">

**Leave less**, $u<0$. The common lift costs at least $ct|u|$ extra. At most $O(t)$ can be saved on the remainder.

</div>
<div class="gap">

<span class="rust"><strong>Leave more</strong></span>, $u>0$. At most $Ctu$ is saved. The remainder costs at least $ct\,e^{\beta u}$.

</div>

<div class="aside">

The cheapest split stays in a **bounded window**, however large $t$ is.

</div>
</div>

</article>

<CostWell :step="$clicks" />
</div>

<div v-else class="enter">

<Theorem name="Theorem 2">

For $C^{1,1}$ domains $\sV\Subset\sW$, uniformly for $1\le t\le m_N$ and large $N$,

<div class="equation navy">

$$
-\log\P\Big(\min_{x\in V_N}h^{W_N}_x\ge-m_N+t\Big)
=\Cap^{\sW}(\sV)\big[t-2\sqrt g\,\log t\big]^2+O(t).
$$

</div>

</Theorem>

<div v-if="$clicks===2" class="below">

For the continuum capacity, minimise $\tfrac18\int_{\R^2}|\nabla F|^2$<br>
over $F\in H^1_0(\sW)$ with $F=1$ a.e. on $\sV$.

<div class="aside">

At $t=m_N$, the term inside the square is<br>
$m_N-2\sqrt g\,\log\log N+O(1)$.

</div>
</div>

<div v-else class="below enter">

The common lift is then $t-2\sqrt g\,\log t$, up to $O(1)$ in mean. At $t=m_N$,

<div class="equation compact navy">

$$
\E\big[\langle h^{W_N},\overline{\mathrm{esc}}_{V_N}\rangle\mid\Omega^{W_N}_{V_N,+}\big]
=m_N-2\sqrt g\,\log\log N+O(1)=m_{N/\log N}+O(1).
$$

</div>

<div class="aside">

This is the **plateau** in Theorem 1 (ii). Its width is $L_\star\asymp N/t\asymp N/\log N$.

</div>

<div class="question gap">

How can the bulk recover the missing $2\sqrt g\,\log t$?

</div>

</div>
</div>

<!--
**3 min 38 s · reach 35:44**

Return to the split. The blue cost falls as we leave more to the remainder. The rust cost barely moves at first, then it takes off. Watch the dot try the splits and settle at the cheapest one. Here $t=m_N$ for N equal to one million.

Where is the minimum when t is large? Move a single unit from the Gaussian to the remainder. The square drops by twice t minus twice s minus one, times capacity. For s small compared to t this is a saving of order t. We know the residual cost only up to constants, so we cannot differentiate it. Instead guess where it catches up with a one-unit saving. Pause for the answer.

[click] Read the first line. Now let t grow. The cheapest split moves to the right like $2\sqrt g\,\log t$, and the green window keeps its width.

Test this on both sides. To the left you could waive the entire residual cost and still lose, since the Gaussian has to lift many units more. To the right, the Gaussian saving grows at most linearly. The exponential outruns it. Here the proof uses a global upper bound on the residual probability. At the best split there are order t boxes in the critical layer, at distance order N over t from the boundary.

[click] A unit interval near the minimum supplies a lower bound on the integral over s. Controlling its tails gives the matching estimate with an error of order t. The discrete capacity differs from the continuum value by order one over N here. This is the same energy convention. Set t equal to m N. The correction inside the square is the coefficient that the earlier bounds left open. The squared log log term itself is below the precision of the error.

[click] The same integral also locates the common lift. Look at splits further than K from the cheapest one. For large $K$ their conditional probability is at most $C\exp\{-c(K^2+Kt)\}$. In particular the mean absolute deviation is bounded.

Take t equal to m N. We recover the height of the plateau from the second part of our theorem. The critical layer holds order t boxes, so it sits at distance N over log N from the boundary. That is where the plateau starts. The disk as a whole stops here. The bulk has to find the missing $2\sqrt g\,\log t$ by itself.
-->

---
layout: chapter
section: IV
title: IV. Back to the bulk
level: 1
clicks: 0
---

# Back to <br> *the bulk*

Can the gap become the next target?

<!--
**14 s · reach 35:58**

The common lift leaves a gap of about $2\sqrt g\,\log t$. Centre a disk at our original site. Can we pose the wall problem again on a smaller scale?
-->

---
layout: inquiry
section: IV
level: 2
label: The lower bound at every site · Nested disks
class: compare-disks
clicks: 5
---

# Recovering the missing height

<div v-if="$clicks<4" class="spread">

<article class="copy">
<div v-if="!$clicks">

Return to arbitrary domains $\sV\Subset\sW$. Centre a disk at **any site** $x\in V_N$, with

<div class="equation navy">

$$
2^n\le d(x,V_N^c)<2^{n+1}.
$$

</div>

For a **lower bound** on the mean,

<div class="below">

1. restrict the wall to the disk of radius $2^{n-1}$,
2. shrink the field domain to the disk of radius $2^n$, without its inner boundary.

</div>

</div>

<div v-else-if="$clicks===1" class="enter">

Move $x$ to the origin. Write $D_{2^n}^\circ$ for the lattice disk without its inner boundary.

<div class="below">

For $t\le m_{2^n}$ impose a wall at $-m_{2^n}+t$ on the disk of half the radius.

</div>

<div class="equation compact">

$$
\Omega_n(t)=\big\{h^{D_{2^n}^\circ}\ge -m_{2^n}+t
\text{ on }D_{2^{n-1}}\big\}.
$$

</div>

<div class="equation compact navy">

$$
\mathfrak H_n(t)=
\E\big[h^{D_{2^n}^\circ}_{\mathbf 0}\mid\Omega_n(t)\big].
$$

</div>

The zero wall corresponds to $t=m_{2^n}$.

</div>

<div v-else-if="$clicks===2" class="enter">

Let $\mathcal Z_n$ be the equilibrium average on the inner boundary of $D_{2^{n-1}}$. On this disk,

<div class="equation navy">

$$
h^{D_{2^n}^\circ}=\mathcal Z_n+\varphi^\perp
+h^{D_{2^{n-1}}^\circ}.
$$

</div>

Fix the boundary values. Keep the constraint only on $D_{2^{n-2}}$.

<div class="aside">

The interior GFF must clear the **variable wall**

<div class="equation compact">

$$
-m_{2^n}+t-\mathcal Z_n-\varphi^\perp_x.
$$

</div>
</div>
</div>

<div v-else class="enter">

**Lower** this wall to the constant

<div class="equation compact navy">

$$
-m_{2^n}+t-\mathcal Z_n
-\|\varphi^\perp\|_{D_{2^{n-2}}}.
$$

</div>

Here the norm is the maximum absolute value on the smaller disk.

<div class="below">

Measured from $-m_{2^{n-1}}$, the new target is

</div>

<div class="equation compact">

$$
\begin{aligned}
&t-\mathcal Z_n-(m_{2^n}-m_{2^{n-1}})\\
&\hspace{58pt}-\|\varphi^\perp\|_{D_{2^{n-2}}}.
\end{aligned}
$$

</div>
</div>
</article>

<InnerDisks v-show="$clicks<3" :step="$clicks" />
<FlattenWall v-show="$clicks===3" :step="$clicks" />

</div>

<div v-else-if="$clicks===4" class="enter">

Given the boundary values, add back their harmonic extension at the origin.

<div class="equation navy rim-comparison">

$$
\begin{aligned}
&\E\big[h^{D_{2^n}^\circ}_{\mathbf 0}\mid\Omega_n(t),\mathcal Z_n,\varphi^\perp\big]\\[5pt]
&\quad\ge\mathcal Z_n+\varphi^\perp_{\mathbf 0}
+\mathfrak H_{n-1}\!\Bigl(
 \underbrace{t-\mathcal Z_n-(m_{2^n}-m_{2^{n-1}})-\|\varphi^\perp\|_{D_{2^{n-2}}}}_{\text{random target in the smaller disk}}
\Bigr).
\end{aligned}
$$

</div>

<div class="aside">

For $1\le t\le m_{2^n}$, can we replace the random target by $2\sqrt g\,\log t$?

</div>

<div class="below">

Raising a flat wall by one raises the mean by **at most one**.

</div>
</div>

<div v-else class="enter">

For $n\ge5$ and $1\le t\le m_{2^n}$, we have two conditional bounds.

<div class="equation navy">

$$
\begin{aligned}
\E\big[\,|\mathcal Z_n-(t-2\sqrt g\,\log t)|\,\bigm|\,\Omega_n(t)\big]&\le C,\\[4pt]
\E\big[\|\varphi^\perp\|_{D_{2^{n-2}}}\mid\Omega_n(t)\big]&\le C.
\end{aligned}
$$

</div>

Average over the boundary values given $\Omega_n(t)$. By the **1-Lipschitz property**, the random errors and the change in centring cost only $O(1)$.

<div class="verdict equation navy">

$$
\mathfrak H_n(t)\ \ge\
t-2\sqrt g\,\log t
+\mathfrak H_{n-1}\big(2\sqrt g\,\log t\big)-C.
$$

</div>

</div>

<!--
**5 min 10 s · reach 41:08**

Start in arbitrary domains, at any site of the wall region. Take a dyadic radius comparable to its distance from the boundary, so we can keep halving it. Within a bounded distance of the boundary there is nothing to prove, since the mean is nonnegative. First shrink the wall, then the field domain. The order matters.

[click] Drop the constraints outside the smaller orange disk. The field with the smaller wall already imposed is positively associated. Adding back the other constraints could only raise the mean. Then bring the zero boundary in to the blue circle. This second comparison uses domain monotonicity for a zero wall. We use it before introducing any other height.

Move x to the origin. The superscript circle removes one layer of vertices. Read $\mathfrak H_n(t)$ as the mean at the centre with target t above the reference depth. The field radius is twice the wall radius. Watch the orange disk become the next field domain.

[click] Reveal the boundary of the orange disk. Given the boundary values, the last field is a fresh GFF before imposing the constraint. Subtract the first two terms from the wall. Keep only the middle half of the disk. Replay the zoom and pause halfway. Only the view changes during the zoom. The ratio of radii is again two to one. The new wall still varies from site to site.

[click] The blue curve shows the variable wall along a chord away from the centre. The dashed line removes the common lift alone. Lower the curve to a safe constant. Use the maximum absolute harmonic value on the entire smaller disk. Here that maximum lies off the chord. Measure the wall from the smaller field's reference depth. Check the minus sign. Its valleys are shallower.

[click] Add the harmonic extension back at the origin. We still know the boundary values. The argument of the smaller mean is random. It can be negative. It only needs to be at most $m_{2^{n-1}}$, which holds since every boundary value clears the old wall.

Raise a flat wall by one. The mean rises by at most one, since raising the outer boundary too would translate the field by exactly one. So a bounded error in mean will suffice.

[click] Both estimates must survive conditioning. The first comes from the integral. Removing one outer lattice layer changes the field on the wall by a very small harmonic term. A Gaussian comparison transfers both bounds.

The second takes a separate argument. A large negative value inside requires compensation at many low points near the boundary. The box estimates averaged with harmonic measure control this. In concentric disks the unconditioned variance at the centre is especially small. Harnack's inequality then helps control the positive part. The norm also bounds the harmonic term at the origin.

Average over the boundary values. The change of centring is bounded. For $n\ge5$, even $2\sqrt g\log m_{2^n}$ is below the next reference depth. Point to the two identical logarithms. What the common lift saves here becomes the target one scale down.
-->

---
layout: inquiry
section: IV
level: 2
label: Iterating the lower bound
class: iterated
clicks: 5
---

# Why does log-star appear?

<div v-if="$clicks<=4">

<div class="equation navy compact">

$$
t-\mathfrak H_n(t)
\ \le\
\underbrace{2\sqrt g\,\log t-\mathfrak H_{n-1}(2\sqrt g\,\log t)}_{\text{the same deficit on a smaller disk}}
+C.
$$

</div>

<IterationSteps :step="$clicks" />

</div>

<div v-else class="enter">

<div class="iteration-shift">

The extra factor costs a constant at the next logarithm.

$$
\log(2\sqrt g\,\log t)=\log\log t+\log(2\sqrt g).
$$

</div>

For $n\ge5$, $e<t\le m_{2^n}$ and $k\ge1$ with $\log^{(k)}t>1$, iteration gives

<div class="display">

$$
t-\mathfrak H_n(t)\le 2\sqrt g\,\log^{(k)}t+Ck.
$$

</div>

Take $k=\log^\star t-1$. Then $1<\log^{(k)}t\le e$.

<div class="bar">

At $x\in V_N$ we have $m_{2^n}=m_{d(x,V_N^c)}+O(1)$. Set $t=m_{2^n}$.

<div class="equation navy">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
\ \ge\ \mathfrak H_n(m_{2^n})
\ \ge\ m_{d(x,V_N^c)}-C\log^\star N.
$$

</div>
</div>
</div>

<!--
**3 min 21 s · reach 44:29**

Subtract the last inequality from t. On the right we have the very same deficit on the next disk, plus a bounded price. The deficit itself may have either sign.

Start with radius $2^{64}$. These numbers are evaluations of the deterministic map. Read the columns as radius, next target and accumulated error allowance.

[click] Halve the radius. The 68.52 units become just 6.75. That is the logarithmic saving in the cost calculation.

[click] Halve again. Now 3.05. We can use the same constant at every step.

[click] Now 1.78. The target is small while the disk is still enormous.

[click] Below one we stop. Positive association gives a nonnegative conditional mean. The last column records bounds, never measured corrections.

[click] The actual map included twice root g. Inside one more logarithm this factor costs an additive constant. Subsequent logarithms above one are one-Lipschitz. Induction gives the displayed bound with an enlarged C.

We count ordinary logarithms in that bound. Two of them already take 68.52 down to about 1.44, so the estimate can stop there even though we displayed four comparisons. In general stop between one and e.

Put back the zero wall and the original site. Passing to a disk of comparable radius changes the reference by a bounded amount. This proves the lower bound at every site of the wall region. In the bulk it is $m_N$ minus a constant times log-star. The log-star may be an artefact of the proof.

The upper bound in the bulk uses a much larger disk of radius $N\log N$. Its extra depth cancels the logarithmic saving in the wall cost. I have the comparison ready for questions. What about a site near the boundary?
-->

---
layout: inquiry
section: IV
level: 2
label: Theorem 1 (ii) · From the layer to the whole profile
class: near-rim
clicks: 3
---

# What happens near the boundary?

<div class="spread">
<article class="copy">

<div v-if="!$clicks">

Let $R=N/\log N$ and $d(x,V_N^c)<R$. The disk around $x$ is too small. **Walk** instead to<br>
$V_{N,R}=\{x:\ d(x,V_N^c)\ge R\}$.

<div class="equation compact navy narrow">

$$
\begin{aligned}
&\E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]\\
&\ \ge\P_x\big(\tau_{V_{N,R}}<\tau_{W_N^c}\big)
\min_{y\in\partial_{\mathrm{in}}V_{N,R}}\E[h_y^{W_N}\mid\Omega^{W_N}_{V_N,+}].
\end{aligned}
$$

</div>

The walk leaves $W_N$ first with probability $O(1/\log N)$. This costs only $O(1)$ in height.

<div class="aside">

**Lower bound** &nbsp; $m_{N/\log N}-C\log^\star N$.

</div>
</div>

<div v-else-if="$clicks===1" class="enter">

**Upper bound.** &nbsp;Take $R\asymp d(x,V_N^c)\vee\frac N{\log N}$, $M=10R\log N$ and a large wall $Q_M$ with a flat side.

<div class="gap">

Move $x$ to any $z\in\Gamma$, at distance about $R$ from that side. A **convex** $\sV$ lies on one side of a supporting line. So the wall region stays inside $Q_M$.

</div>

<div class="equation compact navy narrow">

$$
\E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]
\le\E[h_z^{D_{2M}}\mid\Omega^{D_{2M}}_{Q_M,+}].
$$

</div>

A larger field domain and a larger wall both raise the mean.

</div>

<div v-else-if="$clicks===2" class="enter">

Average the height over $\partial_{\mathrm{in}}Q_{M,R}$ with the equilibrium weights. By the wall probability at scale $M$, this is **at most**

<div class="equation compact navy narrow">

$$
m_M-2\sqrt g\,\log\log M+O(1)=m_R+O(1).
$$

</div>

<span class="rust"><strong>On $\Gamma$</strong></span>, a fixed share of the weight, the height is at least the height at $x$.

<div class="gap">

**Elsewhere** it is at least $m_R-C\log^\star N$, by our lower bound at every site.

</div>

<div class="aside">

So the height at $x$ is at most $m_R+C\log^\star N$.

</div>
</div>

<div v-else class="enter">

**Outside the wall** the mean is exactly harmonic. A walk from $x\in W_N\setminus V_N$ collects the height where it first meets $V_N$. If it leaves $W_N$ first, it collects $0$.

<div class="gap">

All heights on $\partial_{\mathrm{in}}V_N$ agree up to $O(\log^\star N)$. Therefore

</div>

<div class="equation compact navy narrow">

$$
\begin{aligned}
&\E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]\\
&\ =\psi(x)\big[m_{N/\log N}+O(\log^\star N)\big].
\end{aligned}
$$

</div>

<div class="aside">

This completes **Theorem 1 (ii)**.

</div>
</div>

</article>

<div>
<RimWalk v-show="$clicks===0||$clicks===3" :step="$clicks" />
<FlatSide v-show="$clicks===1||$clicks===2" :step="$clicks" />
</div>
</div>

<!--
**3 min · reach 47:29**

Near the boundary, the bound we just proved is far too small. The disk around x is tiny. But x has tall neighbours. Fix the layer of width $N/\log N$. Reveal the field on the inner region and extend it harmonically. What is left has zero boundary values, and given the wall its mean is nonnegative by positive association. So the height at x is at least an average of heights on the inner boundary, seen by a walk from x. The inner region is close. The walk leaves the outer domain first with probability at most a constant over log N. Heights are of order log N, so the loss is bounded.

[click] For the upper bound, compare with a larger wall. In the bulk we may put x at distance of order N from its boundary. That gives $m_N$, too high near the boundary. Here we want x much closer to the boundary, and a general wall region would stick out. A convex one lies on one side of its supporting line. Give the large wall a flat side parallel to that line. Now slide. The wall region stays inside. The outer domain may cross the side, but it stays in the disk of radius 2M.

[click] Draw back. Average over the whole inner contour with its equilibrium weights. The entropy bound and the wall probability at scale M control this average. The extra scale cancels the saving and leaves m of R. The rust segment carries a fixed share of the weight. There, the height is at least the one we want to bound. On the dashed blue part this comparison can fail. But we have a lower bound at every site from the last page. Subtract it. What remains on the rust part is at most m of R plus a constant times log-star.

[click] Outside the wall region the fresh field is unconstrained, so the mean is exactly harmonic. One walk reaches the wall and collects the height there. The other leaves the outer domain and adds zero. On the boundary all heights agree up to log-star. This gives the factor psi.
-->

---
layout: inquiry
section: IV
level: 2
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
**1 min 50 s · finish at 49:19**

Come back to the opening experiment. It was tempting to think of a single height. There really is a common lift. Its price determines the wall probability, and it sets the height near the boundary. Leaving a logarithmic amount to the remaining field is economical, because its rare-event cost counts boxes along a boundary layer.

But a site in the middle has room for another disk. What the common lift saves becomes the demand in that smaller problem. This is how the repulsion height in the bulk matches the expected depth of the deepest valley through second order. That part needs no smooth boundary. As we approach the boundary, the room for smaller disks runs out. The height falls, until the common lift takes over at distance $N/\log N$.

The lower comparison pays a bounded price every time it is used. Does that reflect a genuine loss in height, or could we get a bounded error? That is what our argument leaves open.

[click] Thank you for your attention.

**Optional discussion, after the talk.** Press U for the upper bound, U for the estimate, and U again to return here. Translate the original site to every point of a circle just inside a much larger disk. Explain the two monotonicity comparisons on the diagram. The Gaussian entropy inequality follows by applying Jensen to the exponential moment conditional on the event and optimising the parameter. The unconditional variance of the equilibrium average is the reciprocal of twice the smaller capacity. The ratio of capacities differs from one by the order of the relative width of the annulus, by a walk escape estimate. Choosing M equal to N log N cancels the log log saving. The remaining error in the square is order log N, hence a bounded height error.
-->
