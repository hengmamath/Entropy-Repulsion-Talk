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

<OpeningField :seed="2026" :size="128" />

<!--
Warm peaks rise above zero and blue valleys dip below it.
Watch the free sample turn 45 degrees. Now put a disk at height zero under the middle of the interface.
Each dark blue dot on the disk marks a site where the field is still negative. Watch the clusters break up. The last few dots grow so you can see them.
At each step we choose one interior site uniformly with replacement and resample its height given its four neighbours. Inside the disk we truncate the Gaussian at zero.
During initialization a negative site inside the disk disappears from the map the first time we update it. Once the count reaches zero the field satisfies the constraint.
Watch the mean outside the disk. The neighbouring heights transmit the effect of the wall beyond its edge.
The two means are spatial averages of the current configuration. Playback speeds up. Updates per site gives the total number of draws divided by the number of interior sites.
This is one finite trajectory. How high is the conditional mean at a point deep inside the disk?
This is joint work with Maximilian Fels and Oren Louidor.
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

- For finite $W\subset\Z^2$, the **DGFF** $h^W$ is a centred Gaussian field with $h^W=0$ on $W^c$ and **covariance**
  $$
  \E[h_x^W h_y^W]=G_W(x,y).
  $$
  Here $G_W$ is the Green function of simple random walk killed on leaving $W$.

<div v-click>

- Its **density** is proportional to
  $$
  \exp\!\left\{-\tfrac{1}{16}
  \sum_{x\in\Z^2}\sum_{y\sim x}(h_x-h_y)^2\right\}.
  $$

</div>

::figure::

<FieldSurface :seed="222" :size="128" :rotation-seconds="30" switchable />

<!--
Here is an unconstrained sample on a square with N = 128 and seed 222. It turns once in 30 seconds.
Drag to rotate it or switch to the heatmap and point to a site. Both views use the same field.
The Green function counts the starting visit. Its inverse on W is the negative discrete Laplacian with zero boundary conditions.
[click] The density is with respect to Lebesgue measure on the heights in W. In the sum, extend h by zero outside W.
Fix all heights except one. Its conditional law is Gaussian with variance one and mean equal to the average of its four neighbours. In the opening animation, we truncate this Gaussian at zero inside the disk.
-->

---
layout: definition
label: The model
class: field-definition
---

# From continuum to lattice

::body::

The **lattice approximation** of a bounded planar domain $\sW$ is

<div class="primary-eq">

$$
W_N:=N\sW\cap\Z^2.
$$

</div>

We study the DGFF $h^{W_N}$ as $N\to\infty$.

::figure::

<LatticeApproximation />

<!--
Throughout, a domain is nonempty, bounded, open and connected.
Imagine enlarging the domain by a factor of N and keeping the integer lattice sites inside it.
To fit the picture on the screen, divide all coordinates by N again. The blue outline stays fixed.
Each time N doubles, the old sites remain and the mesh size halves. We will use the same construction for the region carrying the wall.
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

We study the DGFF $h^{W_N}$ conditioned on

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
Keep the same domain and mesh size of 1/64. The orange disk is the region carrying the wall at height zero.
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

- In the simulation, we chose the **disk average** by hand.

- A larger lift costs more <mark>energy</mark> but gains <mark>entropy</mark> by leaving
room for deeper valleys above the wall.

<div class="balance-question">

***Question.*** **Energy or entropy — which wins? Or is there a compromise?**<br>
*How can we tell?*

</div>

<div v-click class="balance-answer height-pair">
<div>

**Repulsion height** at a fixed bulk site

<div class="primary-eq">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
$$

</div>
</div>
<div>

**Mean depth** of the deepest free valley

<div class="primary-eq">

$$
-\E\Big[\min_{y\in V_N}h_y^{W_N}\Big]
$$

</div>
</div>
</div>

<!--
**1 min 06 s · reach 09:36**

In the last experiment we chose the disk average ourselves. Now keep only the wall. How high would the field rise on its own? A larger lift costs energy, but it leaves room for deeper valleys. What could we measure to see how the field strikes that balance?

[click] On the left, fix a site $x$ well inside the disk before sampling. We condition on every site in the disk being nonnegative, then take the mean height at that one site.

On the right, remove the wall. In each free sample, find the lowest point anywhere in the disk. Its location depends on the sample. Reverse the sign and average over free samples, with no conditioning.

Does the field rise by the full depth of a typical free valley? Or can it save energy by rising less and suppressing some deep valleys? Let’s start on the right.
-->

---
layout: inquiry
label: 
level: 2
class: depth
clicks: 3
---

# The deepest valley

<div class="spread">
<article>

At **one fixed site** in $V_N$, the typical size of $h^{W_N}_x$ is of order $\sqrt{\log N}$.

<div v-if="$clicks<2">
<div class="display">

$$
\operatorname{Var}(h^{W_N}_x)=g\log N+O(1),
$$

</div>

where $g=2/\pi$.

<div v-if="$clicks===1" class="question aside enter">

How many standard deviations below zero is the lowest point in the disk?

</div>
</div>

<div v-if="$clicks>=2" class="enter below">

Over the **whole disk**, as $N\to\infty$,

<div class="display compact">

