import { G } from './core.js';
import './screens.js';
import './halls.js';
import { motion } from './screens.js';
import { setBack } from './encounters.js';
import * as snd from './audio.js';
snd.setVolume(G.S.settings.sfx, G.S.settings.music); motion(); setBack(() => G.go('home'));
G.go('title');
window.__GC = G; // read by the end-to-end tests

