---
theme: default
layout: cover
title: Entropic repulsion for the 2D harmonic crystal
author: Heng Ma
canvasWidth: 1120
aspectRatio: 16/9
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
  Here $G_W$ is the Green function of simple random walk killed upon exiting $W$.

<div v-click>

- Equivalently, the **density** of $h^W$ is proportional to
  $$
  \exp\!\left\{-\tfrac{1}{16}
  \sum_{x\in\Z^2}\sum_{y\sim x}(h_x-h_y)^2\right\},
  $$
  where $h \equiv 0$ on $W^{c}$.

</div>

::figure::

<FieldSurface :seed="222" :size="128" :rotation-seconds="30" switchable />

<!--
Here is an unconstrained sample on a square. It turns once in 30 seconds.
Drag to rotate it or switch to the heatmap and point to a site. Both views use the same field.
The Green function counts the starting visit. Its inverse on W is the negative discrete Laplacian with zero boundary conditions.
[click] The density is with respect to Lebesgue measure on the heights in W.
Fix all heights except one. Its conditional law is Gaussian with variance one and mean equal to the average of its four neighbours. In the opening animation, we truncate this Gaussian at zero inside the disk.
-->

---
layout: definition
label: The model
class: field-definition
---

# From continuum to lattice

::body::

For a bounded planar domain $\sW$, we consider its **lattice approximation**

<div class="primary-eq">

$$
W_N:=N\sW\cap\Z^2.
$$

</div>

We study the DGFF $h^{W_N}$, as $N\to\infty$.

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
clicks: 1
---

# A hard wall at height zero

::body::

<div v-if="!$clicks">

Fix $\sV\Subset\sW$. Place a **hard wall** over $\sV$.

<div class="wall-inside">

On $V_N$, the field may touch the wall but cannot go below zero.

</div>

<div class="wall-outside">

On $W_N\setminus V_N$, the field can take either sign.

</div>

<div class="wall-condition">

We study the DGFF $h^{W_N}$ conditioned on 

<div class="wall-equation">

$$
\Omega^{W_N}_{V_N,+}:=
\big\{h^{W_N}_x\ge0\ \text{for all }x\in V_N\big\}.
$$

</div>

</div>

</div>
<div v-else>

- The hard wall favors an **upward shift** of the
interface over $V_N$. 

- Raising the interface costs <mark>energy</mark> but gains <mark>entropy</mark> by allowing
a wider range of downward fluctuations without crossing the wall. 

**Question (Repulsion height)**

For $x\in V_N$, how large is 

<div class="primary-eq">

$$
\E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big] \ ?
$$

</div>

</div>

::figure::

<HardWallDiagram />

<!--
Keep the same domain and mesh size of 1/64. The disk is an example of a region compactly contained in the domain.
Imagine a floor at height zero under the orange disk. As the view tilts, the disk stays at zero.
The teal surface is a schematic interface. The red valley passes through the floor, which the hard wall forbids.
Watch the red patch shrink as the interface rises. The field can touch the floor. Once every site over the disk is nonnegative, the event holds.
Point to the valley on the left. It is still below zero, but outside the disk. The shift illustrates the constraint and does not sample the conditional law.
[click] Now focus on a point well inside the orange disk, at least delta times N lattice units from its boundary.
We ask about a single site under a condition on all sites in the disk.
-->

---
layout: visualization
label: A fixed free sample · Numerical illustration
tone: light
---

# How far must we lift one sample?

::figure::

<GffLab lift />

<!--
Start with one fixed sample of the free field. Press Replay, or drag the slider to the left and then slowly to the right.
The section passes through the lowest site in the disk. The count includes every site in the disk.
We add a multiple of the equilibrium potential. It is one on the disk and harmonic outside. At 100 percent the minimum in the disk reaches zero.
This operation measures the depth of one sample. It does not sample the conditional law.
-->

