import { SPACE_CUTOUTS } from './starwars/spacecutouts.js';

export const ACTOR_CATALOG = [
  ['pip', 'Pip'], ['crow', 'Corvus'], ['amy', 'Amy Winehouse'], ['eltonjohn', 'Elton John'],
  ['soulDancerRuby', 'Ruby'], ['soulDancerPearl', 'Pearl'],
  ['soulDancer', 'Soul Dancer'],
  ['soulDrummer', 'Drummer'], ['soulBassist', 'Double Bassist'],
  ['soulGuitarist', 'Guitarist'], ['soulKeyboardist', 'Keyboard Player'],
  ['luke', 'Luke'], ['vader', 'Darth Vader'], ['leia', 'Princess Leia'],
  ['han', 'Han Solo'], ['chewbacca', 'Chewbacca'], ['stormtrooper', 'Stormtrooper'],
  ['obiwan', 'Obi-Wan Kenobi'], ['yoda', 'Yoda'], ['r2d2', 'R2-D2'], ['c3po', 'C-3PO'],
  ['boba', 'Boba Fett'], ['emperor', 'Emperor Palpatine']
].map(([character, name]) => ({ character, name, type: character === 'crow' ? 'cutout' : 'marionette', headScale: ['amy', 'eltonjohn'].includes(character) ? 2 : 1 })).concat(Object.entries(SPACE_CUTOUTS).map(([character, settings])=>({character,...settings,type:'cutout',stickOnly:true})));

export const PROP_CATALOG = ['letter', 'flower', 'lantern', 'crown', 'book', 'orb', 'key', 'box',
  'vintageMicrophone', 'drink', 'drumKit', 'doubleBass', 'guitar', 'stageKeyboard',
  'grandPiano', 'pianoBench', 'pianoMicrophone', 'rocketCutout', 'earthCutout', 'saturnCutout', 'spacemanCutout',
  'lightsaberBlue', 'lightsaberGreen', 'lightsaberRed', 'blaster', 'bowcaster', 'deathstarPlans'];
