<template>
  <div class="tree-table">
    <div class="tree-table__toolbar">
      <button @click="addRootItem" class="tree-table__btn tree-table__btn--primary">Добавить корневой</button>
      <button @click="addChildItem" class="tree-table__btn tree-table__btn--primary" :disabled="!selectedNode">Добавить дочерний</button>
      <button @click="removeItem" class="tree-table__btn tree-table__btn--danger" :disabled="!selectedNode">Удалить</button>
      <button @click="updateItem" class="tree-table__btn tree-table__btn--secondary" :disabled="!selectedNode">Изменить</button>
    </div>

    <ag-grid-vue class="ag-theme-quartz" :gridOptions="gridOptions" @grid-ready="onGridReady" @selection-changed="onSelectionChanged"> </ag-grid-vue>
  </div>
</template>

<script setup lang="ts">
import { AgGridVue } from 'ag-grid-vue3';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
import { useTreeTable } from '../composables/useTreeTable';
import { initialItems } from '../constants/treeStore.constants';

const { gridOptions, onGridReady, onSelectionChanged, addRootItem, addChildItem, removeItem, updateItem, selectedNode } = useTreeTable(initialItems);
</script>

<style scoped>
.tree-table .ag-theme-quartz {
  height: 100%;
}

.tree-table {
  height: 700px;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.tree-table__toolbar {
  margin-bottom: 15px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px;
  background: #f5f5f5;
  border-radius: 4px;
}

.tree-table__btn {
  padding: 8px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  background: white;
  transition: background-color 0.3s;
}

.tree-table__btn:hover:not(:disabled) {
  background: #e9ecef;
}

.tree-table__btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.tree-table__btn--primary {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.tree-table__btn--primary:hover:not(:disabled) {
  background: #0056b3;
}

.tree-table__btn--secondary {
  background: #6c757d;
  color: white;
  border-color: #6c757d;
}

.tree-table__btn--secondary:hover:not(:disabled) {
  background: #545b62;
}

.tree-table__btn--danger {
  background: #dc3545;
  color: white;
  border-color: #dc3545;
}

.tree-table__btn--danger:hover:not(:disabled) {
  background: #c82333;
}

/* Стили для категорий */
:deep(.category-group) {
  background-color: #e3f2fd;
  font-weight: 600;
  color: #1565c0;
  padding: 4px 12px;
  border-radius: 4px;
  display: inline-block;
}

:deep(.category-element) {
  background-color: #f3e5f5;
  color: #7b1fa2;
  padding: 4px 12px;
  border-radius: 4px;
  display: inline-block;
}

:deep(.ag-cell-wrapper.ag-row-group) {
  align-items: center;
}

:deep(.ag-theme-quartz .with-separator) {
  border-right: 1px solid #e0e0e0;
}

:deep(.ag-theme-quartz .with-separator:last-child) {
  border-right: none;
}

:deep(.ag-cell-focus) {
  border: none !important;
}
</style>
