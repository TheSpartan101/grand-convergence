// Skarnspire: islands of rock above the cloud, joined by bridges. Exits south and west.
export default {
  settlement: 'Skarnspire', village: 'Tull’s Landing', road: 'The High Bridges', start: [18, 18],
  places: [['Skarnspire', 6, 7, 18, 14], ['Tull’s Landing', 28, 21, 13, 8], ['The wind-stones', 29, 3, 12, 9]],
  pal: { ground: '#8fa86a', ground2: '#7f9a5e', road: '#cbbfa6', road2: '#8d8478', water: '#c3d6ee', water2: '#9db8dc', rock: '#7f86a0', plaza: '#c4c4cc', tree: '#c9a24a', tree2: '#a8813a', roof: ['#34417f', '#c9a24a', '#4a7a8a'], wall: '#dfe3ea', kind: 'tower' },
  spec: { seed: 71, trees: 0.22, rim: { n: 'water', e: 'water', s: 'water', w: 'water' }, exits: 'sw',
    ops: [['sea', 1, 1, 42, 6], ['sea', 25, 2, 4, 28], ['sea', 29, 12, 13, 9], ['sea', 1, 21, 20, 9], ['ground', 6, 7, 18, 13], ['ground', 29, 4, 12, 8], ['ground', 28, 21, 13, 8], ['plaza', 8, 11, 15, 8], ['road', 1, 16, 9, 16], ['road', 22, 16, 22, 30], ['road', 22, 17, 34, 17, 34, 23], ['road', 24, 8, 30, 8], ['plaza', 30, 23, 9, 4], ['ground', 5, 23, 9, 5], ['road', 10, 19, 10, 23], ['road', 34, 11, 34, 17]],
    objs: [
      { k: 'bench', h: 'skarnspire', x: 16, y: 16 }, { k: 'bloom', id: 'skarnspire0', el: 'gale', x: 37, y: 8 }, { k: 'bloom', id: 'skarnspire1', el: 'stone', x: 5, y: 9 }, { k: 'bloom', id: 'skarnspire2', el: 'tide', x: 33, y: 27 }, { k: 'bloom', id: 'skarnspire3', el: 'gale', x: 22, y: 8 }, { k: 'bloom', id: 'skarnspire4', el: 'lumen', x: 10, y: 25 },
      { k: 'land', type: 'wheel', x: 13, y: 9, w: 3, h: 3 },
      { k: 'house', x: 8, y: 10, w: 4, h: 2, name: 'The Safe Harbour', act: 'inn' }, { k: 'house', x: 18, y: 10, w: 4, h: 2, name: 'Courier office', act: 'text', text: 'Pigeonholes for nine Holds. The ninth is full of letters marked “not known at this address”.' }, { k: 'house', x: 30, y: 21, w: 3, h: 2, name: 'Tull and Daughters', act: 'text', text: 'One open file on the desk: LOSS OF CITY. QUERY.' }, { k: 'house', x: 36, y: 21, w: 3, h: 2, name: 'Balloon shed', act: 'text', text: 'Silk, rope, sandwiches. The sandwiches are tied down.' },
      { k: 'npc', id: 'isaura', x: 15, y: 14 }, { k: 'npc', id: 'rook', x: 20, y: 14 }, { k: 'npc', id: 'zephyrine', x: 29, y: 7, dir: 2, sight: 2 }, { k: 'npc', id: 'ambrose', x: 33, y: 24 }, { k: 'npc', id: 'wren4', x: 21, y: 22, dir: 1, sight: 2 },
      { k: 'folk', id: 'tuva', x: 36, y: 25 }, { k: 'folk', id: 'corin', x: 23, y: 15 }, { k: 'folk', id: 'sk_trader', x: 38, y: 24 },
      { k: 'sign', x: 9, y: 15, text: 'SKARNSPIRE. Hold on. West, Cairn Vigil, by the long bridge. South, Cindermarch, by the warm one.' }, { k: 'sign', x: 32, y: 25, text: 'TULL’S LANDING. Landings are not insured.' },
      { k: 'site', h: 'skarnspire', x: 12, y: 26 },
      { k: 'node', set: 'sk', i: 0, x: 35, y: 5 }, { k: 'node', set: 'sk', i: 1, x: 35, y: 10 }, { k: 'node', set: 'sk', i: 2, x: 39, y: 7 }, { k: 'node', set: 'sk', i: 3, x: 31, y: 7 },
      { k: 'cave', to: 'kiteloft', x: 7, y: 13, when: { flag: 'seq:sk' } }, { k: 'chest', id: 'sk_isle', x: 6, y: 25, give: { card: 'roc', shards: 40 } }, { k: 'chest', id: 'sk_edge', x: 39, y: 10, give: { shards: 70 } },
      { k: 'lore', id: 'sk_cock', x: 22, y: 12, name: 'A field of weathercocks', text: 'Thirty weathercocks on thirty poles. The wind is from the east. Every one of them points south-west, toward the middle of the map, and hums with the effort.' },
      { k: 'wild', h: 'skarnspire', card: 'roc', x: 31, y: 10, spots: [[31, 10], [8, 26], [39, 27]] }] },
  puzzle: { id: 'sk', name: 'The wind-stones', kind: 'stone', order: [2, 1, 3, 0], names: ['north', 'south', 'east', 'west'], colors: ['#9ab8d8', '#c9a878', '#e0c070', '#a090c0'], done: 'Four winds arrive one after another and shake hands. Behind the wheelhouse the falls part like a curtain, and there is a stair.', give: { card: 'voltsteed', shards: 40 }, clue: 'East, south, west, north.' },
  caves: { kiteloft: { name: 'The kite loft', region: 'skarnspire', dark: false, pal: { ground: '#7a7f9a', ground2: '#70758f', rock: '#363c58', water: '#c3d6ee', water2: '#9db8dc', plaza: '#a0a4b8' }, spec: { w: 24, h: 18, seed: 37, base: 'rock',
    ops: [['room', 9, 13, 6, 4], ['hall', 11, 13, 11, 8], ['room', 5, 3, 14, 5], ['sea', 8, 2, 8, 2], ['crawl', 5, 6, 2, 6, 2, 11], ['room', 2, 10, 4, 4]],
    objs: [{ k: 'cave', to: 'out', x: 11, y: 16 }, { k: 'npc', id: 'quill', x: 12, y: 5 }, { k: 'chest', id: 'kl_1', x: 17, y: 4, give: { card: 'drummer', shards: 60 } }, { k: 'chest', id: 'kl_2', x: 3, y: 12, give: { shards: 80 } }, { k: 'prop', type: 'crate', x: 6, y: 4 }, { k: 'sign', x: 8, y: 6, text: 'Three hundred years of notes, pinned in order. They all say the same word. “Soon.” The handwriting has got a little happier.' }] } } },
};