$$
-\E\Big[\min_{y\in V_N} h^{W_N}_y\Big]=m_N+O(1),
$$

</div>

where $g=2/\pi$ and, for $N\ge 3$,

<div class="equation compact">

$$
m_N=2\sqrt g\,\log N-\tfrac34\sqrt g\,\log\log N.
$$

</div>

<div class="credit extremes-sources">
  <div><strong>Mean in a box</strong><span>Bramson–Zeitouni (2012)</span></div>
  <div v-if="$clicks>=3" class="enter"><strong>Weak limit in a box</strong><span>Bramson–Ding–Zeitouni (2016)</span></div>
  <div v-if="$clicks>=3" class="enter"><strong>Extremal process</strong><span>Biskup–Louidor (2016, 2018, 2020)</span></div>
</div>
</div>
</article>

<FreeValley />
</div>

<style scoped>
.extremes-sources { border-top:var(--fine); padding-top:9px; }
.extremes-sources > div { display:grid; grid-template-columns:192px 1fr; line-height:1.55; }
</style>

<!--
**2 min 16 s · reach 11:52**

Follow the ring as the surface turns. The minimum in this sample is minus 5.77. To get a sense of its depth, first pick a site without looking at the field. The diagonal Green function gives the variance there.

[click] Now let the sample pick the site. We can search the whole disk, but neighbouring heights are strongly correlated. How far below zero do we get, measured in standard deviations at a single site? Think about how the answer grows with $N$.

[click] About $2\sqrt{\log N}$ standard deviations to first order. The number under the picture is one signed minimum. Reverse the sign and average over free samples to get the quantity on the left. By symmetry this is the expected maximum.

Bramson and Zeitouni give this expansion in a box. For the disk, put a box inside it and enclose the entire field domain in a larger box, both of side comparable to $N$. Enlarging the domain adds an independent centred harmonic field. By convexity this can only increase the expected maximum. Both bounds have the same two terms.

[click] In a square, subtract $m_N$ from the maximum, or equivalently from the depth of the deepest valley. Bramson, Ding and Zeitouni proved convergence in law to a randomly shifted Gumbel distribution. Biskup and Louidor went further. The extremal process keeps track of where the high points are, how high they are and how they cluster.

For our comparison, remember just the two terms in the mean. Put the wall back and fix a site in the bulk. Does its conditional mean match both terms?
-->

---
layout: inquiry
level: 2
label: 
class: height-answer
clicks: 3
---

# Entropy win, at least for the first order

<div v-if="$clicks<2" class="spread">
<article class="copy">

**Bolthausen, Deuschel and Giacomin (2001)**

For a smooth wall region $V \subset W=(-1,1)^2$,

<div class="display">

$$
\frac{\E[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}]}{\log N}
\longrightarrow 2\sqrt g.
$$
  
</div>

uniformly in $x\in V_N$.

<div v-if="$clicks===1" class="enter aside">

The first order agrees, that is 

$$
\lim_{N \to \infty} \frac{\E[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}]}{\log N}
= \lim_{N \to \infty} \frac{ - \E[ \min_{y \in V_{N}} h^{W_N}_{y} ]}{\log N}
$$

</div>


Look in the **bulk**, where<br>
$\dist(x/N,\sV^c)\ge\delta$ for fixed $\delta>0$.


</article>

<BulkSite :bulk="$clicks>0" />

</div>

<div v-else class="enter">

**Theorem 1 · Fels, Louidor and Ma**  <br>
Fix $\sV\Subset\sW$ and $\delta>0$. There is a constant $C$ such that for all large $N$ and all $x\in V_N$ with $\dist(x/N,\sV^c)\ge\delta$,

<div class="verdict result">

$$
m_N-C\log^\star N
\ \le\ \E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
\ \le\ m_N+C.
$$

</div>

<div v-if="$clicks===2" class="below">

Start at $N$ and take natural logarithms until the result is at most $1$.<br>
The number of steps is $\log^\star N$.

<div class="equation">

$$
m_N=2\sqrt g\,\log N-\tfrac34\sqrt g\,\log\log N.
$$

</div>
</div>

<div v-else class="enter below">
<div class="equation">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
= -\E\Big[\min_{y\in V_N}h_y^{W_N}\Big]+o(\log\log N).
$$

</div>

The agreement holds **through second order**, uniformly in the bulk.

</div>
</div>

<!--
**2 min 58 s · reach 14:50**

Bolthausen, Deuschel and Giacomin established the leading scale of both the extreme and the repulsion height. In their square, even sites near the edge of a smooth wall region have this same first order.

Their proof uses fluctuations in boxes smaller than the whole region. Losing a small fraction of log N is affordable there. It swamps the term we want. Could the field save several times log log N by suppressing some valleys? We would never see that here.

[click] For a sharper answer, look well inside the wall. Point first to the orange circle and then to the dashed one. The distance is from the edge of the wall, in the rescaled picture. We fix it before taking the limit. The circle is an illustration.

[click] Here is our main result. There is no smoothness assumption in this theorem. The constant may depend on the domains and delta. Read the upper error first. Then read the lower one. A deliberately extravagant example is N equal to a trillion. Its successive natural logarithms are about 28, 3.3, 1.2 and 0.18. So log-star is just four. Still, the function is unbounded, and we do not prove a bounded lower error.

