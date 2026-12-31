import { handle } from './brain.js';
self.onmessage = e => { try { self.postMessage(handle(e.data)); } catch (err) { self.postMessage({ id: e.data.id, err: String(err) }); } };
