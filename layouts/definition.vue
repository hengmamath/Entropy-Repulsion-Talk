<template>
  <MathColumns kind="definition">
    <template v-for="(_, name) in $slots" #[name]><slot :name="name" /></template>
  </MathColumns>
</template>
