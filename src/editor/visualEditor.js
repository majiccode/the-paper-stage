import { ACTOR_CATALOG, PROP_CATALOG } from '../actors/catalog.js';
import { SUPPORTED_ACTIONS } from '../actors/performance.js';
import { SCENERY_PRESETS } from '../scene/scenery.js';
import { CAMERA_PRESETS } from '../core/camera.js';
import { normalizeScript } from '../script/show.js';

let fieldSeq = 0;
function el(tag, text, cls) {
  const node = document.createElement(tag);
  if (text != null && text !== '') node.textContent = text;
  if (cls) node.className = cls;
  if ((tag === 'input' || tag === 'select' || tag === 'textarea') && !node.name) {
    const fieldId = `ve-field-${++fieldSeq}`;
    node.id = fieldId;
    node.name = fieldId;
  }
  return node;
}
function btn(label, cls, onClick) {
  const b = el('button', label, cls);
  b.type = 'button';
  if (onClick) b.addEventListener('click', onClick);
  return b;
}
function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
function round2(n) { return Math.round(n * 100) / 100; }
function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

function shortSrc(src) {
  if (typeof src !== 'string') return src;
  if (src.startsWith('assets/')) return src;
  const i = src.lastIndexOf('/assets/');
  return i >= 0 ? src.slice(i + 1) : src;
}

const blankScene = () => ({
  name: 'New scene', duration: 30, scenery: 'empty', camera: 'front',
  actors: [], props: [], dialogue: [],
  lighting: { mode: 'full', ambient: 1, color: '#ffe8c4', spots: [] },
  lightingCues: [], music: {}
});
const blankShow = () => ({
  title: 'Untitled Show', loop: false,
  curtain: { openDuration: 1.8, closeDuration: 2 },
  scenes: [blankScene()]
});

const CHAR_COLORS = {
  amy: '#d94a55', luke: '#51b6a8', vader: '#3a3a4a', leia: '#d4a373',
  han: '#c9a227', chewbacca: '#5c4033', stormtrooper: '#a9adb8',
  obiwan: '#c7c3c3', yoda: '#7a9a3e', r2d2: '#4a8ac4', c3po: '#e8b95b',
  boba: '#4a4a7a', emperor: '#6a1b2a', soulDancerRuby: '#c53d5a', soulDancerPearl: '#b58ad8',
  soulDrummer: '#a67c52', soulBassist: '#6b8e9a', soulGuitarist: '#8a5a3a',
  soulKeyboardist: '#7a5a8a', crow: '#2c3958', pip: '#51b6a8',
  soulDancer: '#c53d5a'
};

