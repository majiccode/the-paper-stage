import { makePortrait } from '../src/actors/muppets/portraits.js';
import { makeJackoTextures } from '../src/actors/jacko.js';

const jacko = makeJackoTextures();
const portrait = document.getElementById('jacko-portrait').getContext('2d');
portrait.drawImage(jacko.head, 0, 0);
portrait.drawImage(jacko.hat, 115, 90, 538, 269);

const lineup = document.getElementById('muppet-lineup');
for (const key of ['fozzie', 'kermit', 'missPiggy']) {
  const portrait = makePortrait(key, true);
  lineup.append(portrait);
}

// Keep running times aligned with the scripts, including their curtain transitions.
for (const card of document.querySelectorAll('[data-script]')) {
  fetch(new URL(`../scripts/${card.dataset.script}`, import.meta.url)).then(response => {
    if (!response.ok) throw new Error('Show unavailable');
    return response.json();
  }).then(script => {
    let seconds = 0;
    for (const scene of script.scenes) {
      const curtain = { openDuration: 1.6, closeDuration: 1.4, ...script.curtain, ...scene.curtain };
      seconds += scene.duration + curtain.openDuration + curtain.closeDuration;
    }
    const total = Math.round(seconds);
    card.querySelector('.runtime').textContent = `${Math.floor(total / 60)} min ${String(total % 60).padStart(2, '0')} sec`;
  }).catch(() => {
    // The static programme remains usable if metadata cannot be loaded.
  });
}
