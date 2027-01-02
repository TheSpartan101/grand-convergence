// Who you can be. None of it changes a rule or a card: it is your face at the table, your coat on the road, and what people call you.
/** The eight travellers: [name of the look, skin, hair, coat, extra, beard]. Each has a portrait and a strip of expressions under the same id. */
export const TRAVELLERS = {
  you: ['The yellow scarf', '#c98f66', '#3a2430', '#1f8f83', 'satchel'], you2: ['The mustard coat', '#7c4c34', '#241820', '#d09a2e', 'satchel:#2f7f86'], you3: ['The red coat', '#8a5438', '#1c1418', '#a83a34', 'satchel:#e8d8b0', 'beard'], you4: ['The plum coat', '#e0b48c', '#1c1826', '#6a3a78', 'satchel:#e08a8a'],
  you5: ['The harbour jacket', '#ecc4a4', '#c8602a', '#2f5d8a', 'satchel:#d8d0b8'], you6: ['The moss coat', '#b47a50', '#2a1a18', '#5d7a3a', 'satchel:#e0703a'], you7: ['The grey curls', '#d8a888', '#b8b4b4', '#4a5a8a', 'satchel:#c04a58'], you8: ['The rose headwrap', '#c08a60', '#b8506a', '#3a6a74', 'satchel:#e8d8b0'],
};
/** What people say when you are not in the room. */
export const CALLS = {
  they: { name: 'They', they: 'they', them: 'them', their: 'their', theyre: 'they’re', theyve: 'they’ve' },
  she: { name: 'She', they: 'she', them: 'her', their: 'her', theyre: 'she’s', theyve: 'she’s' },
  he: { name: 'He', they: 'he', them: 'him', their: 'his', theyre: 'he’s', theyve: 'he’s' },
};
/** Where you grew up: what you would say about it if anybody asked. */
export const ORIGINS = {
  lanternquay: 'You grew up in Lanternquay, over a shop that sold rope. You still wake up when a foghorn stops.',
  rootholm: 'You grew up in Rootholm, where you learned to knock on a tree before you sat under it.',
  ossuary: 'You grew up in the Ossuary Sands. You have never once left a tap dripping.',
  hollowmere: 'You grew up in Hollowmere, and could hold your breath before you could tie a shoe.',
  gloamgate: 'You grew up in Gloamgate, where bedtime was a matter of opinion.',
  cairn: 'You grew up in Cairn. You own four pairs of gloves and trust none of them.',
  cindermarch: 'You grew up in the Cindermarch. You still can’t sleep if it’s quiet.',
  skarnspire: 'You grew up in Skarnspire, and have never been frightened of a ladder.',
};
/** What some of the people you have played say about you: [who, their words if you have beaten them, their words if you have only lost]. */
export const WORDS = [
  ['pim', '{N}? I nearly had {them}. Ask anybody. Don’t ask Corvane.', 'I beat {N}! Me! I’m telling everyone before {they} can have another go.'],
  ['corvane', '{N} plays quietly and counts out loud. I’ve put {their} name in the log, and I spelled it properly.', '{N} came to the table too early. I told {them} the kettle’s always on.'],
  ['burr', 'I have had mushrooms that talked more than {N}. I liked {them}.', '{N} will be back. {Theyre} the sort that grows.'],
  ['wren1', '{N}’s all right. I’m going to beat {them} next time, obviously.', 'I like playing {N}. Mostly because I win.'],
  ['nahla', '{N} took the last hour off me and said thank you. Nobody says thank you.', '{N} hurries. I told {them} the sand isn’t going anywhere.'],
  ['sorrel', 'I’ve written down everything {N} did in that game. I’d like {them} to come back so I can ask why.', '{N} lost very neatly. I kept the score sheet.'],
];
