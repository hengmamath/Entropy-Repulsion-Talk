---
title: Entropic repulsion for the 2D harmonic crystal
author: Heng Ma
theme: default
layout: cover
canvasWidth: 1120
aspectRatio: 16/9
colorSchema: light
fonts:
  provider: none
favicon: 'data:,'
routerMode: hash
presenter: true
transition: fade
drawings:
  enabled: true
---

<script setup>
import FieldSurface from './FieldSurface.vue'
</script>

## Probability seminar

# Entropic <br> *repulsion*

for the 2D harmonic crystal

::author::

Heng Ma

Joint work with Maximilian Fels and Oren Louidor

::figure::

<FieldSurface :seed="37" />

<!--
Start with the free interface. Rust peaks are above zero and blue valleys are below.
Drag the surface to change perspective. How can we make every height in a large disk nonnegative?
The examples follow Oren Louidor’s presentation of our joint work.
-->

---
layout: definition
label: The model
---

<script setup>
import FieldMap from './FieldMap.vue'
</script>

# The discrete Gaussian free field

::body::

On a finite $D\subset\Z^2$, the **DGFF** is a centred Gaussian field $h^D$ with zero boundary conditions and covariance

$$
\E[h^D_x h^D_y]=G_D(x,y).
$$

Here $G_D(x,y)$ is the expected number of visits to $y$ by a simple random walk from $x$ killed on leaving $D$.

For a bounded domain $\sD\subset\R^2$, write

$$
D_N:=N\sD\cap\Z^2.
$$

::figure::

<FieldMap :seed="37" />

<!--
The map starts with the same sample as the cover, now viewed from above. Hover to read off a site and its height.
The boundary outside the box is fixed at zero. The colour scale saturates at approximately ±4.7.
-->

---
layout: question
label: The hard wall
---

<script setup>
import BulkDiagram from './BulkDiagram.vue'
</script>

# How high does the field lift?

::body::

Fix domains $\sV\Subset\sW$. We condition the field to stay nonnegative on $V_N$,

$$
\Omega^{W_N}_{V_N,+}=\big\{h^{W_N}_x\ge 0\ \text{for all }x\in V_N\big\}.
$$

Fix $\delta>0$. At a point $x$ in the **bulk** $V_N^\delta=(\sV^\delta)_N$, how large is the conditional mean height?

<div class="primary-eq">

$$
\E\big[h^{W_N}_x\,\big|\,\Omega^{W_N}_{V_N,+}\big]
$$

</div>

::figure::

<BulkDiagram>

The bulk $\sV^\delta$ consists of points in $\sV$ at least $\delta$ from its boundary.

</BulkDiagram>

<!--
The distance is macroscopic. The marked point represents a site after rescaling by N.
The wall occupies the whole disk, including the blue part.
-->

---
layout: visualization
tone: dark
label: Heat-bath dynamics · numerical illustration
---

<script setup>
import WallDynamics from './WallDynamics.vue'
</script>

# What changes when we impose the wall?

::figure::

<WallDynamics :seed="14" />

<!--
Play the two chains from zero, using the same uniform random numbers at every site.
This is a central cross section of a 39 by 39 box. The wall is an open disk of radius 11.5 centred at (20,20).
The horizontal coordinate is the lattice site along the central row.
The solid curve resamples from a truncated Gaussian inside the disk. The dashed curve is unconstrained.
These are finite Monte Carlo trajectories. A single trace cannot establish equilibrium or an asymptotic expansion.
-->

---
layout: theorem
label: Theorem 1 · Fels, Louidor & Ma
---

# The repulsion height to second order

Fix domains $\sV\Subset\sW$ and $\delta>0$. There exist $C>0$ and $\varepsilon_N\to 0$ such that for all sufficiently large $N$ and every $x\in V_N^\delta$,

::focus::

$$
m_N-\varepsilon_N\log\log N
\ \le\ \E\big[h^{W_N}_x\,\big|\,\Omega^{W_N}_{V_N,+}\big]
\ \le\ m_N+C.
$$

::after::

Here $m_N$ is the centering for the unconstrained maximum,

$$
m_N=2\sqrt{g}\,\log N-\tfrac34\sqrt{g}\,\log\log N,\qquad g=\tfrac{2}{\pi}.
$$

::note::

<div v-click>

The second-order term is $-\tfrac34\sqrt{g}\,\log\log N$, just as for the unconstrained maximum.

</div>

<!--
Read the bounds separately. The upper error is bounded, while the lower error is only little-o of log log N.
[click] Both bounds still identify the second-order term. Source position in Oren’s talk: slide 6.
-->

---
layout: proof
label: Consequence of Theorem 1
---

