---
theme: default
layout: cover
title: Random walks and harmonic functions
author: Your name
canvasWidth: 1120
aspectRatio: 16/9
colorSchema: light
routerMode: hash
fonts:
  provider: none
favicon: 'data:,'
presenter: true
transition: fade
---

## Probability seminar

# Random walks <br> and *harmonic* <br> *functions*

::author::

{{ $slidev.configs.author }}

::figure::

<WalkDomain mode="cover" :seed="926" />

<!--
The copper line is one stopped walk. The blue contours connect locations with similar probabilities of hitting the disk.
Replace the title, author and seminar. Remove the entire figure slot for a text-only cover.
-->

---
layout: definition
label: The model
---

# A walk with two stopping rules

::body::

Let $V\subset W\subset\Z^2$ be finite. Start a **simple random walk** at $x\in W\setminus V$.

At each step the walk chooses one of its four nearest neighbours with equal probability.

Stop at the first of two events.

- The walk hits $V$ at time $\tau_V$.
- The walk leaves $W$ at time $\tau_{W^c}$.

::figure::

<WalkDomain>

The disk marks $V$. The square marks the first layer outside $W$.

</WalkDomain>

<!--
The walk stops immediately if it starts on the target or outside the box.
The picture uses a 39 by 39 box, with an outer frame of absorbing sites.
-->

---
layout: question
label: Hitting probabilities
---

# Which set does the walk reach first?

::body::

For each starting site $x$, consider the chance of hitting the disk before leaving the box.

<div class="primary-eq">

$$
\P_x\big(\tau_V<\tau_{W^c}\big)
$$

</div>

The probability is one on $V$ and zero outside $W$.

> How do these two boundary values determine the probability everywhere in between?

::figure::

<WalkDomain mode="probe" />

<!--
Click or drag on the map. Darker sites have larger probabilities.
The values come from a numerical solution of the discrete boundary value problem.
-->

---
layout: visualization
label: Simulation · Simple random walk
tone: dark
---

# Two walks from the same starting point

::figure::

<WalkPair :seed="1292" />

<!--
Start with Play. The open circle marks the start, the solid dot the current site.
The two seeds are consecutive. The initial pair was chosen to show a hit and an exit.
If a walk has not stopped after 240 steps it is marked as still walking.
-->

---
layout: section
---

## The Dirichlet problem

# From paths to boundary values

What can we learn by conditioning on just the first step?

::focus::

$$
\psi_V(x)=\P_x\big(\tau_V<\tau_{W^c}\big)
$$

<!--
Call this hitting probability the equilibrium potential of V relative to W.
We will describe it without following any more sample paths.
-->

---
layout: heuristics
label: First-step analysis
---

# Four neighbours determine the centre

::body::

Start at $x\in W\setminus V$. After the first step, the chance of success is the value of $\psi_V$ at the new site.

Averaging over the four possibilities gives

$$
\psi_V(x)=\tfrac14\sum_{y\sim x}\psi_V(y).
$$

> The walk chooses its first step uniformly. This is why the potential is harmonic.

::figure::

<NeighbourMean />

<!--
Move the slider along the central row of the square. Each of the four outer sites has probability one quarter of being chosen.
The equation holds before rounding.
-->

---
layout: theorem
label: Theorem · Discrete Dirichlet problem
---

# The equilibrium potential

For finite $V\subset W\subset\Z^2$, the hitting probability $\psi_V(x)=\P_x(\tau_V<\tau_{W^c})$
solves the following boundary value problem **uniquely**.

::focus::

$$
\begin{aligned}
\Delta\psi_V &= 0 && \text{on } W\setminus V,\\
\psi_V &= 1 && \text{on } V,\\
\psi_V &= 0 && \text{on } W^c.
\end{aligned}
$$

::after::

Here $\Delta$ takes the average over the four neighbours and subtracts the value at the site.

::note::

<div v-click>

The boundary values and the local averaging rule determine every hitting probability.

</div>

<!--
Existence follows from the previous slide and the convention that a hitting time can be zero.
[click] It remains to prove uniqueness.
-->

---
layout: proof
label: Proof · Maximum principle
---

# Why is the solution unique?

<ProofStep num="1">

The difference of two solutions is harmonic on $W\setminus V$ and zero on $V\cup W^c$.

</ProofStep>

<ProofStep num="2" v-click>

If the difference has a positive maximum, it attains it in $W\setminus V$. Since the value there is the average of its neighbours, all four must attain the same maximum.

</ProofStep>

<ProofStep num="3" v-click>

Follow nearest-neighbour steps to the boundary. The maximum propagates all the way there, contradicting the zero boundary value.

</ProofStep>

::note::

<div v-click>

Interchange the two solutions to rule out a negative minimum. The solutions agree.

</div>

<!--
[click] Finiteness ensures a positive maximum is attained.
[click] A path in a fixed coordinate direction eventually meets V or leaves W.
[click] Apply the argument to the reversed difference.
-->
