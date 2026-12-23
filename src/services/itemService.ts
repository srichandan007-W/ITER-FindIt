import { INITIAL_ITEMS } from '../data/mockData';
import { ItemReport, ItemStatus } from '../types';
import { readStorage, writeStorage } from './storage';

const ITEMS_KEY = 'items';

function loadItems(): ItemReport[] {
  const stored = readStorage<ItemReport[] | null>(ITEMS_KEY, null);
  if (!stored || stored.length === 0) {
    writeStorage(ITEMS_KEY, INITIAL_ITEMS);
    return INITIAL_ITEMS;
  }
  return stored;
}

/**
 * Isolated item service abstraction.
 * Designed to swap cleanly with Flask endpoints (/api/items).
 */
export const itemService = {
  getItems(): ItemReport[] {
    return loadItems();
  },

  getItemById(id: string): ItemReport | undefined {
    return loadItems().find((item) => item.id === id);
  },

  createItem(
    payload: Omit<ItemReport, 'id' | 'createdAt' | 'status' | 'isDemoData'>
  ): ItemReport {
    const items = loadItems();
    const newItem: ItemReport = {
      ...payload,
      id: `item-${Date.now().toString(36)}`,
      status: 'active',
      createdAt: new Date().toISOString(),
      isDemoData: true,
    };
    const next = [newItem, ...items];
    writeStorage(ITEMS_KEY, next);
    return newItem;
  },

  updateItem(id: string, patch: Partial<ItemReport>): ItemReport | undefined {
    const items = loadItems();
    let updated: ItemReport | undefined;
    const next = items.map((item) => {
      if (item.id === id) {
        updated = { ...item, ...patch };
        return updated;
      }
      return item;
    });
    writeStorage(ITEMS_KEY, next);
    return updated;
  },

  updateStatus(id: string, status: ItemStatus): ItemReport | undefined {
    return this.updateItem(id, { status });
  },

  deleteItem(id: string): void {
    const items = loadItems();
    writeStorage(
      ITEMS_KEY,
      items.filter((i) => i.id !== id)
    );
  },
};
