// The Lanternfall catalogue: 36 original cards across four original suits.
// A suit is told apart by colour AND shape AND icon, never by text alone:
// Ember is a red-orange flame triangle, Tide a blue wave drop, Thorn a green
// leaf, Star a violet-gold diamond. Rarity is a separate channel (trim+gems).

export const SUITS = {
  ember: { key: 'ember', name: 'Ember', shape: 'flame', main: '#e8491d', deep: '#7a1c05', soft: '#ffb347', ink: '#fff3e2', status: 'burn', statusName: 'Burn' },
  tide: { key: 'tide', name: 'Tide', shape: 'drop', main: '#1d7fd8', deep: '#073a6b', soft: '#8fd8ff', ink: '#eaf7ff', status: 'soak', statusName: 'Soak' },
  thorn: { key: 'thorn', name: 'Thorn', shape: 'leaf', main: '#2e9e4f', deep: '#0d4a24', soft: '#b7ec9a', ink: '#f0ffe8', status: 'thorn', statusName: 'Thorn' },
  star: { key: 'star', name: 'Star', shape: 'diamond', main: '#7b3fd4', deep: '#2c1060', soft: '#ffd76a', ink: '#f6efff', status: 'starlight', statusName: 'Starlight' },
};
export const SUIT_KEYS = ['ember', 'tide', 'thorn', 'star'];

export const RARITIES = {
  common: { name: 'Common', trim: '#c9b48a', gems: 1 },
  rare: { name: 'Rare', trim: '#7fd4ff', gems: 2 },
  epic: { name: 'Epic', trim: '#d98cff', gems: 3 },
  legendary: { name: 'Legendary', trim: '#ffd76a', gems: 4 },
};

// effect tags the duel engine understands:
// creature: burn/soak/thorn/starlight (status on hit), taunt, splash, draw, block, heal, rally
// spell: damage, damageAll, block, draw, heal, buff, statusAll
const C = (id, name, suit, cost, type, atk, hp, rarity, kind, effect, amount, text) =>
  ({ id, name, suit, cost, type, atk, hp, rarity, kind, effect, amount, text });

export const CARDS = [
  // ---- Ember: burn the board down ----
  C('ember-fox', 'Cinder Fox', 'ember', 1, 'creature', 2, 2, 'common', 'fox', 'burn', 1, 'On hit: Burn 1'),
  C('ember-imp', 'Lantern Imp', 'ember', 1, 'creature', 3, 1, 'common', 'imp', 'none', 0, 'Fast and fragile'),
  C('ember-lance', 'Flame Lance', 'ember', 2, 'spell', 0, 0, 'common', 'lance', 'damage', 5, 'Deal 5 damage'),
  C('ember-hound', 'Ash Hound', 'ember', 2, 'creature', 3, 3, 'common', 'hound', 'burn', 1, 'On hit: Burn 1'),
  C('ember-dancer', 'Pyre Dancer', 'ember', 3, 'creature', 4, 3, 'rare', 'dancer', 'splash', 1, 'Splash 1 to neighbours'),
  C('ember-ward', 'Ember Ward', 'ember', 1, 'spell', 0, 0, 'rare', 'ward', 'block', 6, 'Gain 6 Block'),
  C('ember-phoenix', 'Dusk Phoenix', 'ember', 4, 'creature', 5, 5, 'epic', 'bird', 'burn', 2, 'On hit: Burn 2'),
  C('ember-rain', 'Cinder Rain', 'ember', 3, 'spell', 0, 0, 'epic', 'rain', 'damageAll', 3, 'Deal 3 to all foes'),
  C('ember-dragon', 'Sovereign of Coals', 'ember', 5, 'creature', 7, 7, 'legendary', 'dragon', 'burn', 3, 'On hit: Burn 3'),
  // ---- Tide: soak, draw, endure ----
  C('tide-crab', 'Pearl Crab', 'tide', 1, 'creature', 1, 4, 'common', 'crab', 'taunt', 0, 'Taunt: foes must hit it'),
  C('tide-eel', 'Glass Eel', 'tide', 2, 'creature', 3, 2, 'common', 'eel', 'soak', 1, 'On hit: Soak 1 (-1 ATK)'),
  C('tide-surge', 'Surge', 'tide', 1, 'spell', 0, 0, 'common', 'wave', 'draw', 2, 'Draw 2 cards'),
  C('tide-turtle', 'Reef Turtle', 'tide', 3, 'creature', 2, 7, 'common', 'turtle', 'taunt', 0, 'Taunt: foes must hit it'),
  C('tide-serpent', 'Moon Serpent', 'tide', 3, 'creature', 4, 4, 'rare', 'serpent', 'soak', 2, 'On hit: Soak 2 (-2 ATK)'),
  C('tide-mend', 'Tide Mend', 'tide', 2, 'spell', 0, 0, 'rare', 'wave', 'heal', 6, 'Heal 6 HP'),
  C('tide-whale', 'Lantern Whale', 'tide', 5, 'creature', 5, 9, 'epic', 'whale', 'draw', 1, 'When played: draw 1'),
  C('tide-leviathan', 'The Drowned Bell', 'tide', 4, 'spell', 0, 0, 'epic', 'bell', 'damage', 8, 'Deal 8 damage'),
  C('tide-queen', 'Queen of Undertow', 'tide', 5, 'creature', 6, 8, 'legendary', 'queen', 'soak', 3, 'On hit: Soak 3 (-3 ATK)'),
  // ---- Thorn: grow, reflect, heal ----
  C('thorn-sprite', 'Thorn Sprite', 'thorn', 1, 'creature', 2, 2, 'common', 'sprite', 'thorn', 1, 'Thorns 1: reflect 1'),
  C('thorn-boar', 'Briar Boar', 'thorn', 2, 'creature', 3, 4, 'common', 'boar', 'none', 0, 'A wall of bramble'),
  C('thorn-bloom', 'Bloom', 'thorn', 1, 'spell', 0, 0, 'common', 'bloom', 'heal', 4, 'Heal 4 HP'),
  C('thorn-stag', 'Moss Stag', 'thorn', 3, 'creature', 4, 5, 'rare', 'stag', 'heal', 2, 'When played: heal 2'),
  C('thorn-witch', 'Hedge Witch', 'thorn', 3, 'creature', 3, 4, 'rare', 'witch', 'thorn', 2, 'Thorns 2: reflect 2'),
  C('thorn-snare', 'Vine Snare', 'thorn', 2, 'spell', 0, 0, 'rare', 'vine', 'statusAll', 1, 'All foes: 1 DMG + Soak 1'),
  C('thorn-ancient', 'Old Rootfather', 'thorn', 5, 'creature', 5, 10, 'epic', 'tree', 'taunt', 0, 'Taunt: foes must hit it'),
  C('thorn-rally', 'Wild Rally', 'thorn', 2, 'spell', 0, 0, 'epic', 'bloom', 'buff', 2, 'Your creatures +2 ATK'),
  C('thorn-dryad', 'Heart of the Grove', 'thorn', 5, 'creature', 6, 9, 'legendary', 'dryad', 'heal', 4, 'When played: heal 4'),
  // ---- Star: chain light, bend costs ----
  C('star-moth', 'Comet Moth', 'star', 1, 'creature', 2, 1, 'common', 'moth', 'starlight', 1, 'Starlight: +1 ATK ally'),
  C('star-owl', 'Vigil Owl', 'star', 2, 'creature', 2, 3, 'common', 'owl', 'draw', 1, 'When played: draw 1'),
  C('star-bolt', 'Star Bolt', 'star', 1, 'spell', 0, 0, 'common', 'bolt', 'damage', 3, 'Deal 3 damage'),
  C('star-knight', 'Gilt Knight', 'star', 3, 'creature', 4, 4, 'rare', 'knight', 'block', 3, 'When played: 3 Block'),
  C('star-oracle', 'Paper Oracle', 'star', 2, 'creature', 1, 3, 'rare', 'oracle', 'draw', 1, 'When played: draw 1'),
  C('star-aegis', 'Aegis of Dawn', 'star', 2, 'spell', 0, 0, 'rare', 'ward', 'block', 8, 'Gain 8 Block'),
  C('star-unicorn', 'Eclipse Unicorn', 'star', 4, 'creature', 5, 6, 'epic', 'unicorn', 'starlight', 2, 'Starlight: +2 ATK ally'),
  C('star-nova', 'Nova Wish', 'star', 4, 'spell', 0, 0, 'epic', 'nova', 'damageAll', 4, 'Deal 4 to all foes'),
  C('star-empress', 'Empress of Hours', 'star', 5, 'creature', 7, 8, 'legendary', 'queen', 'starlight', 2, 'Starlight: +2 ATK ally'),
];