[click] Here are our two heights again. Both errors are negligible on the log log scale. Even the three quarters agrees. Judging by the mean at a bulk site, entropy seems to win through second order. We now know the mean at any site a fixed distance inside the disk. How much of that height is shared by the entire disk?
-->

---
layout: chapter
section: I
title: I. Measuring the common lift
level: 1
clicks: 0
---

# Measuring <br> *the common lift*

How much of the rise is shared?

<!--
**14 s · reach 15:04**

Imagine raising every site in the disk by one unit. How can we pick out this direction in a random surface? The energy gives us a way.
-->

---
layout: inquiry
section: I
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

The quadratic cost of a shift by $f$ comes from the density on page 2.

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

The minimiser $\psi_{V_N}$ is **harmonic** on $W_N\setminus V_N$. Its energy is the capacity

<div class="equation compact navy">

$$
\Cap^{W_N}(V_N)=\tfrac12\cE(\psi_{V_N},\psi_{V_N}).
$$

</div>
</div>
</div>

<div v-else-if="$clicks===2" class="enter">

Where in $W_N$ can $-\Delta\psi_{V_N}$ be nonzero?

<div class="aside">

Only on the **inner vertex boundary** of $V_N$.

</div>

<div class="below">

There, the value is the probability of exiting $W_N$ before returning to $V_N$.

</div>

<div class="equation compact navy">

$$
\overline{\mathrm{esc}}_{V_N}
=\frac{-\Delta\psi_{V_N}}{2\Cap^{W_N}(V_N)}
\quad\text{on } W_N.
$$

</div>

These weights sum to one.

</div>

<div v-else class="enter">

Project the free field onto $\psi_{V_N}$ in the Dirichlet inner product.

<div class="equation navy">

$$
\frac{\cE(h^{W_N},\psi_{V_N})}
     {\cE(\psi_{V_N},\psi_{V_N})}
=\langle h^{W_N},\overline{\mathrm{esc}}_{V_N}\rangle .
$$

</div>

This **weighted rim average** is the common lift. The projection is constant on the disk.

<div class="aside">

It is Gaussian with variance
$\displaystyle\frac{1}{2\Cap^{W_N}(V_N)}$.

</div>

</div>
</article>

<CapacitorView :step="$clicks" />

</div>

<!--
**3 min 26 s · reach 18:30**

Why not use the arithmetic average? A bump strictly inside the disk changes that average without moving one rim site. Instead, let us find the cheapest way to lift the entire disk by one unit.

Start with a plateau and a cliff. Here minus Delta means the value minus the average of its four neighbours. The energy is exactly the quadratic form in the exponent of our density. Each undirected edge appeared twice on page two.

[click] Keep the plateau and the outer zeros fixed. Watch the energy drop from 17.50 to about 1.88. We interpolate towards the minimiser. No heat bath is running. Vary one free coordinate. Vanishing derivative says its value is the average of the four neighbours. This determines the whole continuation. Its energy is our discrete capacity. A shift of twice the height costs four times as much.

[click] Now look down. Apply minus Delta to this cheapest profile. Outside the disk it vanishes by the equation. Inside, away from the edge, it vanishes because the profile is constant. On the rim, use the random walk interpretation. The profile is the probability of hitting the disk before exiting the square. Take one step from the rim and subtract that probability from one. These orange weights are the escape probabilities, normalised by their sum. Even on this round patch the largest weight is more than three times the smallest. The sum before normalisation is twice the capacity because the profile equals one on their support.

[click] Write down the coefficient of an orthogonal projection. Moving the Laplacian onto the profile gives exactly this weighted average. It has a particularly simple law. The field is a standard Gaussian in the energy inner product. A unit direction has variance one, so this coefficient has variance the reciprocal of the squared norm. What is left when we remove it?
-->

---
layout: inquiry
section: I
level: 2
label: Following Fels, Louidor and Wu (2026)
class: field-split
clicks: 3
---

# An orthogonal decomposition

<div class="equation compact navy split-formula">

$$
h^{W_N}=
\langle h^{W_N},\overline{\mathrm{esc}}_{V_N}\rangle
+\varphi^\perp+h^{V_N^\circ}
\qquad\text{on }V_N.
$$

</div>

<FieldIdentity :step="$clicks" />

<div class="steptext gap">

<div v-if="!$clicks">Before conditioning, the three terms on the right are <strong>independent</strong>.</div>
<div v-else-if="$clicks===1" class="enter">

The interior DGFF is **zero at all 96 rim sites** in this example.

</div>
<div v-else-if="$clicks===2" class="enter">

The harmonic part has **weighted rim average zero**. Redraw the interior?

</div>
<div v-else class="enter">Redraw only the interior DGFF. <strong>Every rim value stays fixed.</strong></div>

</div>

<!--
**3 min 10 s · reach 21:40**

Follow the four rings as the surfaces turn. They mark one site, the low point from our first sample. The camera angle has changed. Read across, allowing for rounding. The dashed arc marks zero. The common lift here is slightly negative.

