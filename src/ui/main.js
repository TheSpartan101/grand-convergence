import { painted } from './chimera.js';
import { entrance } from './entrance.js';
import { comeAlive } from './world/squares.js';
import { cardHTML, toast, scene } from './core.js';
import { G } from './core.js';
import { fill } from './pictures.js';
import './screens.js';
import './halls.js';
import './nest.js';
import './kinbook.js'; import './you.js'; import './beside.js';
import './day.js';
import './hints.js';
import { setRules } from './world/journal.js';
import { motion } from './screens.js';
import { setBack, rulesOf } from './encounters.js';
import * as snd from './audio.js'; import { sound, horn } from './horn.js';
import { awake } from '../sound/score.js'; import { HOLDS } from '../data/world.js'; import { hour, light } from '../world/hours.js'; import { weather } from '../world/weather.js'; import { regionAt } from '../world/index.js';
const raining = () => { const w = G.at === 'world' && G.S?.world; if (!w || w.map !== 'over') return 0; const q = weather(G.S, regionAt(w.x, w.y)); return q.kind === 'rain' ? q.fall : 0; };
G.horn = horn; sound(); snd.listen(() => ({ known: awake(G.S, HOLDS), night: G.at === 'world' && light(hour(G.S)).night > 0.6, rain: raining() })); motion(); setBack(() => G.go('world')); setRules(rulesOf);
fill(); addEventListener('gc-part', fill); addEventListener('gc-slow', () => toast('Some of the pictures have not arrived yet. You can play on while the game keeps asking for them.'), { once: true });
G.go('title');
G.cardHTML = cardHTML; G.painted = painted; G.entrance = entrance; G.toast = toast; G.scene = scene; G.comeAlive = comeAlive; G.snd = snd; window.__GC = G; // read by the end-to-end tests

