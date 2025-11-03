import type { ITreeStore, TreeItem } from "../models/treeStore.model";

export class TreeStore implements ITreeStore {
  private items: TreeItem[];
  private itemsMap: Map<string | number, TreeItem>;
  private childrenMap: Map<string | number, TreeItem[]>;

  constructor(items: TreeItem[] = []) {
    this.items = [...items];
    this.itemsMap = new Map();
    this.childrenMap = new Map();
    this.initializeMaps();
  }

  private initializeMaps(): void {
    this.items.forEach((item) => {
      this.itemsMap.set(item.id, item);
    });

    this.items.forEach((item) => {
      if (item.parent !== null) {
        const parentId = item.parent;
        if (!this.childrenMap.has(parentId)) {
          this.childrenMap.set(parentId, []);
        }
        this.childrenMap.get(parentId)!.push(item);
      }
    });
  }

  getAll(): TreeItem[] {
    return [...this.items];
  }

  getItem(id: string | number): TreeItem | undefined {
    return this.itemsMap.get(id);
  }

  getChildren(id: string | number): TreeItem[] {
    return this.childrenMap.get(id) || [];
  }

  getAllChildren(id: string | number): TreeItem[] {
    const result: TreeItem[] = [];
    const stack: TreeItem[] = [...this.getChildren(id)];

    while (stack.length > 0) {
      const current = stack.pop()!;
      result.push(current);
      stack.push(...this.getChildren(current.id));
    }

    return result;
  }

  getAllParents(id: string | number): TreeItem[] {
    const result: TreeItem[] = [];
    let current = this.getItem(id);

    while (current && current.parent !== null) {
      const parent = this.getItem(current.parent);
      if (parent) {
        result.push(parent);
        current = parent;
      } else {
        break;
      }
    }

    return result;
  }

  addItem(item: TreeItem): void {
    if (this.itemsMap.has(item.id)) {
      return
    }

    if (item.parent !== null && !this.itemsMap.has(item.parent)) {
      return
    }

    this.items.push(item);
    this.itemsMap.set(item.id, item);

    if (item.parent !== null) {
      const parentId = item.parent;
      if (!this.childrenMap.has(parentId)) {
        this.childrenMap.set(parentId, []);
      }
      this.childrenMap.get(parentId)!.push(item);
    }

    if (!this.childrenMap.has(item.id)) {
      this.childrenMap.set(item.id, []);
    }
  }

  removeItem(id: string | number): void {
    const item = this.getItem(id);
    if (!item) return;

    const allChildren = this.getAllChildren(id);
    const idsToRemove = [id, ...allChildren.map((child) => child.id)];

    idsToRemove.forEach((itemId) => {
      this.items = this.items.filter((item) => item.id !== itemId);
      this.itemsMap.delete(itemId);
      this.childrenMap.delete(itemId);
    });

    this.childrenMap.forEach((children, parentId) => {
      this.childrenMap.set(
        parentId,
        children.filter((child) => !idsToRemove.includes(child.id))
      );
    });
  }

  updateItem(updatedItem: TreeItem): void {
    const existingItem = this.getItem(updatedItem.id);
    if (!existingItem) {
      return
    }

    if (existingItem.parent !== updatedItem.parent) {
      if (existingItem.parent !== null) {
        const oldParentChildren = this.childrenMap.get(existingItem.parent);
        if (oldParentChildren) {
          this.childrenMap.set(
            existingItem.parent,
            oldParentChildren.filter((child) => child.id !== updatedItem.id)
          );
        }
      }

      if (updatedItem.parent !== null) {
        if (!this.childrenMap.has(updatedItem.parent)) {
          this.childrenMap.set(updatedItem.parent, []);
        }
        this.childrenMap.get(updatedItem.parent)!.push(updatedItem);
      }
    }

    const index = this.items.findIndex((item) => item.id === updatedItem.id);
    if (index !== -1) {
      this.items[index] = updatedItem;
    }

    this.itemsMap.set(updatedItem.id, updatedItem);
  }
}