How do we split the sample? Reveal the inner vertex boundary and extend those heights harmonically. By Gibbs–Markov the fluctuation left over is an independent zero-boundary DGFF. That is the last panel.

Now use the projection we just found. Take the equilibrium average out of the extension as a constant. The remainder is harmonic and has zero average with those same weights. Gaussian orthogonality makes the two pieces independent.

[click] The probe moves to a rim site. The green dots mark the rim of the last surface. Remove those sites to get $V_N^\circ$. The interior field vanishes at all of them. Read the last number, then add the first two terms.

[click] Return to the original low site. Look at the harmonic remainder in the third panel. Its weighted rim average is zero. It need not vanish at the centre. Keep the ring here. Which numbers will change if I redraw just the interior DGFF?

[click] Keep every rim value and resample the last field. Look at the same site. It was at minus 5.77 and now it is above three. The middle two surfaces did not move. If time permits, select Rim, then resample again. The value stays fixed. Select Centre to see what the new interior did.

Independence holds for the three terms as random fields before conditioning. Selecting a site by its height can bias the readings. Imposing the wall ties the three terms together. Does the first term alone account for the height we just proved?
-->

---
layout: inquiry
section: I
level: 2
label: Fels, Louidor and Ma · Bulk and rim
class: contrast-heights
clicks: 2
---

# Does the whole disk rise together?

Take $\sV\Subset\sW$ with $C^{1,1}$ boundaries. Condition on the hard wall at zero.

<TwoHeights :step="$clicks">
<template #site>

One site in the bulk

$$
\E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]
= m_N+o(\log\log N).
$$

</template>
<template #rim>

The equilibrium average on the rim

$$
\begin{aligned}
&\E\big[\langle h^{W_N},\overline{\mathrm{esc}}_{V_N}\rangle
\mid\Omega^{W_N}_{V_N,+}\big]\\[-2pt]
&\qquad=m_N-2\sqrt g\,\log\log N+O(1).
\end{aligned}
$$

</template>
</TwoHeights>

<div v-if="$clicks===0" class="question">How high is the common lift?</div>
<div v-else-if="$clicks===1" class="question enter">The common lift falls short. Where does the extra height come from?</div>

<div v-else class="enter equation compact">

$$
m_N-2\sqrt g\,\log\log N
=2\sqrt g\,\log N-\tfrac{11}{4}\sqrt g\,\log\log N.
$$

</div>

<!--
**2 min 10 s · reach 23:50**

For a moment take smooth domains. We have gone back to the zero wall. There is no simulation on this slide. The picture identifies two measurements in the same conditioned field. We know what happens at the blue dot. If a rigid translation were the whole story, what would the orange measurement read? Give the room a moment to guess.

[click] The common component is lower by a diverging amount relative to the free depth. This formula averages the heights with the orange weights first, then takes a conditional expectation. It makes no claim at any one boundary vertex. In fact the proof gives a bounded mean absolute error around the displayed centre for that random weighted average.

[click] Subtract out the shared leading term. Three quarters turns into eleven quarters. So who wins? In the bulk we see the full free depth through second order. Yet the common lift saves energy on exactly that scale. That is the compromise we missed by looking at just one point.

First we have to explain the equilibrium average. Then we will come back to the point in the bulk and ask where it gets the extra height.
-->

---
layout: chapter
section: II
title: II. The cost of the hard wall
level: 1
clicks: 0
---

# The cost of <br> *the hard wall*

What determines the common lift?

<!--
**14 s · reach 24:04**

We measured the common lift on the rim. What limits how much we can save? Look just inside the rim, at these boxes.
-->

---
layout: inquiry
section: II
level: 2
label: A moving wall
class: cost-density
clicks: 3
---

# Splitting the cost of repulsion

<div v-if="!$clicks">

**Fels, Louidor and Wu (2026)** found the scale of the saving.<br>
For smooth simply connected domains $\sV\Subset\sW$ and large $N$,

<div class="verdict display">

$$
-\log\P(\Omega^{W_N}_{V_N,+})
=\Cap^{W_N}(V_N)\big[m_N-\theta_N\log\log N\big]^2.
$$

</div>

Here $0<c\le\theta_N\le C$. The energy of lifting by $m_N$ is $\Cap^{W_N}(V_N)\,m_N^2$.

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

Given this event, $s=t-\langle h^{W_N},\overline{\mathrm{esc}}_{V_N}\rangle$ has density on $\R$ proportional to

</div>

<div class="verdict equation split-density">

$$
\underbrace{\exp\!\big[-\Cap^{W_N}(V_N)(t-s)^2\big]}_{\text{Gaussian density factor}}
\,\cdot\,
\underbrace{\P\big(\varphi^\perp+h^{V_N^\circ}\ge -m_N+s\ \text{on }V_N\big)}_{\text{chance the remainder clears its wall}} .
$$

</div>

<div class="aside">

A larger $s$ reduces the Gaussian cost for $s<t$.<br>
**How fast does the second factor fall?**

</div>

</div>
</div>

<!--
**3 min 06 s · reach 27:10**

Measure cost by minus the log probability. A common shift has a Gaussian cost, with the capacity in front. Fels, Louidor and Wu proved that the actual event costs less. Here is the smooth hard-wall case in our notation. Their bounds put the coefficient of log log N between positive constants. They did not identify it. Even this probability estimate does not tell us the height at a point.

