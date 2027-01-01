// The middle of the map. Blank until eight Holds have turned; then a tournament court, then a door, then perhaps a city.
const back = { ending: 'write' };
export default {
  settlement: 'The Centre Court', road: 'The Unwritten', start: [22, 20],
  places: [['The Centre Court', 13, 7, 19, 13]],
  pal: { ground: '#efe4cb', ground2: '#e4d6b8', road: '#d9c7a2', road2: '#b9a67f', water: '#cfd8d2', water2: '#aebbb6', rock: '#c9bda4', plaza: '#e0cfab', tree: '#e6d8bb', tree2: '#cdbd9b', kind: 'paper', roof: ['#e08a2e', '#2c6f86', '#b8392c'], wall: '#fbf3e0' },
  spec: { clear: [[2, 4, 12, 3]], later: [...Array.from({ length: 12 }, (_, i) => ({ k: 'root', hold: 'rootholm', i: 36 + i, x: 1 + i, y: 5, when: { chose: ['rootholm', 'grow'] } })),
      { k: 'root', hold: 'rootholm', i: 48, x: 13, y: 5, text: 'An old root comes up out of the paper here, sawn through a long time ago. Someone has stood a jar of water next to it, in case.', says: [{ when: { chose: ['rootholm', 'grow'] }, text: 'A root has come up between the stones, all the way from Rootholm, green to the tip. It has stopped here, just short of the middle, the way you would stop at a door.' }] }],
    seed: 83, trees: 0.2, rim: { n: 'tree', e: 'tree', s: 'tree', w: 'tree' }, exits: 'nesw',
    ops: [['road', 22, 1, 22, 30], ['road', 1, 16, 42, 16], ['plaza', 14, 9, 17, 11]],
    objs: [
      { k: 'table', x: 22, y: 14 }, { k: 'door', x: 22, y: 8, when: { champ: 3 } }, ...[[14, 9], [30, 9], [14, 19], [30, 19]].map(([x, y]) => ({ k: 'prop', type: 'lamp', x, y })),
      { k: 'npc', id: 'ansel4', x: 19, y: 13 }, { k: 'npc', id: 'magpie4', x: 25, y: 13, when: { beat: 'ansel4' } }, { k: 'npc', id: 'wren5', x: 24, y: 11 }, { k: 'npc', id: 'redactor', x: 20, y: 9, when: { gate: true } }, { k: 'npc', id: 'dealer', x: 24, y: 9, when: { gate: true, beat: 'redactor' } },
      { k: 'folk', id: 'usher', x: 21, y: 18 }, { k: 'folk', id: 'crowd1', x: 16, y: 16 }, { k: 'folk', id: 'crowd2', x: 28, y: 17 },
      { k: 'sign', x: 24, y: 19, text: 'GRAND CHAMPIONSHIP TODAY. For holders of eight crests. (Someone has written “9?” in pencil.)' },
      { k: 'house', x: 6, y: 9, w: 4, h: 3, name: 'The Orange Row theatre', act: 'text', text: 'Tonight: a comedy, in two acts. The second act has been a long time coming.', when: back }, { k: 'house', x: 33, y: 10, w: 4, h: 2, name: 'Orange Row, number four', act: 'text', text: 'Supper is on the table and still warm. Someone passes you the salt.', when: back }, { k: 'house', x: 7, y: 21, w: 3, h: 2, name: 'Orange Row, number nine', act: 'text', text: 'A cradle, a half-knitted sock, a hand of cards face down. Whoever lived here has gone out to look at the sky.', when: back }, { k: 'house', x: 33, y: 21, w: 4, h: 2, name: 'The Marmalade House', act: 'inn', when: back },
      { k: 'folk', id: 'ninth1', x: 34, y: 14, when: back }, { k: 'folk', id: 'ninth2', x: 9, y: 14, when: back }] },
};
