import { ref } from 'vue';
import type { GridOptions, GridApi, GridReadyEvent, SelectionChangedEvent, IRowNode } from 'ag-grid-community';
import type { TreeItem } from '../models/treeStore.model';
import { TreeStore } from '../services/TreeStore.service';

export const useTreeTable = (initialItems: TreeItem[] = []) => {
  const treeStore = ref<TreeStore>(new TreeStore(initialItems));
  const gridApi = ref<GridApi | null>(null);
  const selectedNode = ref<any>(null);

  const getDataPath = (data: TreeItem): string[] => {
    const parents = treeStore.value.getAllParents(data.id);
    const path = parents.map((item) => item.label).reverse();
    path.push(data.label);
    return path;
  };

  const gridOptions = ref<GridOptions>({
    rowData: treeStore.value.getAll(),
    rowSelection: 'single',
    rowHeight: 40,
    headerHeight: 50,
    
    columnDefs: [
      {
        headerName: '№ п/п',
        field: 'rowNumber',
        width: 80,
        pinned: 'left',
        cellStyle: { textAlign: 'left', borderRight: 'none', display: 'flex', alignItems: 'center' },
        valueGetter: (params) => {
          if (!params.node) return null;
          let index = 0;
          gridApi.value?.forEachNode((node: IRowNode, i: number) => {
            if (node.id === params.node!.id) {
              index = i + 1;
            }
          });
          return index || null;
        },
      },
      {
        headerName: 'Название',
        field: 'label',
        flex: 1,
        cellStyle: { textAlign: 'left', borderRight: 'none', display: 'flex', alignItems: 'center' },
      },
    ],

    defaultColDef: {
      resizable: true,
      sortable: false,
      filter: false,
      headerClass: 'with-separator',
    },

    autoGroupColumnDef: {
      headerName: 'Категория',
      sortable: false,
      filter: false,
      cellRenderer: 'agGroupCellRenderer',
      cellStyle: { display: 'flex', alignItems: 'center' },
      cellRendererParams: {
        innerRenderer: (params: any) => {
          const hasChildren = treeStore.value.getChildren(params.data.id).length > 0;
          const category = hasChildren ? 'Группа' : 'Элемент';
          const categoryClass = hasChildren ? 'category-group' : 'category-element';
          return `<span class="${categoryClass}">${category}</span>`;
        },
        suppressCount: true,
      },
    },

    treeData: true,
    getDataPath: getDataPath,
    groupDefaultExpanded: -1,
    animateRows: true,

    onModelUpdated: (params) => {
      params.api.refreshCells({
        columns: ['rowNumber'],
        force: true,
      });
    },
  });

  const updateGridData = () => {
    if (gridApi.value) {
      gridApi.value.setGridOption('rowData', treeStore.value.getAll());
    }
  };

  const onGridReady = (params: GridReadyEvent) => {
    gridApi.value = params.api;
    params.api.sizeColumnsToFit();
  };

  const onSelectionChanged = (event: SelectionChangedEvent) => {
    const selectedNodes = event.api.getSelectedNodes();
    selectedNode.value = selectedNodes.length > 0 ? selectedNodes[0] : null;
  };

  const getNextId = (): number => {
    const allItems = treeStore.value.getAll();
    const labelNumbers = allItems
      .map(item => {
        const match = item.label.match(/Айтем (\d+)/);
        return match && match[1] ? parseInt(match[1]) : Date.now();
      })
      .filter(num => num > 0);
    
    return labelNumbers.length > 0 ? Math.max(...labelNumbers) + 1 : 1;
  };

  const addRootItem = () => {
    const newId = getNextId();
    const newItem: TreeItem = {
      id: newId,
      parent: null,
      label: `Айтем ${newId}`,
    };
    try {
      treeStore.value.addItem(newItem);
      updateGridData();
    } catch (error) {
      alert(`Ошибка: ${error}`);
    }
  };

  const addChildItem = () => {
    if (!selectedNode.value) return;
    const newId = getNextId();

    const newItem: TreeItem = {
      id: newId,
      parent: selectedNode.value.data.id,
      label: `Айтем ${newId}`,
    };
    try {
      treeStore.value.addItem(newItem);
      updateGridData();
      selectedNode.value.setExpanded(true);
    } catch (error) {
      alert(`Ошибка: ${error}`);
    }
  };

  const removeItem = () => {
    if (!selectedNode.value) return;
    const childrenCount = treeStore.value.getAllChildren(selectedNode.value.data.id).length;
    if (confirm(`Удалить "${selectedNode.value.data.label}" и ${childrenCount} дочерних элементов?`)) {
      treeStore.value.removeItem(selectedNode.value.data.id);
      selectedNode.value = null;
      updateGridData();
    }
  };

  const updateItem = () => {
    if (!selectedNode.value) return;
    const newLabel = prompt('Введите новое название:', selectedNode.value.data.label);
    if (newLabel && newLabel !== selectedNode.value.data.label) {
      const updatedItem: TreeItem = {
        ...selectedNode.value.data,
        label: newLabel,
      };
      try {
        treeStore.value.updateItem(updatedItem);
        updateGridData();
      } catch (error) {
        alert(`Ошибка обновления: ${error}`);
      }
    }
  };

  return {
    treeStore,
    gridApi,
    selectedNode,
    gridOptions,
    onGridReady,
    onSelectionChanged,
    addRootItem,
    addChildItem,
    removeItem,
    updateItem,
  };
};
