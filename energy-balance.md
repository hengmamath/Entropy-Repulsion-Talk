---
theme: default
layout: visualization
title: How to stay above the hard wall?
label: Energy and entropy
canvasWidth: 1120
aspectRatio: 16/9
colorSchema: light
routerMode: hash
fonts:
  provider: none
favicon: 'data:,'
clicks: 3
---

# How to stay above the hard wall?

::figure::

<EnergyBalance :step="$clicks" />

<!--
We look only at the part of each surface over the disk. Fix the common Gaussian
component. Its value sets the mean level in the disk before imposing the wall.
The fluctuations around it are independent of this component. Here are two
examples from the same set of 100 draws at N = 24. The dots mark the minima.
[click] At a smaller lift, the left example clears the wall. Very few of the
100 fluctuation patterns have sufficiently shallow valleys.
[click] A larger lift costs more energy, but even the deeper valley on the
right now fits. We count the same 100 patterns again.
[click] Compare two admissible configurations. The frequency of admissible
fluctuations alone does not tell us the typical height under conditioning.
We also need the Gaussian cost of the common lift.
-->
