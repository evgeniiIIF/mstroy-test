<template>
  <div id="app">
    <div class="container">
      <TreeTable />
    </div>
  </div>
</template>

<script setup lang="ts">
import TreeTable from './components/TreeTable.vue'
</script>

<style>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
</style>