[click] Watch the target move left from zero. Measure the target up from minus m N, so the distance to cover is t. We allow all these targets because once a part of the lift is removed, we face a new problem with a lower wall.

[click] Say the common component brings us t minus s. Read the axis backwards from the target. Remove the blue segment. The white point is exactly the wall left for the remainder. Drag the slider to the right, then back. Each unit saved on the common lift moves the remaining wall up by one. This is just subtraction. The picture illustrates an interior split. In the calculation s can have either sign.

[click] Before the constraint, the two pieces were independent. Fix the common component, multiply its Gaussian density by the chance the independent remainder succeeds, and integrate over s to get the wall probability, including the Gaussian normalisation. Divide by that probability to get the conditional density of s.

The cost of the blue part is explicit. For the other factor even a tight limit law is not enough. We need a tail at a level growing with N. What prevents the remainder from simply lifting as well?
-->

---
layout: inquiry
section: II
level: 2
label: Suppressing deep valleys
class: covering
clicks: 5
---

# The critical boundary layer

<div v-if="$clicks<4" class="spread covering">
<article class="copy">

<div v-if="!$clicks">

First set $\varphi^\perp$ aside. The field $h^{V_N^\circ}$ is pinned at zero on the rim.

<div class="below">

At distances $R$ to $2R$ from the edge, fit boxes $B$ of side comparable to $R$.

</div>

<div class="equation navy">

$$
\min_{x\in B} h_x^{V_N^\circ}=-m_R+O_{\P}(1).
$$

</div>

The strip has area of order $NR$. It holds **order $N/R$ boxes**.

</div>

<div v-else-if="$clicks===1" class="enter">

Compare the wall to the typical minimum in one box. The gap is

<div class="equation navy">

$$
(-m_N+s)-(-m_R)=m_R-m_N+s.
$$

</div>

<div class="reading">

**Nearer the rim**, we get more boxes. Each has a shallower minimum.

<div class="gap">

**Further in**, each test is harder. There are fewer tests.

</div>
</div>

<div class="credit below">

Scale calculation · $N=2^{64}$, fixed $s$

</div>

</div>

<div v-else-if="$clicks===2" class="enter">

Look for a layer where the **gap is of order one**. Choose $R$ by

<div class="display">

$$
m_R-m_N+s=1.
$$

</div>

<div class="layer-costs">

For the pinned field alone, compare the costs on the negative log scale.

<div class="layer-math">

| Layer | Relative count | Cost per box |
|:---|:---:|:---:|
| $2^jR$ | $2^{-j}$ | $O((1+j)^2)$ |
| $2^{-j}R$ | $2^j$ | $O(2^{-2j})$ |

</div>

**Both products are summable** over $j\ge1$.

</div>

</div>

<div v-else class="enter">

Raise $s$ and keep the gap at one.<br>
For large $s$ with $s\le\sqrt g\,\log N$,

<div class="equation navy">

$$
\begin{aligned}
s&=1+m_N-m_R\\
&=2\sqrt g\,\log(N/R)+O(1).
\end{aligned}
$$

</div>

The layer moves **towards the rim**, with

<div class="display">

$$
\frac NR\asymp e^{s/(2\sqrt g)}.
$$

</div>

<div class="question">Can we treat the boxes as independent?</div>

</div>

</article>

<BoundaryLayer :step="$clicks" />
</div>

<div v-else-if="$clicks===4" class="enter">

Split off the **independent zero-boundary fields** in the boxes. Use each local field alone to mark its lowest site in the central square.

<LocalLows />

<div class="aside">

Can the harmonic terms from the rim and the boxes lift all the marks?

</div>

<div class="gap">

Given only the local fields, the weighted average of the two harmonic contributions at the marks is centred Gaussian with variance $O(R/N)$.

</div>
</div>

<div v-else class="enter">

**Residual tail · Fels, Louidor and Ma** <br>
Fix $C^{1,1}$ domains $\sV\Subset\sW$ and a sufficiently large $s_0$.<br>
For large $N$ and $s_0\le s\le\sqrt g\,\log N$,

<div class="verdict equation navy">

$$
-\log\P\big(\varphi^\perp+h^{V_N^\circ}\ge -m_N+s\ \text{on }V_N\big)
\asymp \exp\!\left(\frac{s}{2\sqrt g}\right).
$$

</div>

<div class="below">

For a large fixed gap, either the local minima average unusually high or the harmonic average rises by a constant. Each costs at least $cN/R$ on the log scale.

</div>

<div class="aside">

The cost is of the order of the **box count in the critical layer**.

</div>
</div>

<!--
**6 min · reach 33:10**

The remainder has weighted rim average zero. It can rise in the middle, but it cannot rise everywhere. Recall the thin strip we saw earlier. Let us start with a wider one. Set the harmonic term aside for a moment. The field left over has zero boundary values here. Ding proved double exponential bounds for moderate deviations on a full square. We need the constant in the inner exponent and we must put the harmonic term back.

