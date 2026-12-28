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

## The two-dimensional harmonic crystal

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
clicks: 3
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

<LatticeApproximation :step="$clicks" />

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

- The hard wall favors an **upward shift** of the
interface over $V_N$.

- Raising the interface costs <mark>energy</mark> but gains <mark>entropy</mark> by allowing
a wider range of downward fluctuations without crossing the wall.

<div class="balance-question">

***Question.*** **Energy or entropy — which wins? Or is there a compromise?**<br>
*How can we tell?*

</div>

<div v-click class="balance-answer">

Look at the **repulsion height**!

<div class="primary-eq">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
$$

</div>

</div>

<!--
[click] We ask about a single site under a condition on all sites in the disk.
-->

---
layout: question
label: Free field · Bramson–Zeitouni (2012) and Bramson–Ding–Zeitouni (2016)
class: valley-question
clicks: 2
---

# How high is high enough?

::body::

How deep is the **deepest valley** of the unconstrained field over $V_N$?

<div v-click="1">

<div class="primary-eq">

$$
\min_{x\in V_N}h_x^{W_N}=-m_N+O_{\P}(1),
$$

</div>

where $g=2/\pi$ and

$$
m_N:=2\sqrt g\,\log N-\tfrac34\sqrt g\,\log\log N.
$$

</div>

<div v-click="2" class="valley-guess">

**Does the bulk mean rise this far?**

<div class="primary-eq">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
\overset{?}{\approx}m_N
$$

</div>

*Or can the field save energy by lifting less?*

</div>

::figure::

<ValleyLift :step="$clicks" />

<!--
How should we judge the height we just defined? Take the wall away and look at one free sample.
We show only the part over the disk. The orange disk marks zero. The dot marks the lowest site.
[click] At one bulk site the standard deviation grows like the square root of log N.
The deepest valley has depth m_N up to a tight error. This is why we used m_N in the three panels.
[click] Lift every height on the disk by m_N. The fluctuations stay the same and the minimum comes close to zero.
In this sample it is still slightly negative. A deterministic shift need not clear the wall.
Under conditioning, the field could also suppress deep valleys and save energy.
For a site well inside the disk, does the mean match m_N even through the log log N term?
-->

---
layout: theorem
theorem: '1'
attribution: Fels, Louidor, M. 2026+
clicks: 2
class: bulk-height
---

# The repulsion height in the bulk

::statement::

Fix domains $\sV\Subset\sW$ and $\delta>0$. There exists $C>0$ such that for all sufficiently large $N$ and all $x\in V_N^\delta$,

::focus::

$$
m_N-C\log^\star N
\ \le\ \E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
\ \le\ m_N+C.
$$

::after::

<div v-if="!$clicks || $nav.isPrintMode" class="log-star">

Here $\log^\star N:=\min\{k\in\Z_{\ge 0}:\log^{(k)}N\le 1\}$,<br>
where $\log^{(0)}N=N$ and $\log^{(k+1)}N=\log(\log^{(k)}N)$ whenever $\log^{(k)}N>1$.

</div>

<div v-if="$clicks || $nav.isPrintMode" class="second-order">

$$
\lim_{N\to\infty}
\frac{2\sqrt g\,\log N-\E[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}]}{\log\log N}
=\tfrac34\sqrt g
\qquad\text{uniformly in }x\in V_N^\delta.
$$

</div>

::note::

<div v-click="2">

The bulk height matches the depth of the free minimum through second order.

</div>

<!--
Read the upper and lower errors separately. We do not obtain a bounded error from below.
Start with N and take natural logarithms until the value first reaches one or less. For N equal to one, no iteration is needed.
[click] Dividing by log log N removes both errors, since log-star grows much more slowly.
[click] Keep the log-star in mind. We will see a logarithm arise at each step of a recursion on disks.
-->

---
layout: section
---

## From height to probability

# How rare is the hard wall?

Raise the threshold by $t$ from $-m_N$. At $t=m_N$ it reaches zero.

::focus::

$$
-\log\P\Big(\min_{x\in V_N}h_x^{W_N}\ge -m_N+t\Big)
$$

<!--
There is a reason to consider every intermediate threshold. After we remove one common lift, the remaining field still has to clear a lower wall.
First ask how expensive it is to move the entire disk up together.
-->

---
layout: heuristics
label: The energy of a common lift
class: capacity
---

<script setup>
import RadialLift from '/examples/gff/RadialLift.vue'
</script>

# How does the shape of the wall enter?

::body::

Raise $\sV$ by one unit and keep the outer boundary at zero. The **capacity** $\Cap^{\sW}(\sV)$ is the minimum of

