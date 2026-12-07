import { hotspotAt, inventoryCardAt, VIEW } from './config.js';
import {
  inspectHotspot,
  orderedInventory,
  resetAdventure,
  selectInventoryItem,
  useItemOnHotspot,
} from './adventure.js';

function logicalPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
  const offsetX = (rect.width - VIEW.width * scale) / 2;
  const offsetY = (rect.height - VIEW.height * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

export function attachPointer(canvas, state, onChange) {
  function updateHover(point) {
    const spot = hotspotAt(point.x, point.y);
    const card = inventoryCardAt(point.x, point.y, state.inventory.length);
    state.ui.hoverHotspot = spot ? spot.id : null;
    state.ui.hoverCard = card;
    state.ui.cursor.x = point.x;
    state.ui.cursor.y = point.y;
    state.ui.cursor.kind = spot || card >= 0 || state.selected ? 'hand' : 'arrow';
    onChange();
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(logicalPoint(canvas, event));
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const point = logicalPoint(canvas, event);
    updateHover(point);
    const items = orderedInventory(state);
    const card = inventoryCardAt(point.x, point.y, items.length);
    if (card >= 0 && items[card]) {
      selectInventoryItem(state, items[card]);
      onChange();
      return;
    }
    const spot = hotspotAt(point.x, point.y);
    if (spot) {
      if (state.selected) useItemOnHotspot(state, state.selected, spot.id);
      else inspectHotspot(state, spot.id);
      onChange();
    }
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (state.selected) {
        state.selected = null;
        onChange();
      }
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      resetAdventure(state);
      onChange();
      return;
    }
    const index = Number.parseInt(event.key, 10) - 1;
    if (Number.isInteger(index) && index >= 0) {
      const items = orderedInventory(state);
      if (items[index]) {
        selectInventoryItem(state, items[index]);
        onChange();
      }
    }
  });
}