# Why do the two bounds suffice?

<ProofStep num="1">

Subtract $m_N$ and divide by $\log\log N$. Uniformly over $x\in V_N^\delta$,

$$
-\varepsilon_N\ \le\
\frac{\E[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}]-m_N}{\log\log N}
\ \le\ \frac{C}{\log\log N}.
$$

</ProofStep>

<ProofStep num="2" v-click>

Both ends tend to zero. Substituting the expression for $m_N$ gives

$$
\frac{\E[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}]-2\sqrt{g}\,\log N}{\log\log N}
\ \longrightarrow\ -\tfrac34\sqrt{g}.
$$

</ProofStep>

::note::

<div v-click>

The coefficient is determined even though the lower bound allows an unbounded error.

</div>

<!--
This is a deduction from Theorem 1, not a proof of Theorem 1 itself.
[click] The squeeze is uniform because neither endpoint depends on x.
[click] A bounded remainder on both sides would be a stronger result.
-->

---
layout: section
---

## From height to probability

# The cost of a hard wall

How unlikely is it that the entire field stays above the wall on $V_N$?

::focus::

$$
-\log\P\big(\Omega^{W_N}_{V_N,+}\big)
$$

<!--
Switch from a conditional expectation to the cost of the conditioning event.
It is useful to look at the energy needed to lift a whole region by one unit.
-->

---
layout: heuristics
label: Energy · a continuum example
---

<script setup>
import RadialLift from './RadialLift.vue'
</script>

# Where does the cost of a lift come from?

::body::

Take $\sW$ to be the unit disk and $\sV$ a concentric disk. Raise $\sV$ to height one and keep the outer boundary at zero.

The **capacity** $\Cap^{\sW}(\sV)$ is the minimum of

$$
\tfrac18\int_{\sW} |\nabla F(u)|^2\,\dd u
$$

over $F\in H^1_0(\sW)$ equal to one a.e. on $\sV$.

> A wider wall leaves less room for the height to drop. The energy rises.

::figure::

<RadialLift :print="$nav.isPrintMode" />

<!--
Move the radius from 0.40 to 0.70. Outside the wall the minimizer is harmonic.
Its value at each distance is the logarithm of that distance divided by the logarithm of the wall radius.
This continuum example uses the factor 1/8 in the capacity definition on slide 7 of Oren’s talk.
-->

---
layout: theorem
label: Theorem 2 · Fels, Louidor & Ma
class: wide-equation
---

# The right tail of the minimum

Suppose $\sV\Subset\sW$ have $C^{1,1}$ boundaries. For $N$ sufficiently large and $1\le s\le m_N$,

::focus::

$$
-\log\P\Big(\min_{x\in V_N}h^{W_N}_x\ge -m_N+s\Big)
= \Cap^{\sW}(\sV)\,\big(s-2\sqrt{g}\,\log s\big)^2+O(s).
$$

::after::

<div v-click>

The effective lift has two parts.

$$
\underbrace{s\vphantom{\log}}_{\text{threshold shift}}
\quad -\quad
\underbrace{2\sqrt{g}\,\log s}_{\text{logarithmic correction}}
$$

</div>

::note::

<div v-click>

At $s=m_N$ the threshold reaches zero. This is exactly the hard wall event.

</div>

<!--
[click] The geometry enters through capacity. The correction reduces the leading cost.
[click] Take the endpoint of the uniform estimate. The next slide works out the two terms.
Source position in Oren’s talk: slide 7.
-->

---
layout: proof
label: Corollary 3 · The hard wall probability
---

# What does the wall cost?

<ProofStep num="1">

Set $s=m_N$ in Theorem 2. Since $\log m_N=\log\log N+O(1)$,

$$
m_N-2\sqrt{g}\,\log m_N
=2\sqrt{g}\,\log N-\tfrac{11}{4}\sqrt{g}\,\log\log N+O(1).
$$

</ProofStep>

<ProofStep num="2" v-click>

Squaring turns the bounded error into an $O(\log N)$ error. Thus

<div class="primary-eq">

$$
-\log\P(\Omega^{W_N}_{V_N,+})
=\Cap^{\sW}(\sV)\big(m_N-2\sqrt{g}\,\log\log N\big)^2+O(\log N).
$$

</div>

</ProofStep>

::note::

<div v-click>

The coefficient changes from $-\tfrac34\sqrt{g}$ for the mean height to $-\tfrac{11}{4}\sqrt{g}$ inside the square.

</div>

<!--
[click] The error from squaring is of the same order as the tail estimate's original error.
[click] Distinguish the two coefficients. The second belongs to the expression inside the square.
Source position in Oren’s talk: slide 8. End here for questions.
-->
