// What can be heard, and what the horn button does to it. The sliders are never touched, so everything comes back as loud as it was.

/** How loud effects, music and the world really are. `mute` is where the horn stands: 0 everything, 1 no music, 2 nothing at all. */
export const loud = s => [s.mute === 2 ? 0 : s.sfx, s.mute ? 0 : s.music, s.mute === 2 ? 0 : s.air];
/** Where the horn goes when it is pressed, passing over any stop that would sound no different from this one. */
export function turn(s) { const now = String(loud(s)); for (const i of [1, 2]) { const mute = ((s.mute || 0) + i) % 3; if (String(loud({ ...s, mute })) !== now) return mute; } return 0; }
/** What the horn shows, which is what can be heard: a slider at nothing counts too. */
export const shows = s => { const [x, m, a] = loud(s); return m ? 'sound' : x || a ? 'hush' : 'mute'; };
/** Turning a slider up is asking to hear it, so the horn lets go. */
export const raised = (s, k) => (s.mute && s[k] > 0 && (s.mute === 2 || k === 'music') ? 0 : s.mute || 0);
