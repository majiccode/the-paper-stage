import { ACTOR_CATALOG, PROP_CATALOG } from '../actors/catalog.js';
import { SUPPORTED_ACTIONS } from '../actors/performance.js';
import { SCENERY_PRESETS } from '../scene/scenery.js';
import { CAMERA_PRESETS } from '../core/camera.js';
import { normalizeScript } from '../script/show.js';

const blankScene = () => ({ name: 'New scene', duration: 30, scenery: 'soulclub', camera: 'front', actors: [], props: [], dialogue: [], lighting: { mode: 'full', ambient: 0.6, color: '#ffe8c4' }, lightingCues: [] });
const blankShow = () => ({ title: 'My show', loop: false, curtain: { openDuration: 1.8, closeDuration: 2 }, scenes: [blankScene()] });
function element(tag, text, className) { const node = document.createElement(tag); if (text) node.textContent = text; if (className) node.className = className; return node; }

export class ShowEditor {
  constructor(options) {
    this.options = options; this.index = 0;
    try { this.draft = JSON.parse(localStorage.getItem('paper-stage-draft')) || null; } catch { this.draft = null; }
    this.dialog = element('dialog', null, 'show-editor');
    this.dialog.setAttribute('aria-label', 'Show editor'); document.body.appendChild(this.dialog);
  }
  open() {
    this.options.pause();
    if (!this.draft) this.fromCurrent();
    this.render(); this.dialog.showModal();
  }
  fromCurrent() {
    const show = this.options.getShow();
    this.draft = show ? { title: show.script.title, loop: show.script.loop, music: structuredClone(show.script.music), curtain: structuredClone(show.script.curtain), scenes: show.script.scenes.map(scene => structuredClone(scene.source)) } : blankShow();
    if (show?.sceneIndex >= 0) {
      const scene = this.draft.scenes[show.sceneIndex];
      scene.actors = show.scene.actors.map(def => {
        const actor = show.findActor(def.name);
        return { name: def.name, character: def.character, type: def.type, x: actor?.homeX ?? def.x, y: def.y, z: actor?.homeZ ?? def.z, width: def.width, stickOnly: def.stickOnly, headScale: def.headScale, startHidden: !def.visible, actions: structuredClone(def.actions) };
      });
      scene.props = show.props.map(prop => ({ name: prop.name, type: prop.type, x: prop.homeX, y: prop.surfaceY, z: prop.homeZ, width: prop.width, angle: prop.angle, ...(prop.carriedBy ? { carriedBy: prop.carriedBy.name, hand: prop.carrierHand } : {}), ...(prop.heldBy ? { heldBy: prop.heldBy.name, holdHeight: prop.holdHeight } : {}) }));
    }
    this.index = 0;
  }
  save() { try { localStorage.setItem('paper-stage-draft', JSON.stringify(this.draft)); } catch {} }
  field(parent, label, value, change, type = 'text', choices = null) {
    const wrap = element('label', null, 'editor-field'); wrap.append(element('span', label));
    const input = element(choices ? 'select' : type === 'textarea' ? 'textarea' : 'input');
    if (choices) for (const choice of choices) { const [v, text] = Array.isArray(choice) ? choice : [choice, choice]; const option = element('option', text); option.value = v; input.append(option); }
    else if (type !== 'textarea') input.type = type;
    input.value = value ?? ''; if (type === 'checkbox') input.checked = !!value;
    input.addEventListener('change', () => { change(type === 'number' ? (input.value === '' ? undefined : Number(input.value)) : type === 'checkbox' ? input.checked : input.value); this.save(); });
    wrap.append(input); parent.append(wrap); return input;
  }
  button(parent, label, action) { const button = element('button', label, 'chip'); button.type = 'button'; button.addEventListener('click', action); parent.append(button); return button; }
  section(title) { const section = element('section', null, 'editor-section'); section.append(element('h3', title)); this.body.append(section); return section; }
  render() {
    this.dialog.replaceChildren();
    const heading = element('div', null, 'editor-heading'); heading.append(element('h2', 'Show editor'));
    this.button(heading, 'Close', () => this.dialog.close()); this.dialog.append(heading);
    const tools = element('div', null, 'editor-toolbar');
    this.button(tools, 'New show', () => { this.draft = blankShow(); this.index = 0; this.save(); this.render(); });
    this.button(tools, 'Load current show', () => { this.fromCurrent(); this.save(); this.render(); });
    this.button(tools, 'Preview show', async () => {
      try { normalizeScript(this.draft); const ok = await this.options.preview(this.draft); if (ok) this.dialog.close(); else this.status.textContent = 'Could not preview the show.'; } catch (error) { this.status.textContent = error.message; }
    });
    this.button(tools, 'Export JSON', () => {
      try { normalizeScript(this.draft); const url = URL.createObjectURL(new Blob([JSON.stringify(this.draft, null, 2)], { type: 'application/json' })); const a = element('a'); a.href = url; a.download = `${this.draft.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'show'}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); } catch (error) { this.status.textContent = error.message; }
    });
    const upload = element('input'); upload.type = 'file'; upload.accept = '.json,application/json'; upload.setAttribute('aria-label', 'Import show JSON');
    upload.addEventListener('change', async () => { try { const draft = JSON.parse(await upload.files[0].text()); normalizeScript(draft); this.draft = draft; this.index = 0; this.save(); this.render(); } catch (error) { this.status.textContent = error.message; } }); tools.append(upload); this.dialog.append(tools);
    this.status = element('div', 'Draft saved in this browser. Preview to play; export to publish.', 'show-status'); this.status.setAttribute('role', 'status'); this.dialog.append(this.status);
    this.body = element('div', null, 'editor-body'); this.dialog.append(this.body);
    const global = this.section('Show');
    this.field(global, 'Title', this.draft.title, value => this.draft.title = value);
    this.field(global, 'Loop', this.draft.loop, value => this.draft.loop = value, 'checkbox');
    const nav = this.section('Scenes');
    this.field(nav, 'Selected scene', this.index, value => { this.index = Number(value); this.render(); }, 'text', this.draft.scenes.map((s, i) => [i, s.name || `Scene ${i + 1}`]));
    this.button(nav, 'Add scene', () => { this.draft.scenes.push(blankScene()); this.index = this.draft.scenes.length - 1; this.save(); this.render(); });
    this.button(nav, 'Duplicate scene', () => { this.draft.scenes.splice(this.index + 1, 0, structuredClone(this.draft.scenes[this.index])); this.index++; this.save(); this.render(); });
    this.button(nav, 'Remove scene', () => { if (this.draft.scenes.length > 1) { this.draft.scenes.splice(this.index, 1); this.index = Math.max(0, this.index - 1); this.save(); this.render(); } });
    const scene = this.draft.scenes[this.index];
    const settings = this.section('Scene settings');
    this.field(settings, 'Scene name', scene.name, v => scene.name = v);
    this.field(settings, 'Duration (seconds)', scene.duration ?? 30, v => scene.duration = v, 'number');
    this.field(settings, 'Scenery', scene.scenery ?? 'empty', v => scene.scenery = v, 'text', SCENERY_PRESETS.map(p => [p.id, p.name]));
    this.field(settings, 'Camera', scene.camera ?? 'front', v => scene.camera = v, 'text', CAMERA_PRESETS.map(p => [p.id, p.name]));
    scene.music ??= {};
    this.field(settings, 'MP3 / music URL', scene.music.src ?? '', v => { if (v) scene.music.src = v; else delete scene.music.src; });
    this.field(settings, 'Music starts at', scene.music.at ?? 0, v => scene.music.at = v, 'number');
    this.field(settings, 'Music volume', scene.music.volume ?? 0.5, v => scene.music.volume = v, 'number');
    this.field(settings, 'Follow audio clock', scene.music.sync ?? false, v => scene.music.sync = v, 'checkbox');
    this.field(settings, 'Loop music', scene.music.loop ?? false, v => scene.music.loop = v, 'checkbox');
    const cast = this.section('Cast & actions');
    const choices = element('div', null, 'chip-grid'); cast.append(choices);
    for (const entry of ACTOR_CATALOG) this.button(choices, `+ ${entry.name}`, () => {
      scene.actors ??= []; let name = entry.name, i = 2; while (scene.actors.some(a => a.name === name)) name = `${entry.name} ${i++}`;
      scene.actors.push({ ...entry, name, x: 0, z: 3, actions: [] }); this.save(); this.render();
    });
    for (const actor of scene.actors ?? []) {
      const row = element('div', null, 'editor-row'); row.append(element('h4', actor.name)); cast.append(row);
      this.field(row, 'Name', actor.name, v => { const old = actor.name; actor.name = v; for (const prop of scene.props ?? []) for (const field of ['carriedBy', 'heldBy']) if (prop[field] === old) prop[field] = v; for (const cue of scene.dialogue ?? []) if (cue.actor === old) cue.actor = v; if (scene.dialogueActor === old) scene.dialogueActor = v; });
      for (const key of ['x', 'z']) this.field(row, key.toUpperCase(), actor[key] ?? 0, v => actor[key] = v, 'number');
      if (actor.type === 'cutout') for (const key of ['y', 'width']) this.field(row, key, actor[key] ?? (key === 'y' ? 4 : 2), v => actor[key] = v, 'number');
      this.field(row, 'Starts offstage', actor.startHidden ?? false, v => actor.startHidden = v, 'checkbox');
      this.button(row, 'Remove actor', () => { scene.actors.splice(scene.actors.indexOf(actor), 1); this.save(); this.render(); });
      this.button(row, 'Add action', () => { actor.actions ??= []; actor.actions.push({ at: 0, duration: 3, action: 'wave' }); this.save(); this.render(); });
      for (const action of actor.actions ?? []) {
        const cue = element('div', null, 'editor-cue'); row.append(cue);
        this.field(cue, 'Action', action.action, v => action.action = v, 'text', SUPPORTED_ACTIONS);
        for (const key of ['at', 'duration', 'x', 'y', 'z']) this.field(cue, key, action[key] ?? '', v => action[key] = v, 'number');
        for (const key of ['prop', 'to', 'hand']) this.field(cue, key, action[key] ?? '', v => { if (v) action[key] = v; else delete action[key]; });
        this.button(cue, 'Remove action', () => { actor.actions.splice(actor.actions.indexOf(action), 1); this.save(); this.render(); });
      }
    }
    const props = this.section('Props');
    const propChoices = element('div', null, 'chip-grid'); props.append(propChoices);
    for (const type of PROP_CATALOG) this.button(propChoices, `+ ${type}`, () => { scene.props ??= []; scene.props.push({ name: `${type} ${(scene.props.length + 1)}`, type, x: 0, y: 0, z: 3 }); this.save(); this.render(); });
    for (const prop of scene.props ?? []) {
      const row = element('div', null, 'editor-row'); props.append(row);
      this.field(row, 'Prop name', prop.name, v => prop.name = v);
      for (const key of ['x', 'y', 'z', 'width', 'angle']) this.field(row, key, prop[key] ?? '', v => prop[key] = v, 'number');
      this.field(row, 'Carried by', prop.carriedBy ?? '', v => { if (v) prop.carriedBy = v; else delete prop.carriedBy; }, 'text', [['', 'On stage'], ...(scene.actors ?? []).map(a => a.name)]);
      this.field(row, 'Held by (floor instrument)', prop.heldBy ?? '', v => { if (v) prop.heldBy = v; else delete prop.heldBy; }, 'text', [['', 'None'], ...(scene.actors ?? []).map(a => a.name)]);
      this.field(row, 'Hand', prop.hand ?? 'right', v => prop.hand = v, 'text', ['left', 'right']);
      this.button(row, 'Remove prop', () => { scene.props.splice(scene.props.indexOf(prop), 1); this.save(); this.render(); });
    }
    const dialogue = this.section('Speech boards');
    this.button(dialogue, 'Add speech board', () => { scene.dialogue ??= []; scene.dialogue.push({ actor: scene.actors?.[0]?.name ?? '', at: 0, duration: 3.5, text: 'Hello, everyone!' }); this.save(); this.render(); });
    for (const line of scene.dialogue ?? []) {
      const row = element('div', null, 'editor-row'); dialogue.append(row);
      this.field(row, 'Actor', line.actor ?? scene.dialogueActor ?? '', v => line.actor = v, 'text', (scene.actors ?? []).map(a => a.name));
      this.field(row, 'Text', line.text, v => line.text = v, 'textarea');
      for (const key of line.sungAt != null ? ['sungAt', 'sungUntil'] : ['at', 'duration']) this.field(row, key, line[key], v => line[key] = v, 'number');
      this.button(row, 'Remove board', () => { scene.dialogue.splice(scene.dialogue.indexOf(line), 1); this.save(); this.render(); });
    }
    const lighting = this.section('Lighting'); scene.lighting ??= { mode: 'full', ambient: 1, color: '#ffffff' };
    this.field(lighting, 'Initial mode', scene.lighting.mode, v => scene.lighting.mode = v, 'text', ['full', 'spots', 'blackout']);
    this.field(lighting, 'Initial wash', scene.lighting.ambient ?? 1, v => scene.lighting.ambient = v, 'number');
    this.field(lighting, 'Initial color', scene.lighting.color ?? '#ffffff', v => scene.lighting.color = v, 'color');
    this.button(lighting, 'Add actor spotlight', () => { scene.lighting.mode = 'spots'; scene.lighting.spots ??= []; scene.lighting.spots.push({ actor: scene.actors?.[0]?.name ?? '', radius: 2, intensity: 1, color: '#ffe8c4' }); this.save(); this.render(); });
    for (const spot of scene.lighting.spots ?? []) {
      const row = element('div', null, 'editor-row'); lighting.append(row);
      this.field(row, 'Spotlight actor', spot.actor ?? '', v => spot.actor = v, 'text', (scene.actors ?? []).map(a => a.name));
      this.field(row, 'Spotlight color', spot.color ?? '#ffe8c4', v => spot.color = v, 'color');
      for (const key of ['radius', 'intensity']) this.field(row, key, spot[key] ?? (key === 'radius' ? 2 : 1), v => spot[key] = v, 'number');
      this.button(row, 'Remove spotlight', () => { scene.lighting.spots.splice(scene.lighting.spots.indexOf(spot), 1); this.save(); this.render(); });
    }
    this.button(lighting, 'Add lighting cue', () => { scene.lightingCues ??= []; scene.lightingCues.push({ at: 0, duration: 1, mode: 'full', color: '#ffe8c4', ambient: 0.6 }); this.save(); this.render(); });
    for (const light of scene.lightingCues ?? []) {
      const row = element('div', null, 'editor-row'); lighting.append(row);
      for (const key of ['at', 'duration', 'ambient']) this.field(row, key, light[key] ?? 0, v => light[key] = v, 'number');
      this.field(row, 'Mode', light.mode, v => light.mode = v, 'text', ['full', 'spots', 'blackout', 'flash']);
      this.field(row, 'Color', light.color ?? '#ffffff', v => light.color = v, 'color');
      this.button(row, 'Remove light cue', () => { scene.lightingCues.splice(scene.lightingCues.indexOf(light), 1); this.save(); this.render(); });
    }
    const advanced = this.section('Advanced JSON');
    const json = this.field(advanced, 'Full show JSON (all engine settings)', JSON.stringify(this.draft, null, 2), () => {}, 'textarea'); json.className = 'editor-json';
    this.button(advanced, 'Apply JSON', () => { try { const draft = JSON.parse(json.value); normalizeScript(draft); this.draft = draft; this.index = 0; this.save(); this.render(); } catch (error) { this.status.textContent = error.message; } });
  }
}
