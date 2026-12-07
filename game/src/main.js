import {
  createAdventureState,
  inspectHotspot,
  resetAdventure,
  selectInventoryItem,
  useItemOnHotspot,
} from './adventure.js';
import { createPainter } from './painter.js';
import { attachPointer } from './pointer.js';
import { applyShotStage } from './shotStages.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const painter = createPainter(canvas);
let state = createAdventureState();
let lastAnnouncement = '';

function announce() {
  const line = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  if (line !== lastAnnouncement) {
    lastAnnouncement = line;
    statusLine.textContent = line;
  }
}

window.__adventure = {
  getState: () => state,
  inspect: (id) => {
    inspectHotspot(state, id);
    announce();
  },
  select: (id) => {
    selectInventoryItem(state, id);
    announce();
  },
  use: (item, hotspot) => {
    useItemOnHotspot(state, item, hotspot);
    announce();
  },
  reset: () => {
    resetAdventure(state);
    announce();
  },
};

if (shotName) {
  const time = applyShotStage(shotName, state);
  announce();
  let frames = 0;
  function paintShot() {
    painter.draw(state, time);
    frames += 1;
    if (frames < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paintShot);
} else {
  attachPointer(canvas, state, announce);
  announce();
  function frame(now) {
    painter.draw(state, now / 1000);
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
