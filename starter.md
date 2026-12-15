---
theme: default
layout: cover
title: Your talk title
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

## Seminar · Date

# Your talk *title*

A short subtitle

::author::

{{ $slidev.configs.author }}

Affiliation or joint work

<!--
Optional: add a ::figure:: slot after the author for an image, SVG or Vue component.
Keep the title in the headmatter in sync with the visible heading.
-->

---
layout: definition
label: Definition
---

# The setting

::body::

Introduce the **object** and its assumptions.

$$
\text{Defining equation}
$$

Explain the notation that will appear on the next slide.

<!--
Add ::figure:: and a local image or Vue component for a right-hand column.
-->

---
layout: question
label: The question
---

# What do we want to know?

::body::

State the question in a sentence.

<div class="primary-eq">

$$
\text{Quantity of interest}
$$

</div>

> What should we expect?

---
layout: visualization
label: Numerical illustration
tone: dark
---

# What changes during the simulation?

::figure::

<SimulationPlayer :steps="100" :fps="12" v-slot="{ step }">
  <div class="demo-frame">Frame {{ step }} / 100</div>
</SimulationPlayer>

<!--
Replace the div with your own component and pass :step="step".
For a static image, replace SimulationPlayer with the image alone.
Press D for light or dark projection.
-->

---
layout: section
---

## Section title

# The next question

Connect the first part to the next one.

::focus::

$$
\text{Central expression}
$$

---
layout: heuristics
label: Heuristics
---

# Why should we expect this?

::body::

Describe the mechanism.

$$
\text{Key comparison}
$$

> Explain which term matters and why.

<!--
Optional: add ::figure:: followed by a diagram or a slider-controlled component.
-->

---
layout: theorem
label: Theorem · Authors
---

# The main result

State the assumptions and quantifiers.

::focus::

$$
\text{Main conclusion}
$$

::after::

Explain the scale or the range of validity.

::note::

<div v-click>

Give one consequence of the theorem.

</div>

---
layout: proof
label: Proof
---

# The key step

<ProofStep num="1">

State the reduction.

</ProofStep>

<ProofStep num="2" v-click>

Justify the estimate.

$$
\text{Estimate}
$$

</ProofStep>

::note::

<div v-click>

Conclude the argument.

</div>
