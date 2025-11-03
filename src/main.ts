import { createApp } from 'vue'
import App from './App.vue'

// Ag-Grid импорты
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community'
import { TreeDataModule } from 'ag-grid-enterprise'
import { AgGridVue } from 'ag-grid-vue3'

// Регистрируем модули
ModuleRegistry.registerModules([AllCommunityModule, TreeDataModule])

const app = createApp(App)

// Регистрируем компонент AgGridVue глобально
app.component('AgGridVue', AgGridVue)

app.mount('#app')