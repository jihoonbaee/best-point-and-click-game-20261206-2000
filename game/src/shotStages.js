import { createAdventureState } from './adventure.js';
import { HOTSPOTS } from './config.js';

function spot(id) {
  return HOTSPOTS.find((candidate) => candidate.id === id);
}

export function applyShotStage(name, state) {
  const fresh = createAdventureState();
  state.inventory = fresh.inventory;
  state.selected = fresh.selected;
  state.flags = fresh.flags;
  state.dialogue = fresh.dialogue;

  if (name === 'dialogue') {
    state.flags.oiled = true;
    state.flags.wound = true;
    state.dialogue = {
      speaker: 'THE WHALE',
      text: 'My heart turns... but the dark is still heavy. Bring me a little starlight.',
    };
    state.ui.hoverHotspot = 'eye';
    state.ui.cursor = { ...spot('eye').cursor, kind: 'hand' };
    return 1.4;
  }

  if (name === 'progress') {
    state.flags.lockerOpen = true;
    state.inventory = ['brass_key', 'moth_jar', 'whale_oil'];
    state.selected = 'whale_oil';
    state.dialogue = {
      speaker: 'LAMPLIGHTER',
      text: 'A sealed can of whale oil — still sweet. It goes in the satchel.',
    };
    state.ui.hoverHotspot = 'socket';
    state.ui.cursor = { ...spot('socket').cursor, kind: 'hand' };
    return 2.1;
  }

  if (name === 'solved') {
    state.flags.oiled = true;
    state.flags.wound = true;
    state.flags.freed = true;
    state.inventory = ['brass_key', 'star_pearl'];
    state.dialogue = {
      speaker: 'THE WHALE',
      text: 'Starlight... yes. The tide remembers me. Keep this pearl of dawn, lamplighter.',
    };
    state.ui.hoverHotspot = 'eye';
    state.ui.cursor = { ...spot('eye').cursor, kind: 'hand' };
    return 2.6;
  }

  state.ui.hoverHotspot = 'eye';
  state.ui.cursor = { ...spot('eye').cursor, kind: 'hand' };
  return 1.1;
}
