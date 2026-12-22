export const ACTOR_CATALOG = [
  ['pip', 'Pip'], ['crow', 'Corvus'], ['amy', 'Amy Winehouse'],
  ['soulDancerRuby', 'Ruby'], ['soulDancerPearl', 'Pearl'],
  ['soulDancer', 'Soul Dancer'],
  ['soulDrummer', 'Drummer'], ['soulBassist', 'Double Bassist'],
  ['soulGuitarist', 'Guitarist'], ['soulKeyboardist', 'Keyboard Player'],
  ['luke', 'Luke'], ['vader', 'Darth Vader'], ['leia', 'Princess Leia'],
  ['han', 'Han Solo'], ['chewbacca', 'Chewbacca']
].map(([character, name]) => ({ character, name, type: character === 'crow' ? 'cutout' : 'marionette', headScale: character === 'amy' ? 2 : 1 }));

export const PROP_CATALOG = ['letter', 'flower', 'lantern', 'crown', 'book', 'orb', 'key', 'box',
  'vintageMicrophone', 'drink', 'drumKit', 'doubleBass', 'guitar', 'stageKeyboard',
  'lightsaberBlue', 'lightsaberGreen', 'lightsaberRed', 'blaster', 'bowcaster', 'deathstarPlans'];
