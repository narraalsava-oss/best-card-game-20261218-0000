// The campaign: five rival lantern-keepers on a ladder, each a suit specialist
// with a themed deck, a portrait, a taunt and rising life totals. Beating one
// opens the reward pick and the shop before the next duel.

export const RIVALS = [
  {
    id: 'pip', name: 'Pip the Wick-Keeper', suit: 'ember', hp: 24, energy: 3,
    title: 'Rival 1 · Ember apprentice', taunt: 'Mind the sparks, friend!',
    robe: '#8a2b12', skin: '#f2c49b', hair: '#3a1c0d', hat: 'cap',
    deck: ['ember-fox', 'ember-imp', 'ember-imp', 'ember-hound', 'ember-lance', 'ember-fox', 'ember-hound', 'ember-ward', 'star-moth', 'star-bolt', 'ember-dancer', 'tide-crab'],
  },
  {
    id: 'maren', name: 'Maren of the Low Tide', suit: 'tide', hp: 30, energy: 3,
    title: 'Rival 2 · Tide warden', taunt: 'The tide always collects.',
    robe: '#0d4a7a', skin: '#c98a5e', hair: '#12222e', hat: 'hood',
    deck: ['tide-crab', 'tide-eel', 'tide-turtle', 'tide-serpent', 'tide-surge', 'tide-eel', 'tide-mend', 'star-owl', 'tide-crab', 'tide-whale', 'thorn-boar', 'tide-leviathan'],
  },
  {
    id: 'bramble', name: 'Old Bramble', suit: 'thorn', hp: 32, energy: 3,
    title: 'Rival 3 · Thorn hermit', taunt: 'Come closer. The hedge bites.',
    robe: '#1d5c33', skin: '#e8b98d', hair: '#d8d2c4', hat: 'beard',
    deck: ['thorn-sprite', 'thorn-boar', 'thorn-stag', 'thorn-witch', 'thorn-bloom', 'thorn-boar', 'thorn-snare', 'thorn-sprite', 'ember-hound', 'thorn-ancient', 'thorn-rally', 'thorn-witch'],
  },
  {
    id: 'seralune', name: 'Seralune, Star Reader', suit: 'star', hp: 36, energy: 4,
    title: 'Rival 4 · Star oracle', taunt: 'I have seen how this ends.',
    robe: '#43207d', skin: '#f6d7b8', hair: '#241040', hat: 'circlet',
    deck: ['star-moth', 'star-owl', 'star-knight', 'star-oracle', 'star-bolt', 'star-aegis', 'star-unicorn', 'star-moth', 'tide-serpent', 'star-nova', 'star-knight', 'star-oracle'],
  },
  {
    id: 'sovereign', name: 'The Lantern Sovereign', suit: 'ember', hp: 44, energy: 4,
    title: 'Final Rival · Keeper of Four Suits', taunt: 'Four suits. One flame. Yours goes out.',
    robe: '#5c1030', skin: '#eec39a', hair: '#12060d', hat: 'crown',
    deck: ['ember-dragon', 'tide-queen', 'thorn-dryad', 'star-empress', 'ember-phoenix', 'tide-whale', 'thorn-ancient', 'star-unicorn', 'ember-rain', 'star-nova', 'tide-leviathan', 'ember-dancer', 'star-knight', 'thorn-witch'],
  },
];

export const rivalByIndex = (i) => RIVALS[Math.min(i, RIVALS.length - 1)];
export const CAMPAIGN_LENGTH = RIVALS.length;