Point to B. Put a slightly larger box around it. On B, the harmonic contribution from outside has bounded expected supremum in absolute value. So the minimum on B is centred at $-m_R$. Divide the strip area by the box area. Only the order of the count matters.

[click] Hold the wall fixed. Watch the count rise and the gap fall. Positive gap means the wall lies above the typical minimum. The numbers use the centring formula at $N=2^{64}$. This is scale arithmetic.

[click] Stop at gap one. Any fixed positive constant would pick a comparable scale. The table bounds log costs for a cover of the pinned field, down to the lattice and up to the domain size. Going in, j doublings raise the gap by at most order j. A local Gaussian lift costs at most order j squared. The count halves each time.

Going out, a valley must be exceptionally deep to fail. Each halving adds roughly $2\sqrt g\log 2$ to the excess depth. The deep-valley bound decays at rate $\sqrt{2\pi}$ in that depth up to a linear factor. Even the weaker bound in the table beats the doubling of the count.

[click] Raise the wall, holding the gap at one. In this range $\log R$ and $\log N$ are comparable, so their logarithms differ by a bounded amount. The leading coefficient for the free minimum has just become the reciprocal speed here. Can we multiply box probabilities?

[click] We cannot. The spaced boxes illustrated the count. For the estimate, we use a grid of boxes covering a full strip around the rim. In each box split the pinned field into a local DGFF and the harmonic extension from the boundary. Put back $\varphi^\perp$ from the original rim too.

Freeze only the local DGFFs. The boundaries remain random. Minimising the full field as in the four maps would reveal information about the harmonic terms. These marks avoid that bias.

Use the equilibrium distribution of the union in the original domain. Each box lends its weight to its mark. The variance bound for both harmonic averages uses the whole strip and the removal of the common lift.

[click] For the probability upper bound, move in by a fixed factor to make the gap a large constant. The box count changes by only a constant factor. To clear the wall, either the independent minima average unusually high, or the harmonics supply a constant gain. No box has weight larger than order R over N. Concentration of the minima and the Gaussian variance bound each give an exponential penalty in the count.

For a lower bound, combine the layers by positive association for the pinned field and separate Gaussian correlation and chaining estimates for the harmonic part. This slice of our theorem answers the question about the second factor. Now put the two costs together.
-->

---
layout: inquiry
section: II
level: 2
label: The wall probability
class: why-log
clicks: 4
---

# Balancing energy and entropy

<div v-if="$clicks<2">

For large $t$, leave one more unit to the remaining field.<br>
For $1\le s\le t/2$, the **Gaussian saving** on the log scale is

<div class="display">

$$
\Cap^{W_N}(V_N)\big[(t-s)^2-(t-s-1)^2\big]\asymp t.
$$

</div>

For large $s$ in this range, the remaining cost grows exponentially in $s$.

<div class="question aside">

When does this cost reach the scale of the saving?

</div>

<div v-if="$clicks===1" class="equation enter">

$$
\exp\!\left(\frac{s}{2\sqrt g}\right)\asymp t
\quad\Longleftrightarrow\quad s=2\sqrt g\,\log t+O(1).
$$

</div>
</div>

<div v-else-if="$clicks===2" class="enter">

For large $t$, test the guess by writing $s=2\sqrt g\,\log t+u$.

<div class="equation navy">

$$
e^{s/(2\sqrt g)}=t\,e^{u/(2\sqrt g)}.
$$

</div>

<div class="spread even sign-test">
<article>

**Leave less** &nbsp; $u<0$

The common lift costs at least $ct|u|$ extra. At most $O(t)$ can be saved on the remainder.

</article>
<article>

<span class="rust"><strong>Leave more</strong></span> &nbsp; $u>0$

The saving is at most $Ctu$. A global tail bound puts the remaining cost above $ct\,e^{u/(2\sqrt g)}$.

</article>
</div>

<div class="aside">

The integral concentrates on a **bounded window** in $u$.

</div>
</div>

<div v-else class="enter">

**Theorem · Fels, Louidor and Ma** <br>
For $C^{1,1}$ domains $\sV\Subset\sW$, uniformly for $1\le t\le m_N$ and large $N$,

<div class="verdict equation navy">

$$
-\log\P\Big(\min_{x\in V_N}h^{W_N}_x\ge-m_N+t\Big)
=\Cap^{\sW}(\sV)\big[t-2\sqrt g\,\log t\big]^2+O(t).
$$

</div>

<div v-if="$clicks===3" class="below">

For the continuum capacity, minimise $\tfrac18\int_{\R^2}|\nabla F|^2$<br>
over $F\in H^1_0(\sW)$ with $F=1$ a.e. on $\sV$.

<div class="aside">

At $t=m_N$, the term inside the square is<br>
$m_N-2\sqrt g\,\log\log N+O(1)$.

</div>
</div>

<div v-else class="below">

The **same integral** also locates the common lift under this conditioning.

<div class="equation compact">

$$
\E\!\left[\left|\langle h^{W_N},\overline{\mathrm{esc}}_{V_N}\rangle
-(t-2\sqrt g\,\log t)\right|
\,\middle|\, \min_{x\in V_N}h^{W_N}_x\ge-m_N+t\right]\le C.
$$

</div>

<div class="question aside">

