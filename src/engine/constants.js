// Shared vocabulary. Directions are always indexed N,E,S,W = 0..3.
export const DIRS = ['North', 'East', 'South', 'West'];
export const opposite = d => (d + 2) & 3;

/** NEIGHBOUR[cell][dir] -> neighbouring cell on the 3x3 board, or -1. */
export const NEIGHBOUR = Array.from({ length: 9 }, (_, i) => {
  const r = (i / 3) | 0, c = i % 3;
  return [r > 0 ? i - 3 : -1, c < 2 ? i + 1 : -1, r < 2 ? i + 3 : -1, c > 0 ? i - 1 : -1];
});

export const ELEMENTS = {
  ember: { name: 'Ember', opposes: 'tide' },
  tide: { name: 'Tide', opposes: 'ember' },
  stone: { name: 'Stone', opposes: 'gale' },
  gale: { name: 'Gale', opposes: 'stone' },
  lumen: { name: 'Lumen', opposes: 'umbra' },
  umbra: { name: 'Umbra', opposes: 'lumen' },
};

export const FACTIONS = {
  lantern: { name: 'Lantern Court', creed: 'Keep one light burning and nothing is lost.' },
  choir: { name: 'Drowned Choir', creed: 'The water remembers every note.' },
  root: { name: 'Rootbound', creed: 'What is buried is only waiting.' },
  kiln: { name: 'Kilnborn', creed: 'Nothing true was ever made cold.' },
  storm: { name: 'Stormwheel', creed: 'Turn, or be turned.' },
  lost: { name: 'Unremembered', creed: 'You knew us once.' },
  none: { name: 'Of No Hold', creed: '' },
};

/** Weight is the deck-building cost. A hand of five may weigh at most WEIGHT_LIMIT. */
export const RARITIES = {
  common: { name: 'Common', weight: 1 },
  uncommon: { name: 'Uncommon', weight: 2 },
  rare: { name: 'Rare', weight: 3 },
  legendary: { name: 'Legendary', weight: 4 },
};
export const HAND_SIZE = 5;
export const WEIGHT_LIMIT = 11;

export const ABILITIES = {
  bulwark: { name: 'Bulwark', text: 'The first time this card would be captured, it holds instead. Then the shield is spent. The Law of Ten goes straight through.' },
  riposte: { name: 'Riposte', text: 'If a rival card placed beside it fails to capture it and shows a weaker number, that card is captured instead.' },
  silence: { name: 'Silence', text: 'When placed, rival cards beside it lose their abilities, shields included, for the rest of the match.' },
  rally: { name: 'Rally', text: 'When placed, each of your cards beside it gains +1 on every side.' },
  attune: { name: 'Attune', text: 'When placed, its cell takes on its element, so it always stands on friendly ground.' },
  gyre: { name: 'Gyre', text: 'When placed, rival cards beside it turn a quarter clockwise before the numbers are compared.' },
  surge: { name: 'Surge', text: 'Attacks with +1 on every side on the turn it is placed. The strength then fades.' },
  martyr: { name: 'Martyr', text: 'When captured, each card beside it that still belongs to its old owner gains +1 on every side.' },
  ripen: { name: 'Ripen', text: 'Gains +1 on every side at the start of its owner’s next two turns.' },
  reach: { name: 'Reach', text: 'When placed, it also strikes a rival card two cells away in a straight line, if the cell between them is empty.' },
  tithe: { name: 'Tithe', text: 'For each card it captures as it arrives, this card gains +1 on every side.' },
  dread: { name: 'Dread', text: 'Rival cards beside it have -1 on every side for as long as it stands there.' },
};

/** Optional rules. Each can be switched on independently; Classic uses none of them. */
export const RULES = {
  fuse: { name: 'Fusion', text: 'Place a card beside one of your own so that the touching numbers make exactly 10, and the two fuse. Both gain +1 on every side, but whoever captures one half takes both.' },
  converge: { name: 'Law of Ten', text: 'If two touching numbers make exactly 10, the placed card captures, whichever is higher. A 1 topples a 9.' },
  chain: { name: 'Chain', text: 'A card captured by the Law of Ten strikes its own neighbours for its new owner, and so does every card taken in that chain.' },
  resonance: { name: 'Resonance', text: 'Some cells carry an element. A matching card there has +1 on every side; its opposite has -1.' },
  abilities: { name: 'Abilities', text: 'Card abilities are in force.' },
  kinship: { name: 'Kinship', text: 'A card beside one of your other cards of the same faction has +1 on every side.' },
  concord: { name: 'Concords', text: 'Certain pairs share a history. Bring them together under one owner and both gain +1. Nobody will tell you which. A child of such a pair knows both its parents in the same way.' },
  eclipse: { name: 'Eclipse', text: 'Lower numbers beat higher ones. The Law of Ten still holds.' },
  storm: { name: 'Stormwheel', text: 'After the third and sixth cards are played, every card on the board turns a quarter clockwise.' },
  dusk: { name: 'Long Dusk', text: 'The last four cards played have +1 on every side.' },
  vow: { name: 'The Vow', text: 'Before the first card, each player names a cell aloud. Hold the cell you named at the end and it counts as one more card. Whoever plays first names theirs last.' },
  drift: { name: 'Drifting ground', text: 'After every second card, the elements around the edge of the board move one cell clockwise.' },
  veiled: { name: 'Veiled hands', text: 'You cannot see your rival’s hand, and they cannot see yours.' },
};

/** Every rule and kind of ground a match can have, and those one match does have. 'base' is the two that never change. */
export const rulesIn = (rules, board) => ['base', ...Object.keys(RULES).filter(k => rules?.[k]), ...Object.keys(TERRAIN).filter(t => board?.cells?.includes(t)), ...(board?.walls?.length ? ['bramble'] : [])];

/** Special ground. A board is { cells: [9 tokens or null], walls: [[a,b], ...] }. */
export const TERRAIN = {
  ice: { name: 'Ice', text: 'A card placed on ice captures nothing on arrival.' },
  caldera: { name: 'Caldera', text: 'A card standing here loses 1 from every side each time a turn ends.' },
  void: { name: 'Void', text: 'Nothing can be placed here.' },
};
export const RULE_KEYS = ['base', ...Object.keys(RULES), ...Object.keys(TERRAIN), 'bramble'];
