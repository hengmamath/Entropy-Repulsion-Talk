<template>
  <MathColumns kind="heuristics">
    <template v-for="(_, name) in $slots" #[name]><slot :name="name" /></template>
  </MathColumns>
</template>
