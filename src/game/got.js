// What a bred card took from each of its parents, and what came out different. Read from the same pairing that made it.
import { cross, parents, hatch } from '../engine/breed.js';

const sum = v => v.reduce((a, b) => a + b, 0);
/** { sides: [{ n, from: [ids], was: [their numbers], less }], element, ability: { name, from } | null, asleep, against: [[id, difference]] }, or null for a card that was not bred. */
export function got(id) {
  const x = cross(id); if (!x) return null; const [a, b] = parents(id), A = hatch(a), B = hatch(b), c = x.card, side = id[1] === '1', far = side ? { 1: b, 3: a } : { 0: a, 2: b };
  const sides = c.values.map((n, k) => { const from = far[k] ? [far[k]] : [a, b], was = from.map(p => hatch(p).values[k]); return { n, from, was, less: Math.floor(sum(was) / was.length) - n }; });
  return { sides, element: x.lead.id, ability: c.ability ? { name: c.ability, from: x.lead.ability === c.ability ? x.lead.id : x.lead.id === a ? b : a } : null, asleep: c.ability ? [] : [A, B].filter(p => p.ability).map(p => p.id), against: [[a, sum(c.values) - sum(A.values)], [b, sum(c.values) - sum(B.values)]] };
}