How can the centre recover the missing $2\sqrt g\,\log t$?

</div>

</div>
</div>

<!--
**4 min 20 s · reach 37:30**

Return to the product. On the negative log scale the two costs add. Move a single unit from the Gaussian to the remainder. The square drops by twice t minus twice s minus one, times capacity. Capacity stays between positive constants. So for s small compared to t this is a saving of order t.

We have an estimate up to multiplicative constants for the residual cost. We cannot differentiate that estimate. Instead guess where it catches up with a one-unit Gaussian saving and test the guess. Pause for the answer.

[click] Read the last line. This explains why knowing only a range of exponential speeds left a range of coefficients.

[click] Here is the test. Set u equal to the displacement from our guess. Near zero the residual cost is order t. Geometrically there are order t boxes at distance order N over t from the edge. This is the layer we just saw.

Go to the left. You could waive the entire residual cost and still lose if the Gaussian has to lift many units more. To the right, the Gaussian saving grows at most linearly. The exponential outruns it. The proof uses a global upper bound on the residual probability on this side. Beyond the range just displayed we use the full tail bound, monotonicity near the endpoint, and impossibility when the threshold is positive since the weighted boundary average of the remainder is zero.

[click] A unit interval near zero supplies a lower bound on the integral. Controlling its tails gives the matching estimate with an error of order t. The discrete capacity differs from the continuum value by order one over N here. This is the same energy convention. Set t equal to m N. The correction inside the square is exactly the one that left eleven quarters. The squared log log term itself is below the precision of the error.

[click] Restrict the same integral to large absolute u and divide by the probability. For large $K$ the conditional probability that $|u|$ exceeds $K$ is at most $C\exp\{-c(K^2+Kt)\}$. In particular the mean absolute deviation is bounded. This extra conclusion, from the proof, is the input we will use next.
-->

---
layout: chapter
section: III
title: III. Back to the bulk
level: 1
clicks: 0
---

# Back to <br> *the bulk*

Can the gap become the next target?

<!--
**14 s · reach 37:44**

The common lift leaves a gap of about $2\sqrt g\,\log t$. Centre a disk at our original site. Can we pose the wall problem again on a smaller scale?
-->

---
layout: inquiry
section: III
level: 2
label: The bulk lower bound · Nested disks
class: compare-disks
clicks: 5
---

# Recovering the missing height

<div v-if="$clicks<4" class="spread">

<article class="copy">
<div v-if="!$clicks">

Return to arbitrary domains $\sV\Subset\sW$. Centre a disk at our bulk site $x$, with

<div class="equation navy">

$$
2^n\le\dist(x,V_N^c)<2^{n+1}.
$$

</div>

For a **lower bound** on the mean,

<div class="below">

1. restrict the wall to the disk of radius $2^{n-1}$,
2. shrink the field domain to the disk of radius $2^n$, with its rim removed.

</div>

</div>

<div v-else-if="$clicks===1" class="enter">

Move $x$ to the origin. Write $D_{2^n}^\circ$ for the lattice disk with its rim removed.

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

Let $\mathcal Z_n$ be the equilibrium average on the rim of $D_{2^{n-1}}$. On this disk,

<div class="equation navy">

$$
h^{D_{2^n}^\circ}=\mathcal Z_n+\varphi^\perp
+h^{D_{2^{n-1}}^\circ}.
$$

</div>

Fix the rim values. Keep the constraint only on $D_{2^{n-2}}$.

<div class="aside">

The interior DGFF must clear the **variable wall**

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

Given the rim, add back its harmonic extension at the origin.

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

Average over the rim values given $\Omega_n(t)$. By the **1-Lipschitz property**, the random errors and the change in centring cost only $O(1)$.

<div class="verdict equation navy">

$$
\mathfrak H_n(t)\ \ge\
t-2\sqrt g\,\log t
+\mathfrak H_{n-1}\big(2\sqrt g\,\log t\big)-C.
$$

</div>

</div>

<!--
**5 min 16 s · reach 43:00**

Start in arbitrary domains. Take a dyadic radius comparable to N so we can keep halving it. First shrink the wall, then the field domain. The order matters.

[click] Drop the constraints outside the smaller orange disk. The field with the smaller wall already imposed is positively associated. Adding back the other constraints could only raise the mean. Then bring the zero boundary in to the blue circle. This second comparison uses domain monotonicity for a zero wall. We use it before introducing any other height.

Move x to the origin. The superscript circle removes one layer of vertices. Read $\mathfrak H_n(t)$ as the mean at the centre with target t above the reference depth. The field radius is twice the wall radius. Watch the orange disk become the next field domain.

[click] Reveal the rim of the orange disk. Given the rim, the last field is a fresh DGFF before imposing the constraint. Subtract the first two terms from the wall. Keep only the middle half of the disk. Replay the zoom and pause halfway. Only the view changes during the zoom. The ratio of radii is again two to one. The new wall still varies from site to site.

[click] The blue curve shows the variable wall along a chord away from the centre. The dashed line removes the common lift alone. Lower the curve to a safe constant. Use the maximum absolute harmonic value on the entire smaller disk. Here that maximum lies off the chord. Measure the wall from the smaller field's reference depth. Check the minus sign. Its valleys are shallower.