export class VisualSceneEditor {
  constructor(options) {
    this.options = options;
    this.draft = null;
    this.sceneIndex = 0;
    this.selectedActorDef = null;
    this.selectedPropDef = null;
    this.selectedAction = null;
    this.previewing = false;
    this.tab = 'casting';
    this.timelineTime = 0;
    this.timelineSpan = 30;
    this.timelineStart = 0;
    this.dialogueEditing = null;
    this.statusMessage = '';
    this.statusIsError = false;
    this.suppressSelectSync = false;
    this.statusEl = null;

    this.dialog = el('dialog', null, 'visual-editor');
    this.dialog.setAttribute('aria-label', 'Visual scene editor');
    document.body.appendChild(this.dialog);

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.isOpen()) {
        event.preventDefault();
        this.close();
      }
    });
  }

  isOpen() { return this.dialog.style.display === 'flex'; }

  open() {
    this.options.pause?.();
    if (!this.draft) this.fromCurrent();
    if (!this.selectedActorDef || !this.scene()?.actors?.includes(this.selectedActorDef)) {
      this.selectedActorDef = this.scene()?.actors?.[0] ?? null;
    }
    this.selectedPropDef = null;
    this.selectedAction = null;
    this.dialogueEditing = null;
    this.statusMessage = '';
    this.statusIsError = false;
    document.body.classList.add('ve-open');
    this.dialog.style.display = 'flex';
    this.options.onLayoutChange?.();
    this.applyStage();
    this.render();
  }

  close() {
    if (this.previewing) this.stopPreview();
    this.dialog.style.display = 'none';
    document.body.classList.remove('ve-open');
    this.options.onLayoutChange?.();
  }

  save() {
    try { localStorage.setItem('paper-stage-visual-draft', JSON.stringify(this.draft)); } catch {}
  }

  setStatus(message, error = false) {
    this.statusMessage = message || '';
    this.statusIsError = Boolean(message && error);
    if (!this.statusEl) return;
    this.statusEl.textContent = this.statusMessage;
    this.statusEl.classList.toggle('ve-error', this.statusIsError);
    this.statusEl.hidden = !this.statusMessage;
  }

  fromCurrent() {
    const show = this.options.getShow?.();
    if (show?.script) {
      const relSource = (scene) => {
        const copy = structuredClone(scene);
        if (copy.music?.src) copy.music.src = shortSrc(copy.music.src);
        for (const cue of copy.soundCues ?? []) if (cue.src) cue.src = shortSrc(cue.src);
        return copy;
      };
      this.draft = {
        title: show.script.title,
        loop: show.script.loop,
        curtain: structuredClone(show.script.curtain ?? { openDuration: 1.8, closeDuration: 2 }),
        scenes: show.script.scenes.map(scene => relSource(scene.source))
      };
      if (show.script.music) {
        const music = structuredClone(show.script.music);
        if (music.src) music.src = shortSrc(music.src);
        this.draft.music = music;
      }
      this.sceneIndex = clamp(num(show.sceneIndex, 0), 0, Math.max(0, this.draft.scenes.length - 1));
    } else {
      this.draft = blankShow();
      this.sceneIndex = 0;
    }
    this.selectedActorDef = this.scene()?.actors?.[0] ?? null;
    this.selectedPropDef = null;
    this.selectedAction = null;
    this.dialogueEditing = null;
    this.timelineTime = 0;
  }

  scene() {
    if (!this.draft) return blankScene();
    if (this.sceneIndex < 0) this.sceneIndex = 0;
    if (this.sceneIndex >= this.draft.scenes.length) this.sceneIndex = this.draft.scenes.length - 1;
    return this.draft.scenes[this.sceneIndex];
  }

  dialogueTiming(sc, cue) {
    if (cue.sungAt != null) {
      const drop = num(cue.drop, 0.45);
      const pull = num(cue.pull, 0.2);
      const baseAt = Math.max(0, num(cue.sungAt, 0) - drop);
      const musicAt = num(sc.music?.at, 0);
      return {
        at: baseAt + musicAt,
        duration: Math.max(0.5, num(cue.sungUntil, baseAt) + pull - baseAt),
        synced: true
      };
    }
    return { at: Math.max(0, num(cue.at, 0)), duration: Math.max(0.5, num(cue.duration, 3)), synced: false };
  }

  dialogueActor(sc, cue) {
    return cue.actor ?? sc.dialogueActor ?? sc.actors?.[0]?.name ?? '';
  }

  prepareForExport() {
    for (const sc of this.draft?.scenes ?? []) {
      for (const cue of sc.dialogue ?? []) {
        if (!String(cue.text ?? '').trim()) cue.text = '…';
      }
    }
  }

  applyStage() {
    if (!this.draft || !this.scene()) return;
    this.previewing = false;
    this.suppressSelectSync = true;
    let result;
    try {
      result = this.options.applyStage?.(this.draft, this.sceneIndex, this.selectedActorDef?.name ?? null);
    } finally {
      this.suppressSelectSync = false;
    }
    if (result && result.ok === false) this.setStatus(result.error, true);
  }

  syncTimeline(time) {
    const maxTime = Math.max(1, num(this.scene().duration, 30));
    this.timelineTime = clamp(time, 0, maxTime);
    const playhead = this.dialog.querySelector('.ve-playhead');
    if (playhead) playhead.style.left = `${this.timelineTime / maxTime * 100}%`;
    const label = this.dialog.querySelector('.ve-time');
    if (label) label.textContent = `${this.timelineTime.toFixed(1)}s`;
    const add = this.dialog.querySelector('.ve-new-action');
    if (add) add.textContent = `+ New action at ${this.timelineTime.toFixed(1)}s`;
    const dialogue = this.dialog.querySelector('.ve-add-dialogue');
    if (dialogue) dialogue.textContent = `+ Add dialogue card at ${this.timelineTime.toFixed(1)}s`;
    this.highlightTimelineTime();
    this.revealTimelineTime?.(this.timelineTime);
  }

  highlightTimelineTime() {
    const time = this.timelineTime;
    const active = (at, duration) => time >= at && time < at + duration;
    for (const cue of this.dialog.querySelectorAll('.ve-action-cue')) {
      const action = cue.actionDef;
      cue.classList.toggle('ve-playing', active(num(action.at, 0), num(action.duration, 1)));
    }
    for (const row of this.dialog.querySelectorAll('.ve-action-row')) {
      const action = row.actionDef;
      row.classList.toggle('ve-playing', active(num(action.at, 0), num(action.duration, 1)));
    }
    for (const track of this.dialog.querySelectorAll('.ve-track')) {
      track.querySelector('.ve-track-label')?.classList.toggle('ve-playing', Boolean(track.querySelector('.ve-action-cue.ve-playing')));
    }
    const line = this.dialog.querySelector('.ve-track-playhead');
    if (line) {
      const duration = Math.max(1, num(this.scene().duration, 30));
      line.style.left = `calc(88px + (100% - 88px) * ${clamp(time / duration, 0, 1)})`;
    }
  }

  stopPreview() {
    this.previewing = false;
    this.options.stopPreview?.(this.draft, this.sceneIndex, this.timelineTime, this.selectedActorDef?.name);
    this.render();
  }

  onPreviewFrame(status) {
    if (!this.previewing || !this.isOpen()) return;
    if (status.sceneIndex !== this.sceneIndex) {
      this.sceneIndex = status.sceneIndex;
      this.selectedActorDef = this.scene().actors?.[0] ?? null;
      this.selectedAction = null;
      this.render();
    }
    this.syncTimeline(status.sceneTime);
    if (status.state === 'ended' || status.paused) this.stopPreview();
  }

  syncSelectionToStage() {
    const name = this.selectedActorDef?.name;
    if (!name) return;
    this.suppressSelectSync = true;
    this.options.selectActor?.(name);
    this.suppressSelectSync = false;
  }

  selectActorDef(actor, { selectOnStage = true } = {}) {
    if (!actor) return;
    this.selectedActorDef = actor;
    this.selectedPropDef = null;
    if (this.selectedAction && !(actor.actions ?? []).includes(this.selectedAction)) this.selectedAction = null;
    if (this.tab !== 'casting' && this.tab !== 'choreography') this.tab = 'casting';
    this.save();
    if (selectOnStage) this.syncSelectionToStage();
    this.render();
  }

  onStageActorSelected(actor) {
    if (!this.isOpen() || this.suppressSelectSync) return;
    const def = this.scene()?.actors?.find(a => a.name === actor?.name);
    if (!def || def === this.selectedActorDef) return;
    this.selectedActorDef = def;
    this.selectedPropDef = null;
    if (this.selectedAction && !(def.actions ?? []).includes(this.selectedAction)) this.selectedAction = null;
    if (this.tab !== 'choreography') this.tab = 'casting';
    this.render();
  }

  onLiveActorMoved(actor, final = false) {
    if (!this.draft) return;
    const def = this.scene()?.actors?.find(a => a.name === actor?.name);
    if (!def) return;
    def.x = round2(actor.targetX ?? actor.x ?? 0);
    def.z = round2(actor.targetZ ?? actor.z ?? 0);
    if (actor.facing != null) def.facing = actor.facing > 0 ? 'right' : 'left';
    if (this.selectedActorDef === def) {
      if (this.posX) this.posX.value = def.x;
      if (this.posZ) this.posZ.value = def.z;
    }
    if (final) this.save();
  }

  onLivePropMoved(prop, final = false) {
    if (!this.draft) return;
    const def = this.scene()?.props?.find(p => p.name === prop?.name);
    if (!def) return;
    def.x = round2(prop.homeX ?? 0);
    def.y = round2(prop.surfaceY ?? 0);
    def.z = round2(prop.homeZ ?? 0);
    if (this.selectedPropDef === def) {
      if (this.propX) this.propX.value = def.x;
      if (this.propY) this.propY.value = def.y;
      if (this.propZ) this.propZ.value = def.z;
    }
    if (final) this.save();
  }

  render() {
    this.revealTimelineTime = null;
    this.dialog.replaceChildren();
    this.posX = this.posZ = this.posY = null;
    this.propX = this.propY = this.propZ = null;
    const sc = this.scene();
    if (!sc) return;
    sc.actors ??= [];
    sc.props ??= [];
    sc.dialogue ??= [];
    sc.lightingCues ??= [];
    sc.lighting ??= { mode: 'full', ambient: 1, color: '#ffe8c4', spots: [] };
    sc.lighting.spots ??= [];
    sc.music ??= {};
    if (this.selectedAction && !(this.selectedActorDef?.actions ?? []).includes(this.selectedAction)) {
      this.selectedAction = null;
    }

    // Header
    const header = el('div', null, 've-header');
    const titleWrap = el('div', null, 've-title-wrap');
    titleWrap.append(el('span', 'Casting couch', 've-kicker'));
    const titleInput = el('input');
    titleInput.type = 'text';
    titleInput.className = 've-title-input';
    titleInput.value = this.draft.title ?? 'Untitled Show';
    titleInput.setAttribute('aria-label', 'Show title');
    titleInput.addEventListener('input', () => { this.draft.title = titleInput.value; this.save(); });
    titleWrap.append(titleInput);
    header.append(titleWrap);
    header.append(btn('✕', 've-btn ve-icon ve-close', () => this.close()));
    header.querySelector('.ve-close').title = 'Close editor (Esc)';
    this.dialog.append(header);

    const status = el('div', null, 've-status');
    status.setAttribute('role', 'status');
    status.textContent = this.statusMessage;
    status.classList.toggle('ve-error', this.statusIsError);
    status.hidden = !this.statusMessage;
    this.statusEl = status;
    this.syncTimeline(this.timelineTime);
    this.dialog.append(status);

    // Scene bar
    const sceneBar = el('div', null, 've-scenebar');
    const row1 = el('div', null, 've-row');
    const sceneSel = el('select', null, 've-scene-select');
    sceneSel.setAttribute('aria-label', 'Scene');
    for (let i = 0; i < this.draft.scenes.length; i++) {
      const option = el('option', `${i + 1}. ${this.draft.scenes[i].name || 'Scene'}`);
      option.value = String(i);
      sceneSel.append(option);
    }
    sceneSel.value = String(this.sceneIndex);
    sceneSel.addEventListener('change', () => {
      this.sceneIndex = clamp(Number(sceneSel.value), 0, this.draft.scenes.length - 1);
      this.selectedActorDef = this.scene().actors?.[0] ?? null;
      this.selectedPropDef = null;
      this.dialogueEditing = null;
      this.timelineTime = 0;
      this.save();
      this.applyStage();
      this.render();
    });
    row1.append(sceneSel);
    row1.append(btn('+ Scene', 've-btn ve-small', () => {
      this.draft.scenes.push(blankScene());
      this.sceneIndex = this.draft.scenes.length - 1;
      this.selectedActorDef = null;
      this.selectedPropDef = null;
      this.dialogueEditing = null;
      this.timelineTime = 0;
      this.save();
      this.applyStage();
      this.render();
    }));
    const moveScene = (dir) => {
      const from = this.sceneIndex;
      const to = from + dir;
      if (to < 0 || to >= this.draft.scenes.length) return;
      [this.draft.scenes[from], this.draft.scenes[to]] = [this.draft.scenes[to], this.draft.scenes[from]];
      this.sceneIndex = to;
      this.save();
      this.applyStage();
      this.render();
    };
    const up = btn('↑', 've-btn ve-icon', () => moveScene(-1)); up.title = 'Move scene earlier';
    const down = btn('↓', 've-btn ve-icon', () => moveScene(1)); down.title = 'Move scene later';
    up.disabled = this.sceneIndex === 0;
    down.disabled = this.sceneIndex >= this.draft.scenes.length - 1;
    row1.append(up, down);
    const delScene = btn('Remove', 've-btn ve-small ve-danger', () => {
      if (this.draft.scenes.length <= 1) return;
      this.draft.scenes.splice(this.sceneIndex, 1);
      this.sceneIndex = clamp(this.sceneIndex, 0, this.draft.scenes.length - 1);
      this.selectedActorDef = this.scene().actors?.[0] ?? null;
      this.selectedPropDef = null;
      this.dialogueEditing = null;
      this.save();
      this.applyStage();
      this.render();
    });
    delScene.disabled = this.draft.scenes.length <= 1;
    row1.append(delScene);
    sceneBar.append(row1);

    const row2 = el('div', null, 've-row ve-fields');
    const nameField = el('label', null, 've-inline-field ve-name');
    nameField.append(el('span', 'Name'));
    const nameInput = el('input');
    nameInput.type = 'text'; nameInput.value = sc.name ?? '';
    nameInput.addEventListener('input', () => {
      sc.name = nameInput.value;
      const option = sceneSel.options[this.sceneIndex];
      if (option) option.textContent = `${this.sceneIndex + 1}. ${sc.name || 'Scene'}`;
      this.save();
    });
    nameField.append(nameInput);
    row2.append(nameField);

    const sceneryField = el('label', null, 've-inline-field');
    sceneryField.append(el('span', 'Scenery'));
    const scenerySel = el('select');
    for (const preset of SCENERY_PRESETS) {
      const option = el('option', preset.name);
      option.value = preset.id;
      scenerySel.append(option);
    }
    if (!SCENERY_PRESETS.some(p => p.id === sc.scenery)) {
      const option = el('option', sc.scenery ?? 'empty');
      option.value = sc.scenery ?? 'empty';
      scenerySel.append(option);
    }
    scenerySel.value = sc.scenery ?? 'empty';
    scenerySel.addEventListener('change', () => {
      sc.scenery = scenerySel.value;
      this.save();
      this.applyStage();
    });
    sceneryField.append(scenerySel);
    row2.append(sceneryField);

    const cameraField = el('label', null, 've-inline-field');
    cameraField.append(el('span', 'Camera'));
    const cameraSel = el('select');
    for (const preset of CAMERA_PRESETS) {
      const option = el('option', preset.name);
      option.value = preset.id;
      cameraSel.append(option);
    }
    cameraSel.value = sc.camera ?? 'front';
    if (cameraSel.selectedIndex < 0) cameraSel.value = 'front';
    cameraSel.addEventListener('change', () => {
      sc.camera = cameraSel.value;
      this.save();
      this.applyStage();
    });
    cameraField.append(cameraSel);
    row2.append(cameraField);
    sceneBar.append(row2);
    this.dialog.append(sceneBar);

    // Cast strip
    const strip = el('div', null, 've-caststrip');
    strip.append(el('span', 'Cast', 've-strip-label'));
    const chips = el('div', null, 've-cast-chips');
    if (sc.actors.length === 0) {
      chips.append(el('span', 'No actors yet — add one in the Casting tab', 've-strip-empty'));
    }
    for (const actor of sc.actors) {
      const chip = btn(null, `ve-cast-chip${actor === this.selectedActorDef ? ' ve-active' : ''}`, () => this.selectActorDef(actor));
      chip.title = `${actor.name} · ${actor.character}`;
      chip.append(this.avatar(actor));
      chip.append(el('span', actor.name));
      chips.append(chip);
    }
    strip.append(chips);
    this.dialog.append(strip);

    // Tabs
    const tabBar = el('div', null, 've-tabs');
    const tabs = [
      { id: 'casting', label: 'Casting' },
      { id: 'choreography', label: 'Choreography' },
      { id: 'dialog', label: 'Dialogue' },
      { id: 'lighting', label: 'Lighting' },
      { id: 'music', label: 'Music' }
    ];
    for (const t of tabs) {
      tabBar.append(btn(t.label, `ve-tab${t.id === this.tab ? ' ve-active' : ''}`, () => {
        this.tab = t.id;
        this.render();
      }));
    }
    this.dialog.append(tabBar);

    // Content
    const content = el('div', null, 've-content');
    this.dialog.append(content);
    if (this.tab === 'casting') this.renderCastingTab(content);
    else if (this.tab === 'choreography') this.renderChoreographyTab(content);
    else if (this.tab === 'dialog') this.renderDialogTab(content);
    else if (this.tab === 'lighting') this.renderLightingTab(content);
    else if (this.tab === 'music') this.renderMusicTab(content);

    // Footer actions
    const footer = el('div', null, 've-footer');
    footer.append(btn(this.previewing ? '■ Stop' : '▶ Preview show', 've-btn ve-primary ve-preview', async () => {
      if (this.previewing) { this.stopPreview(); return; }
      try {
        this.prepareForExport();
        normalizeScript(this.draft);
        this.save();
        const ok = await this.options.preview(structuredClone(this.draft), this.sceneIndex, this.timelineTime, this.selectedActorDef?.name);
        if (ok !== false) { this.previewing = true; this.render(); }
        else this.setStatus('Could not preview the show. Check the script values.', true);
      } catch (error) {
        this.setStatus(error.message, true);
      }
    }));
    footer.append(btn('Export', 've-btn', () => this.exportJson()));
    footer.lastChild.title = 'Export show JSON';
    const importInput = el('input');
    importInput.type = 'file';
    importInput.accept = '.json,application/json';
    importInput.hidden = true;
    importInput.addEventListener('change', async () => {
      try {
        if (!importInput.files[0]) return;
        const imported = JSON.parse(await importInput.files[0].text());
        normalizeScript(imported);
        this.draft = imported;
        this.sceneIndex = 0;
        this.selectedActorDef = this.scene()?.actors?.[0] ?? null;
        this.selectedPropDef = null;
        this.dialogueEditing = null;
        this.timelineTime = 0;
        this.save();
        this.applyStage();
        this.render();
        this.setStatus('Imported show JSON.', false);
      } catch (error) {
        this.setStatus(error.message, true);
      }
      importInput.value = '';
    });
    footer.append(btn('Import', 've-btn', () => importInput.click()));
    footer.lastChild.title = 'Import show JSON';
    footer.append(importInput);
    footer.append(btn('Load stage', 've-btn ve-ghost', () => {
      this.fromCurrent();
      this.save();
      this.applyStage();
      this.render();
    }));
    footer.append(btn('New', 've-btn ve-ghost', () => {
      this.draft = blankShow();
      this.sceneIndex = 0;
      this.selectedActorDef = null;
      this.selectedPropDef = null;
      this.dialogueEditing = null;
      this.timelineTime = 0;
      this.tab = 'casting';
      this.save();
      this.applyStage();
      this.render();
    }));
    footer.lastChild.title = 'Start a blank show draft';
    this.dialog.append(footer);

    this.statusEl = status;
  }

  avatar(actor, large = false) {
    const initial = (actor.name || actor.character || '?').trim().charAt(0).toUpperCase() || '?';
    const node = el('span', initial, `ve-avatar${large ? ' ve-large' : ''}`);
    node.style.background = CHAR_COLORS[actor.character] ?? '#b58ad8';
    return node;
  }

  field(label, control) {
    const wrap = el('label', null, 've-field');
    wrap.append(el('span', label));
    wrap.append(control);
    return wrap;
  }

  numberInput(value, { step = 0.1, min = null, max = null, onInput, onChange } = {}) {
    const input = el('input');
    input.type = 'number';
    input.step = String(step);
    if (min != null) input.min = String(min);
    if (max != null) input.max = String(max);
    input.value = value ?? '';
    if (onInput) input.addEventListener('input', () => {
      const v = Number(input.value);
      if (Number.isFinite(v)) onInput(v);
    });
    if (onChange) input.addEventListener('change', () => {
      const v = Number(input.value);
      if (Number.isFinite(v)) onChange(v);
    });
    return input;
  }

  textInput(value, placeholder, onChange) {
    const input = el('input');
    input.type = 'text';
    input.value = value ?? '';
    if (placeholder) input.placeholder = placeholder;
    input.addEventListener('input', () => onChange(input.value));
    return input;
  }

  renderCastingTab(container) {
    const sc = this.scene();
    const actor = this.selectedActorDef && sc.actors.includes(this.selectedActorDef) ? this.selectedActorDef : null;
    if (actor !== this.selectedActorDef) this.selectedActorDef = actor;

    if (actor) {
      const panel = el('section', null, 've-panel');
      const head = el('div', null, 've-panel-head');
      head.append(this.avatar(actor, true));
      const nameWrap = el('div', null, 've-panel-title');
      nameWrap.append(el('h3', actor.name));
      nameWrap.append(el('span', `${actor.type === 'cutout' ? 'Cutout on a stick' : 'Marionette'} · ${actor.character}`, 've-sub'));
      head.append(nameWrap);
      head.append(btn('Remove', 've-btn ve-small ve-danger', () => {
        sc.actors.splice(sc.actors.indexOf(actor), 1);
        this.selectedActorDef = sc.actors[0] ?? null;
        this.save();
        this.applyStage();
        this.render();
      }));
      panel.append(head);

      const grid = el('div', null, 've-grid2');
      const charSel = el('select');
      const catalogEntries = [...ACTOR_CATALOG];
      if (!catalogEntries.some(e => e.character === actor.character)) {
        catalogEntries.push({ character: actor.character, name: actor.character, type: actor.type ?? 'marionette' });
      }
      for (const entry of catalogEntries) {
        const option = el('option', entry.name);
        option.value = entry.character;
        charSel.append(option);
      }
      charSel.value = actor.character;
      charSel.addEventListener('change', () => {
        const entry = ACTOR_CATALOG.find(e => e.character === charSel.value);
        actor.character = charSel.value;
        if (entry) {
          actor.type = entry.type ?? 'marionette';
          if (entry.headScale != null) actor.headScale = entry.headScale; else delete actor.headScale;
          if (entry.stickOnly) actor.stickOnly = true; else delete actor.stickOnly;
        }
        if (actor.type === 'cutout') {
          if (actor.y == null) actor.y = 2.95;
          if (actor.width == null) actor.width = 2.02;
        } else {
          delete actor.y;
          delete actor.width;
        }
        this.save();
        this.applyStage();
        this.render();
      });
      grid.append(this.field('Character', charSel));

      const offstage = el('label', null, 've-field ve-check');
      const offInput = el('input');
      offInput.type = 'checkbox';
      offInput.checked = Boolean(actor.startHidden);
      offInput.addEventListener('change', () => {
        actor.startHidden = offInput.checked;
        this.save();
        this.applyStage();
        this.render();
      });
      offstage.append(offInput, el('span', 'Starts offstage'));
      grid.append(offstage);
      panel.append(grid);

      const posGrid = el('div', null, 've-grid3');
      const xInput = this.numberInput(actor.x ?? 0, {
        onInput: (v) => {
          actor.x = v; this.save(); this.options.moveActor?.(actor.name, actor.x, actor.z ?? 0, actor.y);
        }
      });
      const zInput = this.numberInput(actor.z ?? 3, {
        onInput: (v) => {
          actor.z = v; this.save(); this.options.moveActor?.(actor.name, actor.x ?? 0, actor.z, actor.y);
        }
      });
      this.posX = xInput;
      this.posZ = zInput;
      posGrid.append(this.field('X across', xInput), this.field('Z depth', zInput));
      if (actor.type === 'cutout') {
        const yInput = this.numberInput(actor.y ?? 2.95, {
          onInput: (v) => {
            actor.y = v; this.save(); this.options.moveActor?.(actor.name, actor.x ?? 0, actor.z ?? 0, actor.y);
          }
        });
        this.posY = yInput;
        posGrid.append(this.field('Y height', yInput));
      } else {
        posGrid.append(el('div'));
      }
      panel.append(posGrid);
      panel.append(el('p', 'Click the actor on the stage and drag to reposition. The dashed box shows the selected actor.', 've-hint'));
      container.append(panel);
    } else {
      const panel = el('section', null, 've-panel');
      panel.append(el('p', sc.actors.length
        ? 'Select an actor in the Cast strip above, or click a puppet on the stage, to edit it.'
        : 'No cast in this scene yet. Add one from the catalogue below — it appears on the stage immediately.', 've-hint'));
      container.append(panel);
    }

    // Add actor
    const addPanel = el('section', null, 've-panel');
    addPanel.append(el('h4', 'Add actor'));
    const castGrid = el('div', null, 've-chip-grid');
    for (const entry of ACTOR_CATALOG) {
      castGrid.append(btn(`+ ${entry.name}`, 've-chip', () => {
        sc.actors ??= [];
        let name = entry.name;
        let i = 2;
        while (sc.actors.some(a => a.name === name)) name = `${entry.name} ${i++}`;
        const def = { ...entry, name, x: 0, z: 3, actions: [] };
        if (def.type === 'cutout') { def.y ??= 2.95; def.width ??= 2.02; }
        sc.actors.push(def);
        this.selectedActorDef = def;
        this.selectedPropDef = null;
        this.save();
        this.applyStage();
        this.render();
      }));
    }
    addPanel.append(castGrid);
    container.append(addPanel);

    // Props
    const propPanel = el('section', null, 've-panel');
    propPanel.append(el('h4', 'Props'));
    if (sc.props.length) {
      const list = el('div', null, 've-list');
      for (const prop of sc.props) {
        const row = el('div', null, `ve-list-row${prop === this.selectedPropDef ? ' ve-active' : ''}`);
        const label = btn(null, 've-list-main', () => {
          this.selectedPropDef = prop;
          this.selectedActorDef = null;
          this.options.selectProp?.(prop.name);
          this.save();
          this.render();
        });
        label.append(el('span', prop.name));
        label.append(el('span', prop.type, 've-sub'));
        row.append(label);
        row.append(btn('✕', 've-btn ve-small ve-danger', () => {
          sc.props.splice(sc.props.indexOf(prop), 1);
          if (this.selectedPropDef === prop) this.selectedPropDef = null;
          this.save();
          this.applyStage();
          this.render();
        }));
        list.append(row);
      }
      propPanel.append(list);
    } else {
      propPanel.append(el('p', 'No props in this scene yet.', 've-hint'));
    }
    const prop = this.selectedPropDef && sc.props.includes(this.selectedPropDef) ? this.selectedPropDef : null;
    if (prop) {
      const posGrid = el('div', null, 've-grid3');
      const px = this.numberInput(prop.x ?? 0, { onInput: (v) => { prop.x = v; this.save(); this.options.moveProp?.(prop.name, prop.x, prop.y ?? 0, prop.z ?? 3); } });
      const py = this.numberInput(prop.y ?? 0, { onInput: (v) => { prop.y = v; this.save(); this.options.moveProp?.(prop.name, prop.x ?? 0, prop.y, prop.z ?? 3); } });
      const pz = this.numberInput(prop.z ?? 3, { onInput: (v) => { prop.z = v; this.save(); this.options.moveProp?.(prop.name, prop.x ?? 0, prop.y ?? 0, prop.z); } });
      this.propX = px; this.propY = py; this.propZ = pz;
      posGrid.append(this.field('X', px), this.field('Y', py), this.field('Z', pz));
      propPanel.append(posGrid);
      propPanel.append(el('p', 'The selected prop can also be dragged on the stage.', 've-hint'));
    }
    const propGrid = el('div', null, 've-chip-grid');
    for (const type of PROP_CATALOG) {
      propGrid.append(btn(`+ ${type}`, 've-chip', () => {
        sc.props ??= [];
        let name = `${type} ${sc.props.length + 1}`;
        let i = sc.props.length + 2;
        while (sc.props.some(p => p.name === name)) name = `${type} ${i++}`;
        const def = { name, type, x: 0, y: 0, z: 3 };
        sc.props.push(def);
        this.selectedPropDef = def;
        this.selectedActorDef = null;
        this.save();
        this.applyStage();
        this.render();
      }));
    }
    propPanel.append(el('h4', 'Add prop'), propGrid);
    container.append(propPanel);
  }

  renderChoreographyTab(container) {
    const sc = this.scene();
    sc.duration = Math.max(1, num(sc.duration, 30));
    container.append(this.timelineElement(sc, { actorTracks: true, dialogueTrack: true }));

    const durField = el('label', null, 've-inline-field');
    durField.append(el('span', 'Scene duration (s)'));
    const durInput = this.numberInput(sc.duration, {
      step: 1, min: 1,
      onChange: (v) => { sc.duration = Math.max(1, v); this.save(); this.render(); }
    });
    durInput.style.width = '80px';
    durField.append(durInput);
    container.append(durField);

    const actor = this.selectedActorDef && sc.actors.includes(this.selectedActorDef) ? this.selectedActorDef : null;
    if (!actor) {
      const panel = el('section', null, 've-panel');
      panel.append(el('p', sc.actors.length
        ? 'Select an actor on the stage or in the Cast strip to add actions and cues.'
        : 'Add actors in the Casting tab first, then give them actions here.', 've-hint'));
      container.append(panel);
      return;
    }

    const panel = el('section', null, 've-panel');
    const head = el('div', null, 've-panel-head');
    head.append(this.avatar(actor));
    const nameWrap = el('div', null, 've-panel-title');
    nameWrap.append(el('h3', `Actions for ${actor.name}`));
    nameWrap.append(el('span', 'Scrub to set the start time, drag a cue’s right thumb to set duration, drag the body to move.', 've-sub'));
    head.append(nameWrap);
    head.append(btn(`+ New action at ${this.timelineTime.toFixed(1)}s`, 've-btn ve-small ve-new-action', () => {
      actor.actions ??= [];
      const action = { at: round2(this.timelineTime), duration: 3, action: 'wave' };
      actor.actions.push(action);
      this.selectedAction = action;
      this.timelineStart = Math.max(0, action.at - this.timelineSpan * 0.2);
      this.save();
      this.render();
    }));
    panel.append(head);

    if (!(actor.actions ?? []).length) {
      panel.append(el('p', 'No actions yet. Scrub the timeline, then add a new action.', 've-hint'));
    }
    for (const action of actor.actions ?? []) {
      const row = el('div', null, `ve-action-row${action === this.selectedAction ? ' ve-selected' : ''}`);
      row.actionDef = action;
      const top = el('div', null, 've-action-top');
      const actionSel = el('select');
      for (const name of SUPPORTED_ACTIONS) {
        const option = el('option', name);
        option.value = name;
        actionSel.append(option);
      }
      if (!SUPPORTED_ACTIONS.includes(action.action)) {
        const option = el('option', action.action ?? 'custom');
        option.value = action.action ?? '';
        actionSel.append(option);
      }
      actionSel.value = action.action;
      actionSel.addEventListener('change', () => { action.action = actionSel.value; this.selectedAction = action; this.save(); this.render(); });
      top.append(actionSel);
      const atInput = this.numberInput(action.at ?? 0, {
        onChange: (v) => { action.at = Math.max(0, v); this.selectedAction = action; this.save(); this.render(); }
      });
      atInput.title = 'Start time (s)';
      atInput.placeholder = 'at';
      const durInput = this.numberInput(action.duration ?? 3, {
        step: 0.5, min: 0.1,
        onChange: (v) => { this.actionResize(actor, action)(v); this.selectedAction = action; this.save(); this.render(); }
      });
      durInput.title = 'Duration (s)';
      durInput.placeholder = 'dur';
      const timeWrap = el('div', null, 've-action-times');
      timeWrap.append(this.field('At', atInput), this.field('Dur', durInput));
      top.append(timeWrap);
      top.append(btn('✕', 've-btn ve-small ve-danger', () => {
        actor.actions.splice(actor.actions.indexOf(action), 1);
        if (this.selectedAction === action) this.selectedAction = null;
        this.save();
        this.render();
      }));
      row.append(top);

      const opts = el('div', null, 've-action-opts');
      const propInput = this.textInput(action.prop, 'prop name', (v) => {
        if (v.trim()) action.prop = v.trim(); else delete action.prop;
        this.save();
      });
      const toInput = this.textInput(action.to, 'target actor', (v) => {
        if (v.trim()) action.to = v.trim(); else delete action.to;
        this.save();
      });
      const handSel = el('select');
      for (const h of ['', 'right', 'left']) {
        const option = el('option', h === '' ? 'Hand: default' : h === 'right' ? 'Right hand' : 'Left hand');
        option.value = h;
        handSel.append(option);
      }
      handSel.value = action.hand ?? '';
      handSel.addEventListener('change', () => {
        if (handSel.value) action.hand = handSel.value; else delete action.hand;
        this.save();
      });
      opts.append(this.field('Prop', propInput), this.field('To', toInput), this.field('Hand', handSel));
      row.append(opts);
      panel.append(row);
    }
    container.append(panel);
  }

  renderDialogTab(container) {
    const sc = this.scene();
    sc.duration = Math.max(1, num(sc.duration, 30));
    container.append(this.timelineElement(sc, { actorTracks: false, dialogueTrack: true }));

    if (this.dialogueEditing != null && !sc.dialogue[this.dialogueEditing]) this.dialogueEditing = null;
    if (this.dialogueEditing != null) {
      const index = this.dialogueEditing;
      const cue = sc.dialogue[index];
      const panel = el('section', null, 've-panel');
      const head = el('div', null, 've-panel-head');
      const titleWrap = el('div', null, 've-panel-title');
      titleWrap.append(el('h3', 'Dialogue card'));
      titleWrap.append(el('span', `Cue ${index + 1} of ${sc.dialogue.length}`, 've-sub'));
      head.append(titleWrap);
      head.append(btn('Done', 've-btn ve-small', () => {
        if (!String(cue.text ?? '').trim()) cue.text = '…';
        this.dialogueEditing = null;
        this.save();
        this.applyStage();
        this.render();
      }));
      head.append(btn('Delete', 've-btn ve-small ve-danger', () => {
        sc.dialogue.splice(index, 1);
        this.dialogueEditing = null;
        this.save();
        this.applyStage();
        this.render();
      }));
      panel.append(head);

      const actorName = this.dialogueActor(sc, cue);
      if (!String(cue.actor ?? '').trim()) cue.actor = actorName;
      const actorSel = el('select');
      for (const a of sc.actors) {
        const option = el('option', a.name);
        option.value = a.name;
        actorSel.append(option);
      }
      if (actorName && !sc.actors.some(a => a.name === actorName)) {
        const option = el('option', actorName);
        option.value = actorName;
        actorSel.append(option);
      }
      actorSel.value = actorName;
      actorSel.addEventListener('change', () => { cue.actor = actorSel.value; this.save(); });
      panel.append(this.field('Actor', actorSel));

      const textArea = el('textarea');
      textArea.placeholder = 'Type dialogue text…';
      textArea.value = cue.text ?? '';
      textArea.addEventListener('input', () => { cue.text = textArea.value; this.save(); });
      panel.append(this.field('Text', textArea));

      const timing = this.dialogueTiming(sc, cue);
      const setTiming = (key, value) => {
        const current = this.dialogueTiming(sc, cue);
        const at = key === 'at' ? Math.max(0, round2(value)) : current.at;
        const duration = key === 'duration' ? Math.max(0.5, round2(value)) : current.duration;
        if (cue.sungAt != null || cue.sungUntil != null) {
          delete cue.sungAt;
          delete cue.sungUntil;
        }
        cue.at = at;
        cue.duration = duration;
        this.save();
        this.render();
      };
      const grid = el('div', null, 've-grid2');
      const atInput = this.numberInput(round2(timing.at), { onChange: (v) => setTiming('at', v) });
      const durInput = this.numberInput(round2(timing.duration), {
        step: 0.5, min: 0.5,
        onChange: (v) => setTiming('duration', v)
      });
      grid.append(this.field('Start time (s)', atInput), this.field('Duration (s)', durInput));
      panel.append(grid);
      if (timing.synced) {
        panel.append(el('p', `Music-synced line: shown at scene time (includes music start +${num(sc.music?.at, 0).toFixed(1)}s). Editing its timing converts it to plain scene timing.`, 've-hint'));
      }
      container.append(panel);
      if (this.focusDialogueText) {
        this.focusDialogueText = false;
        setTimeout(() => textArea.focus(), 0);
      }
      return;
    }

    const panel = el('section', null, 've-panel');
    panel.append(el('h3', 'Dialogue cards'));
    panel.append(el('p', sc.actors.length
      ? 'Click a card on the Dialogue track to edit it, or add a card at the current scrub time.'
      : 'Add an actor in the Casting tab before writing dialogue.', 've-hint'));
    const add = btn(`+ Add dialogue card at ${this.timelineTime.toFixed(1)}s`, 've-btn ve-add-dialogue', () => {
      if (!sc.actors.length) { this.setStatus('Add an actor in the Casting tab first.', true); return; }
      sc.dialogue.push({
        actor: sc.actors[0].name,
        at: round2(this.timelineTime),
        duration: 3,
        text: ''
      });
      this.dialogueEditing = sc.dialogue.length - 1;
      this.focusDialogueText = true;
      this.save();
      this.render();
    });
    add.disabled = sc.actors.length === 0;
    panel.append(add);
    container.append(panel);
  }

  renderLightingTab(container) {
    const sc = this.scene();
    const lighting = sc.lighting;
    const panel = el('section', null, 've-panel');
    panel.append(el('h3', 'Stage lighting'));

    const grid = el('div', null, 've-grid2');
    const modeSel = el('select');
    for (const mode of ['full', 'spots', 'blackout']) {
      const option = el('option', mode === 'full' ? 'Full wash' : mode === 'spots' ? 'Spots' : 'Blackout');
      option.value = mode;
      modeSel.append(option);
    }
    modeSel.value = lighting.mode ?? 'full';
    modeSel.addEventListener('change', () => {
      lighting.mode = modeSel.value;
      if (lighting.mode === 'blackout') lighting.ambient = 0;
      this.save();
      const result = this.options.applyLighting?.(lighting);
      if (result && result.ok === false) this.setStatus(result.error, true);
      this.render();
    });
    grid.append(this.field('Mode', modeSel));

    const ambWrap = el('label', null, 've-field');
    ambWrap.append(el('span', 'Wash (ambient)'));
    const ambRow = el('div', null, 've-range-row');
    const ambInput = el('input');
    ambInput.type = 'range'; ambInput.min = '0'; ambInput.max = '1'; ambInput.step = '0.01';
    ambInput.value = String(lighting.ambient ?? 1);
    const ambValue = el('span', Math.round((lighting.ambient ?? 1) * 100) + '%', 've-value');
    ambInput.addEventListener('input', () => {
      lighting.ambient = Number(ambInput.value);
      ambValue.textContent = Math.round(lighting.ambient * 100) + '%';
      this.save();
      this.options.applyLighting?.(lighting);
    });
    ambRow.append(ambInput, ambValue);
    ambWrap.append(ambRow);
    grid.append(ambWrap);

    const colWrap = el('label', null, 've-field');
    colWrap.append(el('span', 'Wash colour'));
    const colInput = el('input');
    colInput.type = 'color';
    colInput.value = lighting.color ?? '#ffe8c4';
    colInput.addEventListener('input', () => {
      lighting.color = colInput.value;
      this.save();
      this.options.applyLighting?.(lighting);
    });
    colWrap.append(colInput);
    grid.append(colWrap);
    panel.append(grid);

    panel.append(el('h4', 'Actor spots'));
    const spotGrid = el('div', null, 've-lighting-grid');
    if (!sc.actors.length) spotGrid.append(el('p', 'No actors in this scene.', 've-hint'));
    for (const actor of sc.actors) {
      const index = lighting.spots.findIndex(s => s.actor === actor.name);
      const active = index >= 0;
      const spotBtn = btn(null, `ve-light-btn${active ? ' ve-active' : ''}`, () => {
        if (active) lighting.spots.splice(index, 1);
        else {
          lighting.mode = 'spots';
          lighting.spots.push({ actor: actor.name, radius: 2, intensity: 1, color: lighting.color ?? '#ffe8c4' });
        }
        this.save();
        const result = this.options.applyLighting?.(lighting);
        if (result && result.ok === false) this.setStatus(result.error, true);
        this.render();
      });
      spotBtn.append(this.avatar(actor));
      spotBtn.append(el('span', actor.name));
      spotGrid.append(spotBtn);
    }
    panel.append(spotGrid);
    container.append(panel);

    const cuePanel = el('section', null, 've-panel');
    cuePanel.append(el('h3', 'Lighting cues'));
    cuePanel.append(btn(`+ Add cue at ${this.timelineTime.toFixed(1)}s`, 've-btn ve-small', () => {
      sc.lightingCues.push({
        at: round2(this.timelineTime), duration: 1, mode: 'full',
        color: lighting.color ?? '#ffe8c4', ambient: 0.6
      });
      this.save();
      this.render();
    }));
    for (const cue of sc.lightingCues) {
      const row = el('div', null, 've-cue-card');
      const top = el('div', null, 've-cue-top');
      const modeSel = el('select');
      for (const mode of ['full', 'spots', 'blackout', 'flash']) {
        const option = el('option', mode);
        option.value = mode;
        modeSel.append(option);
      }
      modeSel.value = cue.mode ?? 'full';
      modeSel.addEventListener('change', () => { cue.mode = modeSel.value; this.save(); });
      top.append(modeSel);
      const atInput = this.numberInput(cue.at ?? 0, { onChange: (v) => { cue.at = Math.max(0, v); this.save(); this.render(); } });
      atInput.title = 'Start time (s)';
      const durInput = this.numberInput(cue.duration ?? 1, { step: 0.5, min: 0, onChange: (v) => { cue.duration = Math.max(0, v); this.save(); } });
      durInput.title = 'Transition duration (s)';
      top.append(atInput, durInput);
      const colInput = el('input');
      colInput.type = 'color';
      colInput.value = cue.color ?? '#ffe8c4';
      colInput.addEventListener('input', () => { cue.color = colInput.value; this.save(); });
      top.append(colInput);
      top.append(btn('✕', 've-btn ve-small ve-danger', () => {
        sc.lightingCues.splice(sc.lightingCues.indexOf(cue), 1);
        this.save();
        this.render();
      }));
      row.append(top);
      const ambInput = this.numberInput(cue.ambient ?? 0.6, {
        step: 0.05, min: 0, max: 1,
        onChange: (v) => { cue.ambient = clamp(v, 0, 1); this.save(); }
      });
      row.append(this.field('Ambient', ambInput));
      cuePanel.append(row);
    }
    if (!sc.lightingCues.length) cuePanel.append(el('p', 'No cues yet. Lighting cues change the wash mid-scene.', 've-hint'));
    container.append(cuePanel);
  }

  renderMusicTab(container) {
    const sc = this.scene();
    const music = sc.music;
    const panel = el('section', null, 've-panel');
    panel.append(el('h3', 'Scene music'));
    panel.append(el('p', 'Music starts when the scene reaches the start time. Preview the show to hear it.', 've-hint'));

    const srcInput = this.textInput(music.src, 'assets/song.mp3', (v) => {
      if (v.trim()) music.src = v.trim(); else delete music.src;
      this.save();
    });
    panel.append(this.field('MP3 URL', srcInput));
    const picks = el('div', null, 've-chip-grid');
    for (const src of ['assets/valerie.mp3', 'assets/starwars.mp3', 'assets/rocketman.mp3', 'assets/muppets.mp3', 'assets/billyjean.mp3', 'assets/madonna.mp3']) {
      picks.append(btn(src.replace('assets/', ''), `ve-chip${music.src === src ? ' ve-active' : ''}`, () => {
        music.src = src;
        this.save();
        this.render();
      }));
    }
    picks.append(btn('Clear', 've-chip', () => {
      delete music.src;
      this.save();
      this.render();
    }));
    panel.append(picks);

    const grid = el('div', null, 've-grid2');
    const atInput = this.numberInput(music.at ?? 0, {
      onChange: (v) => { music.at = Math.max(0, v); this.save(); }
    });
    grid.append(this.field('Starts at (s)', atInput));

    const volWrap = el('label', null, 've-field');
    volWrap.append(el('span', 'Volume'));
    const volRow = el('div', null, 've-range-row');
    const volInput = el('input');
    volInput.type = 'range'; volInput.min = '0'; volInput.max = '1'; volInput.step = '0.05';
    volInput.value = String(music.volume ?? 0.5);
    const volValue = el('span', Math.round((music.volume ?? 0.5) * 100) + '%', 've-value');
    volInput.addEventListener('input', () => {
      music.volume = Number(volInput.value);
      volValue.textContent = Math.round(music.volume * 100) + '%';
      this.save();
    });
    volRow.append(volInput, volValue);
    volWrap.append(volRow);
    grid.append(volWrap);
    panel.append(grid);

    for (const [key, label] of [['sync', 'Follow audio clock'], ['loop', 'Loop music']]) {
      const check = el('label', null, 've-field ve-check');
      const input = el('input');
      input.type = 'checkbox';
      input.checked = Boolean(music[key]);
      input.addEventListener('change', () => { music[key] = input.checked; this.save(); });
      check.append(input, el('span', label));
      panel.append(check);
    }
    container.append(panel);
  }

  timelineElement(sc, { actorTracks = true, dialogueTrack = true } = {}) {
    const maxTime = Math.max(1, num(sc.duration, 30));
    const span = Math.min(maxTime, this.timelineSpan);
    const zoom = maxTime / span;
    const wrap = el('div', null, 've-timeline');
    const scrubWrap = el('div', null, 've-scrub-wrap');
    const head = el('div', null, 've-scrub-head');
    head.append(el('span', 'Timeline', 've-strip-label'));
    const headMeta = el('div', null, 've-scrub-meta');
    const resizeInfo = el('span', '', 've-resize-info');
    const timeLabel = el('span', `${Math.max(0, Math.min(maxTime, this.timelineTime)).toFixed(1)}s`, 've-time');
    headMeta.append(resizeInfo, timeLabel);
    head.append(headMeta);
    scrubWrap.append(head);
    const scrubBar = el('div', null, 've-scrub-bar');
    const playhead = el('div', null, 've-playhead');
    scrubBar.append(playhead);
    scrubWrap.append(scrubBar);
    wrap.append(scrubWrap);

    const syncHead = () => {
      this.timelineTime = Math.max(0, Math.min(maxTime, this.timelineTime));
      const pct = (this.timelineTime / maxTime) * 100;
      playhead.style.left = `${pct}%`;
      timeLabel.textContent = `${this.timelineTime.toFixed(1)}s`;
      this.syncTimeline(this.timelineTime);
    };
    syncHead();
    scrubBar.title = 'Drag to scrub the stage';

    let scrubbing = false;
    const seekTo = (time) => {
      if (this.previewing) {
        this.previewing = false;
        this.options.stopPreview?.(this.draft, this.sceneIndex, time, this.selectedActorDef?.name);
        const preview = this.dialog.querySelector('.ve-preview');
        if (preview) preview.textContent = '▶ Preview show';
      }
      this.timelineTime = Math.max(0, Math.min(maxTime, time));
      syncHead();
      this.options.seek?.(this.timelineTime);
    };
    const setFromPointer = (event) => {
      const rect = scrubBar.getBoundingClientRect();
      if (!rect.width) return;
      const u = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      seekTo(u * maxTime);
    };
    scrubBar.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      scrubbing = true;
      try { scrubBar.setPointerCapture?.(event.pointerId); } catch {}
      setFromPointer(event);
    });
    scrubBar.addEventListener('pointermove', (event) => { if (scrubbing) setFromPointer(event); });
    const stopScrub = (event) => {
      scrubbing = false;
      try { scrubBar.releasePointerCapture?.(event.pointerId); } catch {}
    };
    scrubBar.addEventListener('pointerup', stopScrub);
    scrubBar.addEventListener('pointercancel', stopScrub);

    const zoomBar = el('div', null, 've-timeline-zoom');
    zoomBar.append(el('span', 'Scroll to pan · drag the right grip to resize', 've-hint'));
    const zoomOut = btn('−', 've-btn ve-small', () => {
      this.timelineSpan = Math.min(maxTime, span * 2);
      this.render();
    });
    zoomOut.title = 'Zoom out';
    zoomOut.disabled = span >= maxTime;
    const zoomIn = btn('+', 've-btn ve-small', () => {
      this.timelineSpan = Math.max(2, span / 2);
      this.render();
    });
    zoomIn.title = 'Zoom in';
    zoomIn.disabled = span <= 2;
    zoomBar.append(zoomOut, el('span', `${span.toFixed(span < 10 ? 1 : 0)}s view`, 've-time'), zoomIn);
    wrap.append(zoomBar);
    const viewport = el('div', null, 've-timeline-viewport');
    const content = el('div', null, 've-timeline-content');
    content.style.width = `calc(${zoom * 100}% - ${88 * (zoom - 1)}px)`;
    viewport.append(content);
    wrap.append(viewport);
    const scale = el('div', null, 've-scale');
    const ticks = Math.ceil(maxTime / (span / 4));
    for (let i = 0; i <= ticks; i++) {
      const time = Math.min(maxTime, i * span / 4);
      const tick = el('span', `${time.toFixed(span < 10 ? 1 : 0)}s`);
      tick.style.left = `calc(88px + (100% - 88px) * ${time / maxTime})`;
      scale.append(tick);
    }
    content.append(scale);

    const tracks = el('div', null, 've-tracks');
    content.append(tracks);
    content.append(el('div', null, 've-track-playhead'));
    viewport.addEventListener('scroll', () => {
      const width = content.getBoundingClientRect().width - 88;
      if (width > 0) this.timelineStart = viewport.scrollLeft / width * maxTime;
    });
    const reveal = time => {
      const width = content.getBoundingClientRect().width - 88;
      if (width <= 0 || !viewport.clientWidth) return;
      const x = time / maxTime * width;
      const visibleWidth = viewport.clientWidth - 88;
      if (x < viewport.scrollLeft || x > viewport.scrollLeft + visibleWidth) {
        viewport.scrollLeft = Math.max(0, x - visibleWidth * 0.2);
      }
    };
    this.revealTimelineTime = reveal;
    requestAnimationFrame(() => {
      if (!viewport.isConnected) return;
      const width = content.getBoundingClientRect().width - 88;
      viewport.scrollLeft = this.timelineStart / maxTime * width;
      reveal(this.timelineTime);
    });

    if (actorTracks) {
      for (const actor of sc.actors ?? []) {
        const track = el('div', null, 've-track');
        const label = btn(null, `ve-track-label${actor === this.selectedActorDef ? ' ve-active' : ''}`, () => this.selectActorDef(actor));
        label.title = `Select ${actor.name}`;
        label.append(el('span', actor.name));
        track.append(label);
        const lane = el('div', null, 've-track-lane');
        track.append(lane);
        for (const action of actor.actions ?? []) {
          const cue = el('div', null, `ve-timeline-cue ve-action-cue${action === this.selectedAction ? ' ve-selected' : ''}`);
          const at = Math.max(0, num(action.at, 0));
          const duration = Math.max(0.1, num(action.duration, 1));
          cue.style.left = `${clamp((at / maxTime) * 100, 0, 100)}%`;
          cue.style.width = `${(duration / maxTime) * 100}%`;
          cue.title = `${action.action} · ${at.toFixed(1)}s +${duration.toFixed(1)}s`;
          cue.actionDef = action;
          const label = el('span', action.action, 've-cue-label');
          const thumb = el('span', null, 've-cue-thumb');
          thumb.title = 'Drag to resize duration';
          cue.append(label, thumb);
          lane.append(cue);
          this.bindActionCueDrag(cue, actor, action, lane, maxTime, resizeInfo);
          this.bindActionCueResize(thumb, cue, actor, action, lane, maxTime, resizeInfo);
        }
        if (!(actor.actions ?? []).length) lane.append(el('span', 'No cues', 've-lane-empty'));
        tracks.append(track);
      }
      if (!(sc.actors ?? []).length) {
        const empty = el('div', null, 've-track');
        empty.append(el('div', null, 've-lane-empty', 'Add actors in the Casting tab to give them actions.'));
        tracks.append(empty);
      }
    }

    if (dialogueTrack) {
      const track = el('div', null, 've-track');
      track.append(el('div', null, 've-track-label ve-static', 'Dialogue'));
      const lane = el('div', null, 've-track-lane');
      track.append(lane);
      for (let i = 0; i < (sc.dialogue ?? []).length; i++) {
        const cue = sc.dialogue[i];
        const node = el('div', null, 've-timeline-cue ve-dialogue-cue');
        const { at, duration } = this.dialogueTiming(sc, cue);
        const actorName = this.dialogueActor(sc, cue);
        const pct = (duration / maxTime) * 100;
        node.style.left = `${clamp((at / maxTime) * 100, 0, 100)}%`;
        node.style.width = `${Math.max(1.2, pct)}%`;
        node.title = `${actorName}: "${cue.text ?? ''}" · ${at.toFixed(1)}s +${duration.toFixed(1)}s`;
        node.textContent = pct >= 5 ? (cue.text ? `“${cue.text}”` : '(empty)') : '';
        if (this.dialogueEditing === i) node.classList.add('ve-selected');
        node.addEventListener('click', () => {
          this.dialogueEditing = i;
          this.timelineTime = at;
          this.options.seek?.(at);
          this.tab = 'dialog';
          this.render();
        });
        lane.append(node);
      }
      if (!(sc.dialogue ?? []).length) lane.append(el('span', 'No dialogue yet', 've-lane-empty'));
      tracks.append(track);
    }

    return wrap;
  }

  bindActionCueDrag(cueEl, actor, action, lane, maxTime, resizeInfo = null) {
    cueEl.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const startX = event.clientX;
      const startAt = Math.max(0, num(action.at, 0));
      const startDur = Math.max(0.1, num(action.duration, 1));
      const resize = this.actionResize(actor, action);
      const laneWidth = lane.clientWidth || 300;
      let moved = false;
      try { cueEl.setPointerCapture?.(event.pointerId); } catch {}

      const move = (ev) => {
        const dx = ev.clientX - startX;
        if (!moved && Math.abs(dx) < 3) return;
        moved = true;
        const dt = (dx / laneWidth) * maxTime;
        if (ev.shiftKey) {
          resize(startDur + dt);
          cueEl.style.width = `${(action.duration / maxTime) * 100}%`;
        } else {
          resize(startDur);
          action.at = Math.max(0, round2(startAt + dt));
          cueEl.style.left = `${clamp((action.at / maxTime) * 100, 0, 100)}%`;
        }
        cueEl.title = `${action.action} · ${num(action.at, 0).toFixed(1)}s +${num(action.duration, 1).toFixed(1)}s`;
        this.syncActionControls(action);
        if (ev.shiftKey && resizeInfo) {
          const at = Math.max(0, num(action.at, 0)), duration = num(action.duration, 1);
          resizeInfo.textContent = `${at.toFixed(1)}s → ${(at + duration).toFixed(1)}s (${duration.toFixed(1)}s)`;
        }
      };
      const finish = () => {
        cueEl.removeEventListener('pointermove', move);
        cueEl.removeEventListener('pointerup', finish);
        cueEl.removeEventListener('pointercancel', finish);
        if (resizeInfo) resizeInfo.textContent = '';
        if (moved) {
          this.selectedAction = action;
          this.save();
          this.syncActionControls(action);
        } else {
          this.selectedAction = action;
          this.timelineTime = Math.max(0, num(action.at, 0));
          this.options.seek?.(this.timelineTime);
          this.selectActorDef(actor);
        }
      };
      cueEl.addEventListener('pointermove', move);
      cueEl.addEventListener('pointerup', finish);
      cueEl.addEventListener('pointercancel', finish);
    });
  }

  bindActionCueResize(thumbEl, cueEl, actor, action, lane, maxTime, resizeInfo = null) {
    thumbEl.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const startX = event.clientX;
      const startDur = Math.max(0.1, num(action.duration, 1));
      const resize = this.actionResize(actor, action);
      const laneWidth = lane.clientWidth || 300;
      let moved = false;
      try { thumbEl.setPointerCapture?.(event.pointerId); } catch {}

      const move = (ev) => {
        const dx = ev.clientX - startX;
        if (!moved && Math.abs(dx) < 2) return;
        moved = true;
        const duration = Math.max(0.1, round2(startDur + (dx / laneWidth) * maxTime));
        resize(duration);
        cueEl.style.width = `${(duration / maxTime) * 100}%`;
        const at = Math.max(0, num(action.at, 0));
        cueEl.title = `${action.action} · ${at.toFixed(1)}s +${duration.toFixed(1)}s`;
        thumbEl.title = `Duration ${duration.toFixed(1)}s — drag to resize`;
        this.syncActionControls(action);
        if (resizeInfo) resizeInfo.textContent = `${at.toFixed(1)}s → ${(at + duration).toFixed(1)}s (${duration.toFixed(1)}s)`;
      };
      const finish = () => {
        thumbEl.removeEventListener('pointermove', move);
        thumbEl.removeEventListener('pointerup', finish);
        thumbEl.removeEventListener('pointercancel', finish);
        if (resizeInfo) resizeInfo.textContent = '';
        this.selectedAction = action;
        this.save();
        this.syncActionControls(action);
      };
      thumbEl.addEventListener('pointermove', move);
      thumbEl.addEventListener('pointerup', finish);
      thumbEl.addEventListener('pointercancel', finish);
    });
  }

  syncActionControls(action) {
    for (const cue of this.dialog.querySelectorAll('.ve-action-cue')) {
      cue.classList.toggle('ve-selected', cue.actionDef === action);
      const def = cue.actionDef;
      const maxTime = Math.max(1, num(this.scene().duration, 30));
      cue.style.left = `${clamp(num(def.at, 0) / maxTime * 100, 0, 100)}%`;
      cue.style.width = `${num(def.duration, 1) / maxTime * 100}%`;
      cue.title = `${def.action} · ${num(def.at, 0).toFixed(1)}s +${num(def.duration, 1).toFixed(1)}s`;
    }
    for (const row of this.dialog.querySelectorAll('.ve-action-row')) {
      row.classList.toggle('ve-selected', row.actionDef === action);
      const inputs = row.querySelectorAll('.ve-action-times input');
      inputs[0].value = row.actionDef.at;
      inputs[1].value = row.actionDef.duration;
    }
    this.highlightTimelineTime();
  }

  actionResize(actor, action) {
    const duration = Math.max(0.1, num(action.duration, 1));
    const end = num(action.at, 0) + duration;
    const following = (actor.actions ?? [])
      .filter(next => next !== action && num(next.at, 0) >= end - 0.000001)
      .map(next => ({ action: next, at: num(next.at, 0) }));
    // Always use the original times so repeated pointer moves cannot compound the shift.
    return value => {
      action.duration = Math.max(0.1, round2(value));
      const delta = action.duration - duration;
      for (const next of following) next.action.at = round2(next.at + delta);
    };
  }

  exportJson() {
    try {
      this.prepareForExport();
      normalizeScript(this.draft);
      const json = JSON.stringify(this.draft, null, 2);
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const link = el('a');
      link.href = url;
      link.download = `${String(this.draft.title ?? 'show').replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'show'}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.setStatus('Exported show JSON.');
    } catch (error) {
      this.setStatus(error.message, true);
    }
  }
}
