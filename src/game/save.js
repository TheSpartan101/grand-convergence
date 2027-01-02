// Save data: one versioned JSON document. Works without storage (private windows) by falling back to memory.
import { mendWho } from './who.js';
import { mendGrow } from './rank.js';
import { START_CARDS, START_HAND, HOLDS } from '../data/world.js';
import { MOTE_OF } from '../data/growth.js';
import { hatch, isBred } from '../engine/breed.js';
import { RULE_KEYS, rulesIn } from '../engine/constants.js';
import { remember, mend } from './life.js';
import { mendHomes } from './home.js';
import { mendChoices } from './choices.js';
import { mendLog } from './chronicle.js';
import { mendStair } from './stair.js';
import { mendSteps } from './steps.js';
import { mendBook } from './kin.js';
import { mendDay, blank } from './day.js';
export const KEY = 'grand-convergence';
export const VERSION = 5;
export const fresh = () => ({
  v: VERSION, owned: [...START_CARDS], known: [...START_CARDS], hands: [{ name: 'First hand', cards: [...START_HAND] }], active: 0, shards: 60,
  turned: [], visited: [], sites: {}, feats: [], gauntlets: [], beat: {}, lostTo: {}, met: [], opener: {}, seen: {}, scenes: [], gate: false, ending: null,
  stats: {}, grow: {}, paths: {}, finish: {}, concords: [], ach: [], history: [], puzzles: [], survival: 0, stair: null, cups: 0, tally: { played: 0, won: 0, captures: 0, tens: 0, chains: 0, best: 0, streak: 0 },
  world: { map: 'over', x: 15, y: 91, dir: 2, exit: null, flags: {}, clues: [], quests: {}, seq: {}, seen: [], spoke: {} }, letters: {},
  level: 1, habits: [], motes: {}, keeps: [], gifts: {}, eggs: [], names: {}, deeds: {}, homes: [], chose: {}, log: [], learnt: [], steps: [], taught: {}, book: {}, seals: 0, daily: blank(),
  name: '', look: 'you', call: 'they', from: '', live: null, settings: { sfx: 0.7, music: 0.35, air: 0.5, mute: 0, tune: null, manner: 'written', speed: 1, motion: true, hints: true, skill: 0, flat: false, clear: false },
});
/** Bring any stored document up to the current shape; unknown cards are dropped, missing fields filled in. */
export function migrate(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.owned)) throw new Error('This is not a Grand Convergence save.');
  if (d.v > VERSION) throw new Error('This save comes from a newer version of the game.');
  const f = fresh(), s = { ...f, ...d, v: VERSION, settings: { ...f.settings, ...d.settings }, tally: { ...f.tally, ...d.tally }, world: { ...f.world, ...d.world } }; // version 1 had no walkable world: its Holds, wins and cards carry over
  s.owned = [...new Set(s.owned.filter(c => hatch(c)))]; s.known = [...new Set([...s.known, ...s.owned].filter(c => hatch(c)))];
  s.eggs = (Array.isArray(s.eggs) ? s.eggs : []).filter(e => isBred(e?.id) && hatch(e.id)).slice(0, 3).map(e => ({ id: e.id, need: Math.max(1, e.need | 0), had: Math.max(0, e.had | 0) }));
  if (s.owned.length < 5) s.owned = [...new Set([...s.owned, ...START_CARDS])];
  if (!d.motes) { s.motes = {}; for (const [h, H] of Object.entries(HOLDS)) for (const p of H.people) if (s.beat[p]) s.motes[MOTE_OF[h]] = (s.motes[MOTE_OF[h]] || 0) + 1; } // versions 1 and 2 had no motes: past first wins are paid out
  s.hands = (Array.isArray(s.hands) ? s.hands : []).map(h => ({ name: String(h.name || 'Hand').slice(0, 24), cards: (h.cards || []).filter(c => s.owned.includes(c)).slice(0, 5), ...(s.keeps.includes(h.keep) ? { keep: h.keep } : {}) }));
  if (!s.hands.length) s.hands = f.hands;
  mendWho(s); mendSteps(s, d); mendChoices(s); mendLog(s); mendStair(s); mendHomes(s); mend(s); mendGrow(s); mendBook(s); mendDay(s); if (!d.deeds) remember(s); // versions 1 to 4 had no histories: they are read back from the matches still kept
  s.learnt = [...new Set([...(Array.isArray(d.learnt) ? d.learnt : []), ...(Array.isArray(s.history) ? s.history : []).flatMap(h => (h?.cfg?.rules ? rulesIn(h.cfg.rules, h.cfg.board) : []))])].filter(k => RULE_KEYS.includes(k)); // older saves: the rules of the matches still kept
  s.active = Math.min(Math.max(0, s.active | 0), s.hands.length - 1);
  return s;
}
const b64 = s => btoa(unescape(encodeURIComponent(s))), un64 = s => decodeURIComponent(escape(atob(s.trim())));
const LAST = KEY + '.last', ASIDE = KEY + '.bad', coded = raw => { try { return 'GC1.' + b64(raw); } catch { return raw; } };
/** The save in this browser. One that will not open is never written over: it stays where it is, and nothing is kept, until the player has chosen what to do. */
export function makeStore(storage) {
  let ok = true, mine = null; // `mine` is the save as this tab last read or wrote it
  const read = k => { try { return storage.getItem(k); } catch { ok = false; return null; } }, put = (k, v) => { try { storage.setItem(k, v); return true; } catch { return false; } }, open = t => { try { return t ? migrate(JSON.parse(t)) : null; } catch { return null; } };
  const st = {
    /** Set when the save would not open: { raw, code, newer, spare }. `spare` is the save as it was the last time it did open. */
    trouble: null,
    /** True once another tab has kept something this one has not seen. This one then keeps nothing until it loads again, so it cannot write over what was done there. */
    elsewhere: false,
    behind() { const now = read(KEY); if (now !== null && now !== mine) st.elsewhere = true; return st.elsewhere; },
    /** What is kept now, whoever kept it, without taking it up. */
    peek() { return open(read(KEY)); },
    get persistent() { return ok; },
    load() {
      const t = read(KEY); mine = t; st.trouble = null; st.elsewhere = false; if (!t) return null; const s = open(t); if (s) { put(LAST, t); return s; }
      let newer = false; try { newer = JSON.parse(t).v > VERSION; } catch { /* not even a document */ }
      st.trouble = { raw: t, code: coded(t), newer, spare: open(read(LAST)) }; return null;
    },
    write(s) { if (st.trouble || st.behind()) return true; const t = JSON.stringify(s); ok = put(KEY, t); if (ok) mine = t; return ok; },
    /** Put the save that would not open to one side and start keeping again. False, and nothing changes, if there is no room for both. */
    setAside(sure = false) { if (st.trouble && !put(ASIDE, st.trouble.raw) && !sure) return false; st.trouble = null; return true; },
    /** The save set aside, if there is one: { code, save }, where save is null if it still will not open. */
    aside() { const t = read(ASIDE); return t ? { code: coded(t), save: open(t) } : null; },
    /** Change places with the save set aside. */
    swap() { if (st.behind()) return null; const t = read(ASIDE), s = open(t), now = read(KEY); if (!s || (now && !put(ASIDE, now))) return null; return s; },
    clear() { for (const k of [KEY, LAST, ASIDE]) try { storage.removeItem(k); } catch { /* nothing stored */ } mine = null; st.elsewhere = false; },
  };
  return st;
}
export const exportCode = s => 'GC1.' + b64(JSON.stringify({ ...s, live: null }));
export function importCode(t) { t = t.trim(); if (!t.startsWith('GC1.')) throw new Error('A save code starts with GC1.'); let d; try { d = JSON.parse(un64(t.slice(4))); } catch { throw new Error('That code is damaged or incomplete.'); } return migrate(d); }
