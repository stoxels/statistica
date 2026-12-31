// Where each monster of the regions lives and an idea for its special ability (ideas only, nothing of it is built). Used by the gallery; later by the map and the fights.
const REGIONS = [
  { id: 'peaks', name: 'World 1: Probability Peaks', mon: {
    ram: 'Charges at you. How far it runs varies each time, so step aside instead of back.', eagle: 'Circles above you, then dives at its shadow on the ground.', marmot: 'Whistles for help. The others around it get faster until it is stopped.', cairn: 'Throws its top stone and is one stone smaller afterwards.' } },
  { id: 'den', name: 'World 2: Distribution Den', mon: {
    mole: 'Digs down and comes up at one of a few fixed holes, never in between.', toadstool: 'Lets out spore clouds. How many come out is different every time.', axolotl: 'Heals itself when left alone for a while.', worm: 'Its long tail sweeps around when you stand behind it.' } },
  { id: 'savanna', name: 'World 3: Sampling Savanna', mon: {
    elephant: 'Slow, but stomps a wide ring. A calm giant until it is attacked.', giraffe: 'Sees you from far away and warns the herd.', hyena: 'Always attacks from the same side. Notice it, and it is easy to dodge.', ostrich: 'Never runs straight at you, always in a curve to one side.' } },
  { id: 'vortex', name: 'World 4: The Vortex of Possibilities', mon: {
    super_cat: 'Is in two places at once. Your first hit shows which one is real.', stag: 'Splits into two smaller stags when it is half beaten.', mimic: 'Looks like a treasure chest. Rolls dice to choose its next attack.', star_ray: 'Glides in circles and leaves a trail of burning stars.' } },
  { id: 'rift', name: 'World 5: Regression Rift', mon: {
    raptor: 'Hunts in threes: one in front of you, two from the sides.', salamander: 'Leaves glowing ground behind and gets faster downhill.', hound: 'Its crystals shoot off as splinters when it is hit.', armadillo: 'Rolls up. While it is a ball, only its landing leaves it open.' } },
  { id: 'forest', name: 'World 6: Frequency Forest', mon: {
    treant: 'Stands still like a tree. Its roots offer you two ways out, one is a trap.', hedgehog: 'Shoots its spines row by row, the longest row last.', boar: 'Charges again and again in a steady rhythm.', woodpecker: 'Four quick pecks, then the fifth one hits hard.' } },
  { id: 'stocha', name: 'World 7: Stochapolis', mon: {
    perceptron: 'Lights up its lamps. Only when enough are lit does it fire.', drone: 'Takes a sample of you and copies your last attack.', raccoon: 'Steals gold and runs. Catch it and you get back more.', ticker: 'Gets stronger while its line goes up and weaker while it falls.' } },
  { id: 'hinter', name: 'World 8: Hypothesis Hinterlands', mon: {
    raven: 'Its cry cancels one of your blessings.', moose: 'One antler glows before each charge and tells you the side.', jackalope: 'Very rare and very fast. Leaves a big reward if you catch it.', totem: 'Its three faces take turns: one hits, one shields, one heals.' } },
  { id: 'delta', name: 'World 9: Data Delta', mon: {
    turtle: 'Hides in its shell and protects everyone standing close to it.', heron: 'Waits without moving, then strikes at the spot where you will be.', puffer: 'Puffs itself up. The bigger it is, the wider its spines fly.', otter: 'Throws shells, and cracks one open to heal its friends.' } },
  { id: 'plains', name: 'World 10: Parameter Plains', mon: {
    scarecrow: 'Moves only when you are not looking at it.', hopper: 'Each jump uses up one direction, so its last jump can be foreseen.', mantis: 'Strikes rarely but exactly, always at the same distance.', rooster: 'Its crow wakes every sleeping monster nearby.' } },
  { id: 'void', name: 'World 11: Null Hypothesis Void', mon: {
    void_eel: 'Swims through the ground. Only its glowing stripes give it away.', grasper: 'Gives false alarms: many shadows on the ground, only one real grab.', armor: 'Can only be hurt from behind, there is nobody inside.', lurker: 'Nearly invisible in the mist. You notice it too late if you are careless.' } },
  { id: 'bay', name: 'World 12: Bayesian Bay', mon: {
    sailor: 'Swings his anchor. Remembers how you dodged and expects it next time.', angler: 'Lures you with a warm light in the dark.', lobster: 'One large claw and one small one. After a hit it guards that side.', pelican: 'Spits out bottles. Some hold a clue, some hold trouble.' } },
  { id: 'plateau', name: 'World 13: Expectation Plateau', mon: {
    griffin: 'Lands, attacks on foot, then takes off again out of reach.', cloud_sheep: 'Harmless alone. Many together become a thunderstorm.', gargoyle: 'Turns to stone to rest. Its damage evens out over a long fight.', llama: 'Spits, and leans to its heavy side when it turns.' } },
  { id: 'nexus', name: 'World 14: The Nexus', mon: {
    tome: 'Reads out one of the abilities of the other monsters.', phoenix: 'Rises once more from its ashes unless you scatter them.', sentinel: 'Stands still. Its three plates block, one side is always open.', whale: 'A gentle giant. Its song pushes everything away in waves.' } },
];