$$
\tfrac18\int_{\R^2}|\nabla F(u)|^2\,\dd u
$$

over $F\in H^1_0(\sW)$ with $F=1$ a.e. on $\sV$.

> In the unit disk, a wider wall makes the drop to zero steeper and raises the energy.

::figure::

<RadialLift :print="$nav.isPrintMode" />

<!--
Move the radius from 0.40 to 0.70. The rust curve is the minimizing radial profile in the continuum.
It stays flat on the wall and is logarithmic in distance outside. The factor one eighth matches the random walk normalization.
A lift of any height multiplies the energy by the square of that height.
-->

---
layout: theorem
theorem: '2'
attribution: Fels, Louidor, M. 2026+
class: wide-equation
---

# The right tail of the minimum

::statement::

Let $\sV\Subset\sW$ have $C^{1,1}$ boundaries. Uniformly for $N\ge1$ and $1\le t\le m_N$,

::focus::

$$
-\log\P\Big(\min_{x\in V_N}h_x^{W_N}\ge -m_N+t\Big)
=\Cap^{\sW}(\sV)\big[t-2\sqrt g\,\log t\big]^2+O(t).
$$

::after::

<div v-click>

A uniform lift of $t$ costs $\Cap^{\sW}(\sV)\,t^2$. The field saves energy by lifting less.

$$
\underbrace{t-2\sqrt g\,\log t}_{\text{common lift}}
\quad+\quad
\underbrace{2\sqrt g\,\log t}_{\text{left to the fluctuations}}
\quad=\quad t.
$$

</div>

::note::

<div v-click>

Where does the remaining height come from at a bulk point?

</div>

<!--
The implicit constant may depend on the two domains.
[click] Interpret the split at large t, up to bounded fluctuations. The equilibrium average is the common Gaussian component.
[click] Before returning to the bulk point, take the endpoint of the probability estimate.
-->

---
layout: proof
label: Corollary 1.4 · Under the same boundary assumptions
---

# The cost of the hard wall

<ProofStep num="1">

Set $t=m_N$. Since $\log m_N=\log\log N+O(1)$, the tail estimate gives

$$
-\log\P\big(\Omega^{W_N}_{V_N,+}\big)
=\Cap^{\sW}(\sV)\big(m_N-2\sqrt g\,\log\log N\big)^2+O(\log N).
$$

</ProofStep>

<ProofStep num="2" v-click>

Substituting the centering gives, for large $N$,

<div class="primary-eq">

$$
m_N-2\sqrt g\,\log\log N
=2\sqrt g\,\log N-\tfrac{11}{4}\sqrt g\,\log\log N.
$$

</div>

</ProofStep>

::note::

<div v-click>

The coefficient inside the square is $11/4$. The bulk mean has coefficient $3/4$.

</div>

<!--
A bounded error inside the square changes the answer by order log N, already covered by the theorem.
[click] The coefficient eleven quarters is three quarters plus two.
[click] Only part of the conditional height is carried by the common lift. Let us look inside the disk.
-->

---
layout: heuristics
label: Lower bound · Reduction to disks
class: disk-step
---

# Look inside a smaller disk

::body::

Let $\sD$ be the unit disk. Remove the inner vertex boundary of $D_{2^n}$ to obtain $D_{2^n}^\circ$.

For the field on $D_{2^n}^\circ$, place a wall at height $-m_{2^n}+t$ on the disk of half the radius. Write

$$
\Omega_n(t):=\big\{h^{D_{2^n}^\circ}\ge -m_{2^n}+t
\ \text{on }D_{2^{n-1}}\big\}.
$$

> After one step, both radii halve. What happens to the required lift?

::figure::

<DiskStep />

<!--
To lower-bound the height at a bulk point, first restrict the wall to a disk around that point. Then shrink the field domain to a larger concentric disk still inside V_N.
Both comparisons lower the mean. The larger radius is a power of two comparable to N, so its centering differs from m_N by a bounded amount.
In this picture the next field lives inside the current wall. We keep the next constraint only on the dashed disk.
-->

---
layout: theorem
label: The Gaussian decomposition · Following Fels, Louidor and Wu (2026)
---

# How much lift comes from the boundary?

On $D_{2^{n-1}}$ the free field splits into three independent parts.

::focus::

$$
h^{D_{2^n}^\circ}
=\underbrace{\mathcal Z_n}_{\text{common lift}}
+\underbrace{\varphi^\perp}_{\text{harmonic remainder}}
+\underbrace{h^{D_{2^{n-1}}^\circ}}_{\text{interior DGFF}}.
$$

::after::

