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
