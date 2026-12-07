// The adventure's whole rulebook: the items the lamplighter can carry, the four things in
// the cove that answer a click, and the short three-beat puzzle that wakes the star-whale.
// Rendering never changes state; every branch below is a pure update of the same small object.

export const ITEMS = {
  brass_key: {
    name: 'Brass Key',
    short: 'Brass Key',
    icon: 'key',
    description: 'A heavy brass key, still warm from your pocket.',
  },
  moth_jar: {
    name: 'Moth Jar',
    short: 'Moth Jar',
    icon: 'jar',
    description: 'A jar of sleepy glow-moths, their light pressed against the glass.',
  },
  whale_oil: {
    name: 'Whale Oil',
    short: 'Whale Oil',
    icon: 'oil',
    description: 'A sealed can of whale oil. The label says: for stubborn hearts.',
  },
  star_pearl: {
    name: 'Starpearl',
    short: 'Starpearl',
    icon: 'pearl',
    description: 'A pearl of dawnlight, warm as a coal and light as a promise.',
  },
};

const ITEM_ORDER = ['brass_key', 'moth_jar', 'whale_oil', 'star_pearl'];

export function createAdventureState() {
  return {
    inventory: ['brass_key', 'moth_jar'],
    selected: null,
    flags: {
      lockerOpen: false,
      oiled: false,
      wound: false,
      freed: false,
    },
    dialogue: {
      speaker: 'THE WHALE',
      text: 'Lamplighter... my heart has stopped, and the dark is heavy. Wind me. Light me.',
    },
    ui: {
      hoverHotspot: null,
      hoverCard: -1,
      cursor: { x: 774, y: 393, kind: 'hand' },
    },
  };
}

export function resetAdventure(state) {
  const fresh = createAdventureState();
  state.inventory = fresh.inventory;
  state.selected = fresh.selected;
  state.flags = fresh.flags;
  state.dialogue = fresh.dialogue;
  state.ui.hoverHotspot = null;
  state.ui.hoverCard = -1;
  return state;
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function addItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

function removeItem(state, id) {
  const index = state.inventory.indexOf(id);
  if (index !== -1) state.inventory.splice(index, 1);
  if (state.selected === id) state.selected = null;
}

export function selectInventoryItem(state, id) {
  if (!state.inventory.includes(id)) return;
  if (state.selected === id) {
    state.selected = null;
    say(state, 'SATCHEL', `You put the ${ITEMS[id].name} away.`);
    return;
  }
  state.selected = id;
  say(state, 'SATCHEL', `${ITEMS[id].name} in hand. Click where it belongs.`);
}

export function inspectHotspot(state, id) {
  const flags = state.flags;
  if (id === 'eye') {
    if (flags.freed) say(state, 'THE WHALE', 'The dawn is yours again, lamplighter. Keep it warm.');
    else if (flags.wound) say(state, 'THE WHALE', 'My heart turns, but the dark is still heavy. Bring me a little starlight.');
    else if (flags.oiled) say(state, 'THE WHALE', 'You have oiled my heart’s gears. Now turn them, lamplighter.');
    else say(state, 'THE WHALE', 'Wind my heart, and I shall show you my dream.');
    return;
  }

  if (id === 'socket') {
    if (flags.wound) say(state, 'LAMPLIGHTER', 'The heart ticks steadily now, warm beneath the brass.');
    else if (flags.oiled) say(state, 'LAMPLIGHTER', 'The socket glistens. The key would turn it now.');
    else say(state, 'LAMPLIGHTER', 'A brass wind-up socket, seized solid with salt.');
    return;
  }

  if (id === 'locker') {
    if (!flags.lockerOpen) {
      flags.lockerOpen = true;
      addItem(state, 'whale_oil');
      say(state, 'LAMPLIGHTER', 'A sealed can of whale oil — still sweet. It goes in the satchel.');
    } else if (state.inventory.includes('whale_oil')) {
      say(state, 'LAMPLIGHTER', 'The can waits in the satchel, heavy as a small heart.');
    } else {
      say(state, 'LAMPLIGHTER', 'Only salt and old rope remain in the locker.');
    }
    return;
  }

  if (id === 'vent') {
    if (flags.freed) say(state, 'THE WHALE', 'The vent is full of slow golden light. My dream is awake.');
    else if (flags.wound) say(state, 'THE WHALE', 'The vent waits, open and dark. Fill it with something that remembers the stars.');
    else say(state, 'LAMPLIGHTER', 'The dream-vent is cold and still. Something must wake the heart first.');
  }
}

export function useItemOnHotspot(state, itemId, hotspotId) {
  const item = ITEMS[itemId];
  if (!item) return;

  if (itemId === 'whale_oil' && hotspotId === 'socket') {
    if (state.flags.oiled) {
      say(state, 'LAMPLIGHTER', 'The gears are already slick. Save the oil.');
      return;
    }
    removeItem(state, 'whale_oil');
    state.flags.oiled = true;
    say(state, 'LAMPLIGHTER', 'Oil sinks into the salt-crusted gears. They turn freely now.');
    return;
  }

  if (itemId === 'brass_key' && hotspotId === 'socket') {
    if (!state.flags.oiled) {
      say(state, 'LAMPLIGHTER', 'The key bites, but the socket will not turn. It needs oil first.');
      return;
    }
    if (state.flags.wound) {
      say(state, 'LAMPLIGHTER', 'The heart already ticks. The key has done its work.');
      return;
    }
    state.flags.wound = true;
    state.selected = null;
    say(state, 'THE WHALE', 'My heart turns... but the dark is still heavy. Bring me a little starlight.');
    return;
  }

  if (itemId === 'moth_jar' && hotspotId === 'vent') {
    if (!state.flags.wound) {
      say(state, 'LAMPLIGHTER', 'The moths cling to the glass. The whale is not dreaming yet.');
      return;
    }
    if (state.flags.freed) {
      say(state, 'THE WHALE', 'The vent already brims with light. Let the moths rest.');
      return;
    }
    removeItem(state, 'moth_jar');
    addItem(state, 'star_pearl');
    state.flags.freed = true;
    say(state, 'THE WHALE', 'Starlight... yes. The tide remembers me. Keep this pearl of dawn, lamplighter.');
    return;
  }

  if (itemId === 'moth_jar' && hotspotId === 'eye') {
    say(state, 'THE WHALE', 'The eye is too vast for a jar of moths. My dream-vent lies along my back.');
    return;
  }

  if (itemId === 'star_pearl') {
    say(state, 'LAMPLIGHTER', 'The starpearl is warm. It is yours to keep.');
    return;
  }

  if (hotspotId === 'eye') {
    say(state, 'THE WHALE', `That is not what a heart needs, lamplighter.`);
    return;
  }

  say(state, 'LAMPLIGHTER', `${item.name} does not belong there.`);
}

export function objectiveMarks(state) {
  return [state.flags.oiled, state.flags.wound, state.flags.freed];
}

export function orderedInventory(state) {
  return state.inventory.slice().sort((a, b) => ITEM_ORDER.indexOf(a) - ITEM_ORDER.indexOf(b));
}