The equilibrium average of the boundary heights gives $\mathcal Z_n$.

<div v-click>

For $1\le t\le m_{2^n}$, the proof of the tail estimate gives

$$
\E\big[\,|\mathcal Z_n-(t-2\sqrt g\,\log t)|\,\bigm|\,\Omega_n(t)\big]\le C.
$$

</div>

::note::

<div v-click>

The interior field still has to supply about $2\sqrt g\,\log t$.

</div>

<!--
Independence here is before conditioning. Project onto the equilibrium potential in the Dirichlet inner product. This potential equals one throughout the smaller disk.
The Gibbs–Markov property separates the independent interior field. The rest of the boundary data extends harmonically into the disk.
[click] The concentration estimate is an extra conclusion of the proof, not a formal consequence of the tail formula alone.
[click] The harmonic remainder has bounded conditional expected supremum in absolute value on the next disk.
-->

---
layout: proof
label: Lower bound · One step of the recursion
---

# The missing height shrinks logarithmically

<ProofStep num="1">

Measure the shortfall of the conditional mean at the centre.

$$
\mathfrak H_n(t):=\E\big[h_{\mathbf 0}^{D_{2^n}^\circ}\mid\Omega_n(t)\big],
\qquad \widetilde{\mathfrak H}_n(t):=t-\mathfrak H_n(t).
$$

</ProofStep>

<ProofStep num="2" v-click>

Restrict the next wall to $D_{2^{n-2}}$. The harmonic remainder and the change of centering cost a bounded amount in expectation. For $n\ge5$ and $1\le t\le m_{2^n}$,

<div class="primary-eq">

$$
\widetilde{\mathfrak H}_n(t)
\le\widetilde{\mathfrak H}_{n-1}\big(2\sqrt g\,\log t\big)+C.
$$

</div>

</ProofStep>

::note::

<div v-click>

Each step takes a logarithm of the remaining lift and adds a bounded error.

</div>

<!--
Wall comparison makes the shortfall nondecreasing and one-Lipschitz in t.
[click] Given the two boundary components, restrict the wall again. Lower it by the supremum of the harmonic remainder in absolute value.
The change of centering is bounded. The Lipschitz estimate and conditional concentration let us replace the random remaining lift by twice root g times log t.
[click] This is the step responsible for the iterated logarithm.
-->

---
layout: proof
label: Lower bound · Iteration
---

# Why does log-star appear?

<ProofStep num="1">

Iterating the recursion gives, while $\log^{(k)}t>1$,

$$
t-\mathfrak H_n(t)\le 2\sqrt g\,\log^{(k)}t+Ck.
$$

</ProofStep>

<ProofStep num="2" v-click>

For $t>e$, take $k=\log^\star t-1$. Then $1<\log^{(k)}t\le e$. At the hard wall,

<div class="primary-eq">

$$
\mathfrak H_n(m_{2^n})\ge m_{2^n}-C\big(1+\log^\star m_{2^n}\big).
$$

</div>

</ProofStep>

::note::

<div v-click>

At a bulk point we can fit a disk of radius comparable to $N$. Replacing $m_{2^n}$ by $m_N$ then costs only $O(1)$.

</div>

<!--
Here k is a positive integer and t is at most the centering. Apply the recursion inductively, using that log is one-Lipschitz above one. The fixed factor inside each new logarithm contributes only a bounded error per step.
[click] The iterated logarithm is bounded at the stopping step. For bounded t, nonnegativity of the conditional mean suffices.
[click] Now take the largest dyadic disk allowed by the distance to the boundary. The domain comparison gives the uniform lower bound.
-->

---
layout: theorem
label: Conclusion · Fels, Louidor and Ma
---

# The bulk recovers the missing height

With a hard wall on the disk, the common lift is about $2\sqrt g\,\log\log N$ below $m_N$.<br>
Smaller scales supply the rest, up to a log-star error.

::focus::

$$
m_N-C\log^\star N
\ \le\ \E\big[h_x^{W_N}\mid\Omega^{W_N}_{V_N,+}\big]
\ \le\ m_N+C.
$$

::after::

For fixed $\sV\Subset\sW$ and $\delta>0$, this holds uniformly over $x\in V_N^\delta$ for large $N$.

$$
m_N=2\sqrt g\,\log N-\tfrac34\sqrt g\,\log\log N.
$$

::note::

Can the lower error also be bounded by a constant?

<!--
The same depth that cleared the wall for one free sample is the correct benchmark for the mean through second order.
The smaller scales explain why the probability calculation alone underestimates the height. We have sketched the lower bound today.
Leave the question on screen. Thank you.
-->