export const cardById = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const cardsOfSuit = (suit) => CARDS.filter((c) => c.suit === suit);

// 12 relics: passive rules that bend the duel, shown on the relic shelf.
export const RELICS = [
  { id: 'brass-lantern', name: 'Brass Lantern', icon: 'lantern', text: '+1 Energy each turn', price: 90 },
  { id: 'jade-abacus', name: 'Jade Abacus', icon: 'abacus', text: 'Draw +1 card each turn', price: 80 },
  { id: 'ember-heart', name: 'Ember Heart', icon: 'heart', text: 'Your Burn deals +1', price: 60 },
  { id: 'tide-pearl', name: 'Tide Pearl', icon: 'pearl', text: 'Block carries over', price: 70 },
  { id: 'thorn-crown', name: 'Thorn Crown', icon: 'crown', text: 'Reflect 1 when hit', price: 65 },
  { id: 'star-compass', name: 'Star Compass', icon: 'compass', text: 'Chain multiplier +10%', price: 75 },
  { id: 'silk-purse', name: 'Silk Purse', icon: 'purse', text: '+25 Gold per win', price: 50 },
  { id: 'iron-fan', name: 'Iron Fan', icon: 'fan', text: 'Creatures +1 HP', price: 55 },
  { id: 'moon-teapot', name: 'Moon Teapot', icon: 'teapot', text: 'Heal 2 each turn', price: 60 },
  { id: 'gilded-die', name: 'Gilded Die', icon: 'die', text: 'First card each turn -1 cost', price: 85 },
  { id: 'paper-crane', name: 'Paper Crane', icon: 'crane', text: 'Start duels with 8 Block', price: 45 },
  { id: 'crown-of-suits', name: 'Crown of Suits', icon: 'crown', text: '+1 Crown score per chain', price: 95 },
];
export const relicById = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// The starter deck the player brings to the first duel (18 cards, all suits).
export const STARTER_DECK = [
  'ember-fox', 'ember-fox', 'ember-lance', 'ember-hound', 'ember-ward',
  'tide-crab', 'tide-eel', 'tide-surge', 'tide-turtle',
  'thorn-sprite', 'thorn-boar', 'thorn-bloom', 'thorn-stag',
  'star-moth', 'star-owl', 'star-bolt', 'star-knight', 'star-aegis',
];
