const NOTES = [0, 7, 12, 10, 7, 3, 5, 7, 0, 3, 7, 12, 14, 10, 7, 5];
export const SOUND_EFFECTS = ['saberIgnite', 'saberHum', 'saberClash', 'saberSwing', 'blaster', 'vaderBreath', 'chewbacca', 'door', 'applause'];

export function normalizeSound(raw) {
  const cue = { ...raw, at: Number(raw.at ?? 0), volume: Number(raw.volume ?? 0.5), duration: Number(raw.duration ?? 0.6) };
  if ((!raw.src && !SOUND_EFFECTS.includes(raw.effect)) || ![cue.at, cue.volume, cue.duration].every(Number.isFinite) || cue.at < 0 || cue.volume < 0 || cue.volume > 1 || cue.duration <= 0) throw new Error('Invalid sound cue.');
  return cue;
}

export class TheatreSound {
  constructor() {
    this.context = null; this.enabled = false; this.paused = false;
    this.music = null; this.clock = 0; this.nextBeat = 0; this.beat = 0;
    this.voices = new Set(); this.files = new Set(); this.volume = 0.55;
    this.effectCount = 0; this.musicNotes = 0;
    this.musicFile = null; this.overrideSrc = null;
    this.buffers = new Map(); this.bufferSource = null; this.bufferOffset = 0;
  }
  async enable() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.context ??= new AudioContextClass();
    if (!this.master) { this.master = this.context.createGain(); this.master.gain.value = this.volume; this.master.connect(this.context.destination); }
    this.enabled = true;
    this.master.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.03);
    const resume = this.context.resume();
    // Resume is invoked directly in the tap handler, before any asynchronous work.
    await resume;
    if (this.context.state !== 'running') { this.onUnlockNeeded?.(); return; }
    this.onUnlocked?.();
    if (this.music?.src && !this.musicFile && !this.paused) this.playMusicFile();
    for (const file of this.files) { file.muted = false; if (!this.paused && !file.ended) file.play().catch(() => {}); }
  }
  mute(value) {
    this.enabled = !value;
    if (this.master) this.master.gain.setTargetAtTime(value ? 0 : this.volume, this.context.currentTime, 0.03);
    for (const file of this.files) file.muted = value;
  }
  stop() {
    this.stopBuffer();
    for (const voice of this.voices) { try { voice.stop(); } catch {} }
    this.voices.clear();
    for (const file of this.files) { file.onErrorActive = false; file.pause(); file.removeAttribute('src'); file.load(); }
    this.files.clear(); this.music = null; this.musicFile = null; this.bufferEnded = false; this.playbackFailed = false;
  }
  setPaused(value) {
    if (value && this.bufferSource) {
      this.bufferOffset = this.getPlaybackTime();
      this.stopBuffer();
    }
    this.paused = value;
    if (this.context) {
      const operation = value ? this.context.suspend() : (this.enabled ? this.context.resume() : Promise.resolve());
      operation.then(() => { if (!this.paused && this.enabled && this.music?.src && !this.bufferSource) this.startBuffer(); }).catch(() => {});
    }
    for (const file of this.files) { if (value) file.pause(); else if (this.enabled) file.play().catch(() => {}); }
    if (!value && this.enabled && this.music?.src && !this.musicFile && !this.bufferSource) this.playMusicFile();
  }
  setMusic(spec) {
    this.stop(); this.music = this.overrideSrc ? { ...spec, src: this.overrideSrc, loop: false } : spec; this.clock = 0; this.bufferOffset = 0; this.nextBeat = 0; this.beat = 0;
    this.setPaused(false);
  }
  replaceTrack(spec, clock, paused) {
    this.setMusic(spec); this.clock = clock; this.setPaused(Boolean(paused));
    this.bufferOffset = clock;
    if (this.musicFile) this.seekMusic();
  }
  seekMusic() {
    const file = this.musicFile;
    if (!file || !Number.isFinite(file.duration)) return;
    file.currentTime = file.loop ? this.clock % file.duration : Math.min(this.clock, file.duration);
  }
  playMusicFile() {
    if (this.context) { this.startBuffer(); return; }
    this.musicFile = this.file(this.music.src, this.music.volume ?? 0.35, this.music.loop !== false, true);
    this.musicFile.addEventListener('loadedmetadata', () => this.seekMusic(), { once: true });
  }
  async prepare(src) {
    if (!src || !this.context) return null;
    if (!this.buffers.has(src)) this.buffers.set(src, fetch(src).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.arrayBuffer();
    }).then(data => this.context.decodeAudioData(data)).catch(error => { this.buffers.delete(src); throw error; }));
    return this.buffers.get(src);
  }
  stopBuffer() {
    if (this.bufferSource) { this.bufferSource.onended = null; try { this.bufferSource.stop(); } catch {} this.bufferSource.disconnect(); }
    this.bufferSource = null;
  }
  async startBuffer() {
    const spec = this.music;
    if (!spec?.src || this.bufferSource) return;
    try {
      const buffer = await this.prepare(spec.src);
      if (this.music !== spec || this.paused || !this.enabled || this.bufferSource) return;
      if (this.context.state !== 'running') { this.onUnlockNeeded?.(); return; }
      const source = this.context.createBufferSource(), gain = this.context.createGain();
      source.buffer = buffer; source.loop = spec.loop !== false; gain.gain.value = spec.volume ?? 0.35;
      source.connect(gain); gain.connect(this.master);
      this.bufferOffset = Math.min(this.clock, buffer.duration);
      this.bufferStartedAt = this.context.currentTime;
      this.bufferDuration = buffer.duration;
      this.bufferEnded = false; this.bufferSource = source;
      source.onended = () => { if (this.bufferSource === source) { this.bufferEnded = true; this.bufferOffset = buffer.duration; this.bufferSource = null; } gain.disconnect(); };
      source.start(0, source.loop ? this.bufferOffset % buffer.duration : this.bufferOffset);
      this.onUnlocked?.();
    } catch (error) { if (this.music === spec) this.playbackFailed = true; this.onFileError?.(`Could not load soundtrack: ${error.message}`); }
  }
  getPlaybackTime() {
    if (this.bufferSource) {
      const time = this.bufferOffset + this.context.currentTime - this.bufferStartedAt;
      return this.bufferSource.loop ? time % this.bufferDuration : Math.min(time, this.bufferDuration);
    }
    return this.musicFile?.currentTime ?? this.bufferOffset;
  }
  get hasPlaybackClock() { return !this.playbackFailed && Boolean(this.bufferSource || this.musicFile || (this.music?.src && this.enabled && this.context)); }
  get playbackEnded() { return this.bufferEnded || this.musicFile?.ended; }
  setVolume(value) {
    this.volume = value;
    if (this.master) this.master.gain.setTargetAtTime(this.enabled ? value : 0, this.context.currentTime, 0.03);
    for (const file of this.files) file.volume = file.trackVolume * value;
  }
  file(src, volume, loop = false, music = false) {
    const file = new Audio(src); file.volume = volume * this.volume; file.loop = loop; file.muted = !this.enabled;
    file.trackVolume = volume;
    file.onErrorActive = true;
    this.files.add(file); file.addEventListener('ended', () => { if (!music) this.files.delete(file); });
    file.addEventListener('error', () => { if (file.onErrorActive) this.onFileError?.(`Could not load audio: ${src}. Choose a background MP3.`); });
    if (!this.paused) file.play().catch(error => { if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') this.onFileError?.(`Could not play audio: ${src}`); });
    return file;
  }
  tone(frequency, endFrequency, duration, volume, type = 'sine', delay = 0) {
    if (!this.enabled || !this.context || this.paused) return;
    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator(), gain = this.context.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(Math.max(20, frequency), now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
    gain.gain.setValueAtTime(0.001, now); gain.gain.exponentialRampToValueAtTime(Math.max(0.002, volume), now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain); gain.connect(this.master); this.voices.add(oscillator);
    oscillator.onended = () => { this.voices.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(now); oscillator.stop(now + duration + 0.02);
  }
  noise(duration, volume, frequency = 1500) {
    if (!this.enabled || !this.context || this.paused) return;
    const ctx = this.context, buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    source.buffer = buffer; filter.type = 'bandpass'; filter.frequency.value = frequency; gain.gain.value = volume;
    source.connect(filter); filter.connect(gain); gain.connect(this.master); this.voices.add(source);
    source.onended = () => { this.voices.delete(source); source.disconnect(); filter.disconnect(); gain.disconnect(); }; source.start();
  }
  effect(cue) {
    if (!this.enabled || this.paused) return;
    this.effectCount++;
    if (cue.src) { this.file(cue.src, cue.volume ?? 0.5); return; }
    const v = cue.volume ?? 0.5, d = cue.duration ?? 0.6;
    switch (cue.effect) {
      case 'saberIgnite': this.tone(65, 240, d, v * 0.3, 'sawtooth'); this.noise(d, v * 0.35, 900); break;
      case 'saberHum': this.tone(95, 100, d, v * 0.18, 'sawtooth'); this.tone(190, 194, d, v * 0.1); break;
      case 'saberClash': this.noise(0.25, v, 2300); this.tone(760, 70, 0.28, v * 0.4, 'square'); break;
      case 'saberSwing': this.noise(d, v * 0.45, 750); this.tone(260, 85, d, v * 0.2, 'sawtooth'); break;
      case 'blaster': this.tone(1500, 45, 0.3, v * 0.5, 'sawtooth'); break;
      case 'vaderBreath': this.noise(d, v * 0.6, 350); this.tone(70, 60, d, v * 0.08); break;
      case 'chewbacca': for (let i = 0; i < 5; i++) this.tone(100 + i * 20, 60, 0.3, v * 0.22, 'sawtooth', i * 0.09); break;
      case 'door': this.noise(d, v * 0.3, 500); this.tone(140, 45, d, v * 0.15, 'triangle'); break;
      case 'applause': this.noise(d, v * 0.65, 1700); break;
    }
  }
  update(dt) {
    if (!this.music || this.paused) return;
    this.clock += dt;
    if (this.music.src) {
      if (this.music.sync && this.hasPlaybackClock && !this.playbackEnded) { this.clock = this.getPlaybackTime(); return; }
      if (this.music.sync && this.musicFile && !this.musicFile.error && !this.musicFile.ended) this.clock = this.musicFile.currentTime;
      else if (!this.music.sync && this.musicFile?.readyState >= 2 && !this.musicFile.paused && Math.abs(this.musicFile.currentTime - this.clock) > 0.3) this.seekMusic();
      return;
    }
    if (!this.enabled) return;
    const beatDuration = 60 / (this.music.tempo ?? 104);
    if (this.clock < this.nextBeat) return;
    this.nextBeat = this.clock + beatDuration;
    const dark = this.music.theme === 'imperial', root = dark ? 45 : 48;
    const note = NOTES[this.beat % NOTES.length] + root;
    const frequency = 440 * 2 ** ((note - 69) / 12), volume = this.music.volume ?? 0.3;
    this.tone(frequency, frequency, beatDuration * 0.8, volume * 0.18, 'triangle');
    this.tone(frequency * 2, frequency * 2, beatDuration * 0.7, volume * 0.08, 'sawtooth');
    if (this.beat % 4 === 0) {
      this.tone(55, 35, 0.25, volume * 0.35);
      for (const step of [0, dark ? 3 : 4, 7]) { const f = 440 * 2 ** ((root + step - 69) / 12); this.tone(f, f, beatDuration * 3.5, volume * 0.07); }
    }
    this.beat++; this.musicNotes++;
  }
}
