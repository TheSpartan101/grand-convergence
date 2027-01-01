// Keepsakes: one small thing a player may carry into a match on the road. It bends one rule for its owner only,
// and its weight counts towards the hand limit, so it always costs a stronger card. Effects live in engine/rules.js.
export const KEEPSAKES = {
  wick: { name: 'Trimmed Wick', hold: 'lanternquay', weight: 1, text: 'The first card you place has +1 on every side.', lore: 'Corvane trims one for every keeper who has stood a night on the harbour wall.' },
  buckle: { name: 'Thorn Buckle', hold: 'rootholm', weight: 2, text: 'The first time your first card would be captured, it holds instead. The Law of Ten goes straight through.', lore: 'It opens for whoever is polite to it.' },
  candle: { name: 'Dusk Candle', hold: 'ossuary', weight: 2, text: 'The last card you place has +1 on every side.', lore: 'Half burnt. It has been half burnt for a very long time.' },
  glass: { name: 'Tide Glass', hold: 'hollowmere', weight: 1, text: 'Your cards count opposed ground as their own: +1 instead of -1.', lore: 'Held to the eye, everything looks like home.' },
  lens: { name: 'Smoked Lens', hold: 'gloamgate', weight: 2, text: 'When a common card you place meets an equal number, it captures.', lore: 'For looking straight at an eclipse, and at people.' },
  nails: { name: 'Hobnails', hold: 'cairn', weight: 1, text: 'Your cards capture even when placed on ice, and they cannot be silenced.', lore: 'Sixteen of them, and room for eighteen.' },
  glove: { name: 'Kiln Glove', hold: 'cindermarch', weight: 1, text: 'The caldera does not burn your cards, and Dread does not weaken them.', lore: 'Left hand only. The other one is still in the furnace.' },
  vane: { name: 'Weathervane', hold: 'skarnspire', weight: 1, text: 'Nothing turns your cards: not the Stormwheel, and not Gyre.', lore: 'It points where you were already going.' },
  seed: { name: 'Grove Seed', hold: 'rootholm', trial: true, weight: 0, text: 'When you place your second card, your first gets up and walks one cell clockwise round the edge, if the way is open. It arrives with +1 on every side, and strikes what it stands beside.', lore: 'It weighs nothing, because it carries itself. Put it down and it will be somewhere else when you look back.' },
  rivet: { name: 'Hot Rivet', hold: 'cindermarch', trial: true, weight: 0, text: 'When you place your third card, it is joined to one of your own cards beside it. Both gain 1 on every side, and from then on they fall together.', lore: 'Still warm. It was meant for the last join of the job, whatever the job was.' },
  ring: { name: 'Eighth Ring', hold: 'hollowmere', trial: true, weight: 0, text: 'When you place your second card, the edge of the board turns one cell clockwise, cards and gaps alike. A gap in the table or a fused pair on the edge holds it still.', lore: 'Cold, heavy, and wide enough to wear as a belt. It was the spare. There is a ninth, and that one is still being looked for.' },
  pilot: { name: 'Pilot Flame', hold: 'lanternquay', trial: true, weight: 1, text: 'When you place your third card, your first strikes again, if it is still yours, as though you had just put it down.', lore: 'The small flame that lights the large one. It has never once gone out, and it would like that noted.' },
};
/** People who carry one. Their hands leave room for it, like yours must; a test checks that. */
export const CARRIED = { burr: 'buckle', nahla: 'candle', loris: 'glass', osric: 'lens', ansel4: 'lens', pip: 'nails', sorrel: 'nails', foreman: 'glove', adaeze: 'glove', wren5: 'wick' };
