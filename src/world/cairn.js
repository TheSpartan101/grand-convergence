// Cairn Vigil: snow, nine cairns and a cliffside archive. Exits west and east; the south road stops at the paper.
export default {
  settlement: 'Cairn Vigil', village: 'Lower Bench', road: 'The Counted Path', start: [17, 18],
  places: [['Cairn Vigil', 6, 7, 17, 13], ['Lower Bench', 28, 20, 13, 9], ['The frozen tarn', 28, 3, 13, 10]],
  pal: { ground: '#e3ebef', ground2: '#d3dfe6', road: '#c3b9ac', road2: '#94948f', water: '#8fc4dc', water2: '#6fa3c0', rock: '#7486a0', plaza: '#cfd3d4', tree: '#3f6f73', tree2: '#2f5560', roof: ['#a0483a', '#4a6a8a', '#8a6a3a'], wall: '#e9dcc3', kind: 'snow' },
  spec: { seed: 53, trees: 0.4, rim: { n: 'rock', e: 'tree', s: 'tree', w: 'rock' }, exits: 'wes',
    ops: [['rock', 5, 3, 16, 4], ['rock', 24, 2, 3, 5], ['ice', 30, 5, 9, 6], ['road', 1, 16, 42, 16], ['road', 22, 16, 22, 30], ['plaza', 7, 12, 14, 7], ['lane', 34, 17, 34, 22], ['plaza', 30, 22, 10, 5], ['trail', 33, 15, 33, 11], ['trail', 12, 18, 12, 26, 6, 26], ['trail', 23, 15, 23, 8, 29, 8]],
    objs: [
      { k: 'land', type: 'monastery', x: 9, y: 9, w: 5, h: 3 },
      { k: 'house', x: 16, y: 11, w: 4, h: 2, name: 'The Guest Fire', act: 'inn' }, { k: 'house', x: 7, y: 15, w: 3, h: 2, name: 'The old office', act: 'text', text: 'A desk facing an empty shelf. Two chairs. Someone expected company.' }, { k: 'house', x: 31, y: 20, w: 3, h: 2, name: 'Berit’s kitchen', act: 'text', text: 'Nine places laid. Eight chairs.' }, { k: 'house', x: 35, y: 20, w: 3, h: 2, name: 'Sledge barn', act: 'text', text: 'Dogs. All of them pleased to see you, in order.' },
      { k: 'npc', id: 'sorrel', x: 13, y: 14 }, { k: 'npc', id: 'tacet', x: 17, y: 14 }, { k: 'npc', id: 'ilse', x: 30, y: 15, dir: 2, sight: 2 }, { k: 'npc', id: 'pip', x: 10, y: 20 }, { k: 'npc', id: 'ansel3', x: 21, y: 22, dir: 1, sight: 2 },
      { k: 'folk', id: 'berit', x: 32, y: 24 }, { k: 'folk', id: 'olaf', x: 19, y: 17 }, { k: 'folk', id: 'cv_trader', x: 37, y: 24 },
      { k: 'sign', x: 21, y: 14, text: 'CAIRN VIGIL. Nine peaks. (“Nine” has been corrected to “eight”, and corrected back, several times.) West, Hollowmere. East, Skarnspire.' }, { k: 'sign', x: 29, y: 9, text: 'ICE. Once you go you will not stop until something stops you.' },
      { k: 'node', set: 'cv', i: 0, x: 7, y: 18 }, { k: 'node', set: 'cv', i: 1, x: 11, y: 17 }, { k: 'node', set: 'cv', i: 2, x: 14, y: 17 }, { k: 'node', set: 'cv', i: 3, x: 16, y: 16 },
      { k: 'prop', type: 'cairn', x: 32, y: 6 }, { k: 'prop', type: 'cairn', x: 36, y: 9 }, { k: 'prop', type: 'cairn', x: 34, y: 7 }, { k: 'prop', type: 'cairn', x: 37, y: 5 },
      { k: 'cave', to: 'stacks', x: 15, y: 10, when: { flag: 'seq:cv' } }, { k: 'chest', id: 'cv_tarn', x: 38, y: 10, give: { card: 'cartographer', shards: 40 } }, { k: 'chest', id: 'cv_wood', x: 5, y: 26, give: { shards: 60 } },
      { k: 'wild', h: 'cairn', card: 'calmowl', x: 26, y: 12, spots: [[26, 12], [27, 27], [16, 23]] }] },
  puzzle: { id: 'cv', name: 'The office stones', kind: 'stone', order: [2, 3, 0, 1], names: ['book', 'candle', 'bell', 'bread'], colors: ['#7a8ab0', '#e0b860', '#b0a080', '#c98a5a'], done: 'Bell, bread, book and candle. In the cliff above the monastery, a door that has been a wall since the autumn becomes a door again. The stacks are open.', give: { card: 'cartographer', shards: 40 }, clue: 'Bell, bread, book, candle.' },
  caves: { stacks: { name: 'The frozen stacks', region: 'cairn', dark: false, pal: { ground: '#8fa3b8', ground2: '#8498ae', rock: '#3a4a62', water: '#8fc4dc', water2: '#6fa3c0', plaza: '#b8c4cc' }, spec: { w: 26, h: 20, seed: 19, base: 'rock',
    ops: [['room', 10, 16, 6, 3], ['ice', 6, 6, 14, 10], ['room', 11, 3, 4, 3], ['room', 3, 8, 3, 3], ['room', 20, 11, 4, 3]],
    objs: [{ k: 'cave', to: 'out', x: 12, y: 18 }, { k: 'site', h: 'cairn', x: 12, y: 3 },
      ...[[12, 8], [17, 7], [7, 9], [16, 13], [9, 14], [19, 10], [6, 13], [10, 6], [14, 11], [18, 15]].map(([x, y]) => ({ k: 'prop', type: 'shelf', x, y })),
      { k: 'lore', id: 'cv_cut', x: 3, y: 9, name: 'A cut page', text: 'A book of births, open, with one page gone. The cut is so clean the neighbours never noticed. On the stub, half a word is left, in a small tidy hand. It ends in g, with a careful little loop.' }, { k: 'chest', id: 'st_1', x: 23, y: 12, give: { card: 'stormwheel' } }, { k: 'sign', x: 14, y: 17, text: 'READERS ARE REMINDED that the floor is ice, that shelves will stop you, and that running is how we lost Brother Anselm (found again, Tuesday).' }] } } },
};