---
layout: theorem
label: Free field · Bramson–Zeitouni (2012) and Bramson–Ding–Zeitouni (2016)
---

# The deepest valley sets the scale

At a single bulk site, $\Var(h_x^{W_N})=g\log N+O(1)$, with $g=2/\pi$. To describe the depth of the lowest site in $V_N$, set

::focus::

$$
m_N:=2\sqrt g\,\log N-\tfrac34\sqrt g\,\log\log(N\vee e).
$$

::after::

The free field dips to depth $m_N$ with fluctuations of order one.

$$
\min_{x\in V_N}h_x^{W_N}+m_N
\quad\text{is tight as } N\to\infty.
$$

::note::

<div v-click>

Does conditioning lift the mean all the way to $m_N$, including the second term?

</div>

<!--
For a fixed point the fluctuation scale is the square root of log N. For the lowest point the depth grows like log N.
The previous experiment makes the minimum a natural benchmark. The conditional law, however, can also favour samples whose valleys are shallower.
[click] This distinction matters at the scale of log log N.
-->

---
layout: theorem
label: Theorem 1.1 · Fels, Louidor and Ma
---

# The repulsion height in the bulk

Fix domains $\sV\Subset\sW$ and $\delta>0$. There exists $C>0$ such that for all sufficiently large $N$ and all $x\in V_N^\delta$,

::focus::

$$
m_N-C\log^\star N
\ \le\ \E\big[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}\big]
\ \le\ m_N+C.
$$

::after::

Here $\log^\star N$ counts how many times we must take the natural logarithm to reach a value at most one.

<div v-click>

$$
\lim_{N\to\infty}
\frac{2\sqrt g\,\log N-\E[h^{W_N}_x\mid\Omega^{W_N}_{V_N,+}]}{\log\log N}
=\tfrac34\sqrt g
\qquad\text{uniformly in }x\in V_N^\delta.
$$

</div>

::note::

<div v-click>

The bulk height matches the depth of the free minimum through second order.

</div>

<!--
Read the upper and lower errors separately. We do not obtain a bounded error from below.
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

> In the unit disk, a wider concentric wall leaves less room to drop to zero. The energy rises.

::figure::

<RadialLift :print="$nav.isPrintMode" />

<!--
Move the radius from 0.40 to 0.70. The rust curve is the minimizing radial profile in the continuum.
It stays flat on the wall and is logarithmic in distance outside. The factor one eighth matches the random walk normalization.
A lift of any height multiplies the energy by the square of that height.
-->

---
layout: theorem
label: Theorem 1.3 · Fels, Louidor and Ma
class: wide-equation
---

# The right tail of the minimum

Suppose $\sV\Subset\sW$ have $C^{1,1}$ boundaries. Uniformly for $N\ge1$ and $1\le t\le m_N$,

::focus::

$$
-\log\P\Big(\min_{x\in V_N}h_x^{W_N}\ge -m_N+t\Big)
=\Cap^{\sW}(\sV)\big[t-2\sqrt g\,\log t\big]^2+O(t).
$$

::after::

<div v-click>

Lifting the whole region by $t$ would cost $\Cap^{\sW}(\sV)\,t^2$. The field saves energy by making a smaller common lift.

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
---

# Look inside a smaller disk

::body::

Let $\sD$ be the unit disk. Take the field on $D_{2^n}^\circ$, the lattice disk with its inner vertex boundary removed.

Put a wall at height $-m_{2^n}+t$ on the disk of half the radius. Write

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
class: wide-equation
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

We average the boundary heights using the equilibrium distribution to obtain $\mathcal Z_n$.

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

$$
\mathfrak H_n(m_{2^n})\ge m_{2^n}-C\big(1+\log^\star m_{2^n}\big).
$$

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

At the hard wall, the common lift falls short of $m_N$ by about $2\sqrt g\,\log\log N$ in the disk. Smaller scales supply the rest, up to a log-star error.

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
