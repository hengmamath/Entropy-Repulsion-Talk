<script setup>
defineProps({ rim: Boolean })
</script>

<template>
  <table aria-label="Which heights match the expected depth of the deepest valley?">
    <thead><tr><th>Model and measurement</th><th>First order</th><th>Second order</th></tr></thead>
    <tbody>
      <tr><th scope="row">DGFF, <i>d</i> ≥ 3</th><td class="saving">Compromise</td><td class="skip">—</td></tr>
      <tr><th scope="row">Binary tree, fixed leaf</th><td>Entropy wins</td><td class="saving">Compromise</td></tr>
      <tr><th scope="row">2D DGFF, bulk site</th><td>Entropy wins</td><td>Entropy wins</td></tr>
      <tr v-if="rim"><th scope="row">2D DGFF, site at the rim</th><td>Entropy wins</td><td class="saving">Compromise</td></tr>
    </tbody>
  </table>
</template>

<style scoped>
table {width:100%;border-collapse:collapse;font:400 27px/1.22 var(--book)}
th,td {text-align:center;padding:10px 14px;border-bottom:1px solid var(--hair);font-weight:400}
thead th {font:550 19px/1.4 var(--text);color:var(--muted)}
th:first-child {text-align:left;width:42%}
td {color:var(--blue);width:29%}
td.saving {color:var(--rust)}
td.skip {color:var(--muted)}
tbody tr:last-child > * {font-weight:600}
tbody tr:last-child td:last-child {background:var(--pale)}
tbody tr:last-child td.saving:last-child {background:var(--sand)}
</style>