[click] Add the harmonic extension back at the origin. We still know the rim. The argument of the smaller mean is random. It can be negative. It only needs to be at most $m_{2^{n-1}}$, which holds since every rim value clears the old wall.

Raise a flat wall by one. The mean rises by at most one, since raising the outer boundary too would translate the field by exactly one. So a bounded error in mean will suffice.

[click] Both estimates must survive conditioning. The first comes from the integral. Removing one outer lattice layer changes the field on the wall by a very small harmonic term. A Gaussian comparison transfers both bounds.

The second takes a separate argument. A large negative value inside requires compensation at many low points near the edge. The box estimates averaged with harmonic measure control this. In concentric disks the unconditioned variance at the centre is especially small. Harnack's inequality then helps control the positive part. The norm also bounds the harmonic term at the origin.

Average over the rim values. The change of centring is bounded. For $n\ge5$, even $2\sqrt g\log m_{2^n}$ is below the next reference depth. Point to the two identical logarithms. What the common lift saves here becomes the target one scale down.
-->

---
layout: inquiry
section: III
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

At a bulk site $2^n\asymp N$, so $m_{2^n}=m_N+O(1)$. Set $t=m_{2^n}$.

<div class="equation navy">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
\ \ge\ \mathfrak H_n(m_{2^n})
\ \ge\ m_N-C\log^\star N.
$$

</div>
</div>
</div>

<!--
**3 min 25 s · reach 46:25**

Subtract the last inequality from t. On the right we have the very same deficit on the next disk, plus a bounded price. The deficit itself may have either sign.

Start with radius $2^{64}$. These numbers are evaluations of the deterministic map. Read the columns as radius, next target and accumulated error allowance.

[click] Halve the radius. The 68.52 units become just 6.75. That is the logarithmic saving in the cost calculation.

[click] Halve again. Now 3.05. We can use the same constant at every step.

[click] Now 1.78. The target is small while the disk is still enormous.

[click] Below one we stop. Positive association gives a nonnegative conditional mean. The last column records bounds, never measured corrections.

[click] The actual map included twice root g. Inside one more logarithm this factor costs an additive constant. Subsequent logarithms above one are one-Lipschitz. Induction gives the displayed bound with an enlarged C.

We count ordinary logarithms in that bound. Two of them already take 68.52 down to about 1.44, so the estimate can stop there even though we displayed four comparisons. In general stop between one and e.

Put back the zero wall and the original site. Passing to a disk of comparable radius changes the reference by a bounded amount. This proves the lower bound. The log-star may be an artefact of the proof.

The upper bound uses a much larger disk of radius $N\log N$. Its extra depth cancels the logarithmic saving in the wall cost. I have the comparison ready for questions.
-->

---
layout: inquiry
section: III
level: 2
title: One wall, two heights
label: Entropic repulsion · Fels, Louidor and Ma
class: return-wall
clicks: 0
---

<Discussion>
<template #default>

# One wall, two heights

For smooth domains $\sV\Subset\sW$, compare two measurements under the same wall.

<TwoHeights>
<template #site>

The bulk recovers the free depth

$$
m_N-C\log^\star N
\le \E[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}]\le m_N+C.
$$

</template>
<template #rim>

The common lift saves energy

$$
\begin{aligned}
&\E\big[\langle h^{W_N},\overline{\mathrm{esc}}_{V_N}\rangle
\mid\Omega^{W_N}_{V_N,+}\big]\\[-2pt]
&\qquad=m_N-2\sqrt g\,\log\log N+O(1).
\end{aligned}
$$

</template>
</TwoHeights>

<div class="question aside">

Can the lower error in the bulk be bounded by a constant?

</div>
</template>

<template #geometry>

# Can the centre rise much higher?

<div class="spread wider">

<article class="copy">

For the **upper bound**, put $M=N\log N$ and take $a>1+\operatorname{diam}(\sW)$.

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
**2 min · finish at 48:25**

Come back to the same two measurements. In the opening experiment it was tempting to think of a single height. There really is a common height, the projection measured at the rim. Its price determines the wall probability. Leaving a logarithmic amount to the remaining field is economical, because its rare-event cost counts boxes along a boundary layer.

But a site in the middle has room for another disk. What the common lift saves becomes the demand in that smaller problem. This is how the point recovers the same second-order depth as the deepest free valley. The pointwise result itself needs no smooth boundary. We assumed smoothness here to display both measurements together.

The lower comparison pays a bounded price every time it is used. Does that reflect a genuine loss in height, or could we get a bounded error in the bulk? That is what our argument leaves open. Thank you.

**Optional discussion, after the talk.** Press U for the upper bound, U for the estimate, and U again to return here. Translate the original site to every point of a circle just inside a much larger disk. Explain the two monotonicity comparisons on the diagram. The Gaussian entropy inequality follows by applying Jensen to the exponential moment conditional on the event and optimising the parameter. The unconditional variance of the equilibrium average is the reciprocal of twice the smaller capacity. The ratio of capacities differs from one by the order of the relative width of the annulus, by a walk escape estimate. Choosing M equal to N log N cancels the log log saving. The remaining error in the square is order log N, hence a bounded height error.
-->
