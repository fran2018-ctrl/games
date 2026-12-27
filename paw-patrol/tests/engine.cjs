const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

// Exercise the real modules with a deterministic clock and in-memory browser APIs.
// This keeps rule and migration regressions runnable without a browser dependency.
module.exports = function check(dir) {
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script defer src="([^"]+)"/g)].map(m => m[1]);
  const results = [];
  const gradient = { addColorStop() {} };
  const context2d = new Proxy({}, {
    get(target, key) {
      if (key === 'measureText') return text => ({width:text.length*8});
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient;
      return target[key] || ((...args) => {
        for (const arg of args) if (typeof arg === 'number') assert(Number.isFinite(arg), key + ' received nonfinite coordinates');
      });
    },
    set(target, key, value) { target[key] = value; return true; },
  });
  class Target {
    listeners = new Map();
    addEventListener(type, handler) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(handler);
    }
    removeEventListener(type, handler) { this.listeners.get(type)?.delete(handler); }
    emit(type, properties = {}) {
      const event = {target:this, type, preventDefault(){}, ...properties};
      for (const fn of this.listeners.get(type) || []) fn(event);
    }
    setPointerCapture() {}
  }
  const win = new Target();
  const canvas = new Target();
  canvas.getContext = () => context2d;
  canvas.getBoundingClientRect = () => ({left:20,top:10,width:1280,height:800});
  const pads = { 'pad-left':new Target(), 'pad-right':new Target() };
  const storage = new Map([
    ['christophers-paw-patrol-v1', JSON.stringify({badges:3,mission:2,pup:'rocky',muted:true})],
    ['christopherFairmontXmasV1', JSON.stringify({badges:5,mission:4,pup:'elise',muted:true})],
  ]);
  let now = 10000, serial = 0;
  const frames = new Map(), timers = new Map();
  Object.assign(win, {
    location: {search:''}, devicePixelRatio:2,
    setTimeout(fn, delay) {const id=++serial;timers.set(id,{fn,at:now+delay});return id;},
    clearTimeout(id) {timers.delete(id);},
  });
  const sandbox = {
    window:win, console, Math, URLSearchParams,
    performance:{now:()=>now},
    document:{getElementById:id=>pads[id]},
    localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)},
    ResizeObserver:class { observe(){} disconnect(){} },
    requestAnimationFrame(fn){const id=++serial;frames.set(id,fn);return id;},
    cancelAnimationFrame(id){frames.delete(id);},
  };
  const ctx = vm.createContext(sandbox);
  for (const file of files) {
    const source=fs.readFileSync(path.join(dir,file),'utf8');
    new vm.Script(source,{filename:file});
    if (file !== 'ui/menu.js') vm.runInContext(source,ctx,{filename:file});
  }
  const game = win.PawPatrolGame;
  const instance=game.createGame(canvas,()=>{},()=>{});
  const api=instance.api,s=api.state;
  function advance(ms) {
    const end=now+ms;
    while(now<end){
      now+=Math.min(16,end-now);
      const callbacks=[...frames.values()];frames.clear();
      for(const callback of callbacks)callback(now);
      for(const [id,timer] of [...timers])if(timer.at<=now){timers.delete(id);timer.fn();}
    }
  }
  function item(properties={}) {
    return {kind:Object.keys(game.BACKGROUNDS[s.background].good)[0],x:s.px,
      y:game.groundY(s)-64*game.characterScale(s),r:game.itemRadius(s),
      vy:0,vx:0,phase:0,rot:0,drift:0,gone:false,pop:0,bumpCool:0,silly:false,...properties};
  }
  assert.equal(s.badges,8);assert.equal(s.mission,4);assert.equal(s.character,'rocky');
  assert.equal(game.loadSave().badges,8);
  results.push('Saved progress imports once, adds badges and retains highest mission.');
  const festival = game.BACKGROUNDS['chinese-new-year'];
  const fairmont = game.BACKGROUNDS.fairmont;
  for (const shared of ['good', 'silly', 'drawItem', 'init', 'update']) {
    assert.equal(festival[shared], fairmont[shared], 'Festival duplicated ' + shared);
  }
  assert.notEqual(festival.draw, fairmont.draw);
  assert.equal(Object.keys(festival.greetings).length, game.CHARACTERS.length);
  for (const [W, H] of [[320, 568], [390, 844], [1920, 1080]]) {
    const preview = { ...s, W, H, scene: {} };
    festival.init(preview);
    festival.update(preview, 0.016);
    festival.draw(context2d, preview);
  }
  results.push('Chinese New Year supplies its own scenery and greetings while reusing items and particle callbacks.');
  for(const background of Object.keys(game.BACKGROUNDS)){
    api.title();while(s.background!==background)api.cycleOption('background');
    const scene=game.BACKGROUNDS[background];
    for(const character of game.CHARACTERS){
      api.chooseCharacter(character.id);
      const portrait={dataset:{w:64,h:78},getContext:()=>context2d};
      game.drawPortrait(portrait,s,character.id);
    }
    for(const kind of [...Object.keys(scene.good),...scene.silly,'letter','color'])
      scene.drawItem(context2d,s,item({kind,color:'blue',letter:'C',shape:scene.colorShapes[0]}));
    for(const id of ['mode-classic','mode-spell','mode-color','trophy'])
      game.drawPortrait({dataset:{w:220,h:200},getContext:()=>context2d},s,id);
    const voice=s.voice,sound=s.soundStyle;
    api.chooseGame('classic');api.start();
    s.items=Array.from({length:game.GOAL},()=>item());advance(1200);
    assert.equal(s.caught,game.GOAL);assert.equal(s.screen,'celebrate');
    assert(s.parts.some((particle) => particle.grav === 50), 'Celebration fireworks did not run');
    api.title();api.chooseGame('spell');api.start();
    s.items=[item({kind:'letter',letter:'Z'})];advance(32);
    assert.equal(s.spellIdx,0);assert(s.items[0].bumpCool>0);
    for(const letter of game.NAME_LETTERS){s.items=[item({kind:'letter',letter})];advance(32);}
    advance(850);assert.equal(s.spellIdx,game.NAME_LETTERS.length);assert.equal(s.screen,'celebrate');
    api.title();api.chooseGame('color');api.start();
    s.items=[item({kind:'color',color:game.COLOR_KEYS.find(c=>c!==s.color),shape:scene.colorShapes[0]})];advance(32);
    assert.equal(s.colorCount,0);assert(s.items[0].bumpCool>0);
    s.items=Array.from({length:game.COLOR_GOAL},()=>item({kind:'color',color:s.color,shape:scene.colorShapes[0]}));
    advance(950);assert.equal(s.colorCount,game.COLOR_GOAL);assert.equal(s.screen,'celebrate');
    assert.equal(s.voice,voice);assert.equal(s.soundStyle,sound);
    results.push(background+': all ten characters, all item artwork, three modes, wrong catches and celebration fireworks.');
  }
  api.title();api.chooseGame('classic');api.endless();api.start();
  s.items=Array.from({length:11},()=>item());advance(850);
  assert.equal(s.caught,11);assert.equal(s.screen,'play');
  api.start();s.items=[];
  const start=s.px;
  win.emit('keydown',{key:'ArrowRight'});win.emit('keyup',{key:'ArrowRight'});advance(220);
  assert(s.px>start+25);
  win.emit('pointermove',{pointerType:'mouse',target:canvas,clientX:120,clientY:410});
  assert.equal(s.targetX,100);assert.equal(s.stepDir,0);
  canvas.emit('pointerdown',{pointerType:'touch',pointerId:7,clientX:370,clientY:410});
  win.emit('pointermove',{pointerType:'touch',pointerId:7,clientX:520,clientY:410});
  assert.equal(s.targetX,500);
  pads['pad-left'].emit('pointerdown',{pointerId:8});advance(32);assert(s.pad.left);
  pads['pad-left'].emit('lostpointercapture');assert(!s.pad.left);
  win.emit('blur');assert.equal(s.targetX,null);assert.equal(s.stepDir,0);
  results.push('Endless mode, short key presses, mouse hover, touch drag, pads and blur cleanup.');
  s.endless=false;api.start();s.items=Array.from({length:10},()=>item());advance(32);api.title();advance(900);
  assert.equal(s.screen,'title');
  api.cycleOption('voice');api.cycleOption('soundStyle');
  const voice=s.voice,sound=s.soundStyle,badges=s.badges;
  api.cycleOption('background');
  const save=game.loadSave();assert.equal(save.voice,voice);assert.equal(save.soundStyle,sound);assert.equal(save.badges,badges);
  while(s.background !== 'chinese-new-year') api.cycleOption('background');
  while(s.soundStyle !== 'new-year') api.cycleOption('soundStyle');
  while(s.voice !== 'gentle') api.cycleOption('voice');
  const festivalSave = game.loadSave();
  assert.equal(festivalSave.background, 'chinese-new-year');
  assert.equal(festivalSave.soundStyle, 'new-year');
  assert.equal(festivalSave.voice, 'gentle');
  win.location.search='?background=fairmont';assert.equal(game.loadSave().background,'fairmont');
  instance.dispose();assert.equal(frames.size,0);assert.equal(timers.size,0);
  for(const listeners of win.listeners.values())assert.equal(listeners.size,0);
  results.push('Independent settings, legacy background query, timer cancellation and instance disposal.');

  let tones = 0;
  const parameter = () => ({ setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  win.AudioContext = class {
    state = 'running';
    currentTime = 0;
    destination = {};
    createOscillator() {
      return { frequency: parameter(), connect() {}, start() { tones++; }, stop() {} };
    }
    createGain() { return { gain: parameter(), connect() {} }; }
  };
  const paletteCounts = {};
  for (const soundStyle of Object.keys(game.SOUND_STYLES)) {
    const soundState = { muted: false, voice: 'british', soundStyle };
    const audio = game.createAudio(soundState);
    const before = tones;
    audio.sfxStart();
    audio.sfxCatch(1);
    audio.sfxPup('elise');
    audio.sfxFanfare();
    paletteCounts[soundStyle] = tones - before;
    assert(paletteCounts[soundStyle] > 0, 'Sound style did not play');
    soundState.muted = true;
    const mutedAt = tones;
    audio.sfxStart();
    audio.sfxCatch(2);
    assert.equal(tones, mutedAt, 'Mute allowed sound playback');
  }
  assert(paletteCounts.christmas > paletteCounts.adventure, 'Christmas bells were not applied');
  assert.equal(paletteCounts['new-year'], paletteCounts.christmas, 'New Year should reuse its source jingle palette');
  results.push('All sound styles play through the shared helper and respect mute; New Year reuses the Fairmont palette.');

  const speech=[];
  win.speechSynthesis={getVoices:()=>[{lang:'en-GB',name:'Kate'},{lang:'en-US',name:'Samantha'}],cancel(){},speak:u=>speech.push(u)};
  sandbox.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
  for(const voiceId of Object.keys(game.VOICES)){
    const audio=game.createAudio({muted:false,voice:voiceId,soundStyle:'adventure'});
    audio.speak('Hello');assert.equal(speech.at(-1).lang,game.VOICES[voiceId].lang);
    assert.equal(speech.at(-1).rate, game.VOICES[voiceId].rate);
    assert.equal(speech.at(-1).pitch, game.VOICES[voiceId].pitch);
  }
  results.push('All speech options use the requested language, rate and pitch, including the gentle British preset.');
  return {passed:true,checks:results};
};

if (require.main === module) {
  const result = module.exports(path.resolve(__dirname, '..'));
  for (const check of result.checks) console.log('PASS: ' + check);
}
