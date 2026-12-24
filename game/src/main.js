// main.js — Ember Vale: The Lantern Road. An original open world in one valley:
// walk or ride the Lantern Road through six landmarks, gather five ember
// shards, relight the High Beacon, then sail Mirror Lake to ring the shrine
// bell. Keyboard and mouse, no network, everything drawn by this code.


const canvas = document.getElementById('worldCanvas');
const ctx = canvas.getContext('2d');

const state = {
  stage: 0, shards: new Set(), coins: 0,
  beaconLit: false, bellRung: false, sailing: false,
  mapOpen: false, toast: '', toastUntil: 0, speech: '', speechAt: null, speechUntil: 0,
};
const hero = { x: 620, y: 1900, moving: false, facing: 1 };
const horse = { x: 820, y: 1860 };
const boat = { x: 2520, y: 1500 };
let mode = 'foot'; // foot | horse | boat — the three ways to cross the vale
const keys = new Set();
const mouse = { x: VIEW_W / 2, y: VIEW_H / 2 };

function objectivePoint() {
  const stage = stageByIndex(state.stage);
  if (stage.id === 'shards') {
    const next = emberShardSpots.find((s) => !state.shards.has(s.id));
    if (next) return next;
  }
  const mark = landmarkById(stage.marker);
  return mark ? { x: mark.x, y: mark.y } : null;
}

function completeStage(rewardText) {
  const stage = stageByIndex(state.stage);
  state.coins += stage.reward;
  state.toast = rewardText;
  state.toastUntil = performance.now() + 4200;
  state.stage = Math.min(state.stage + 1, questStages.length - 1);
}

function say(text, at) {
  state.speech = text; state.speechAt = at;
  state.speechUntil = performance.now() + 4600;
}

// vehicleCrossing: F mounts Bramble on land, boards the sailboat at the
// harbour, and steps off again — foot, horse and sail share one world.
function toggleVehicle() {
  if (mode === 'horse') { mode = 'foot'; horse.x = hero.x + 60; horse.y = hero.y + 10; return; }
  if (mode === 'boat') {
    if (isOnWater(hero.x, hero.y) && Math.hypot(hero.x - 2960, hero.y - 880) > 210) {
      say('Too deep to step off — sail to shore first.', hero); return;
    }
    mode = 'foot'; state.sailing = false; boat.x = hero.x + 70; boat.y = hero.y + 30; return;
  }
  if (Math.hypot(hero.x - horse.x, hero.y - horse.y) < 130) { mode = 'horse'; return; }
  if (Math.hypot(hero.x - boat.x, hero.y - boat.y) < 190) {
    if (!state.beaconLit) { say('Odo: "Beacon-light first, then my boat is yours."', npcVillagers[2]); return; }
    mode = 'boat'; state.sailing = true;
    if (stageByIndex(state.stage).id === 'sail') say('Sails up! Mirror Lake, due north-east.', hero);
  }
}

function interact() {
  const stage = stageByIndex(state.stage);
  for (const npc of npcVillagers) {
    if (Math.hypot(hero.x - npc.x, hero.y - npc.y) < 110) {
      say(`${npc.name}: "${npc.line}"`, npc);
      if (stage.id === 'ledger' && npc.name === 'Elder Marrow') completeStage('Quest accepted: Five Ember Shards');
      return;
    }
  }
  for (const shard of emberShardSpots) {
    if (!state.shards.has(shard.id) && Math.hypot(hero.x - shard.x, hero.y - shard.y) < 95) {
      state.shards.add(shard.id);
      if (state.shards.size === 5 && stage.id === 'shards') completeStage('All 5 shards gathered · +40 ☀');
      else say(`Ember shard gathered — ${state.shards.size} of 5. It hums warmly.`, hero);
      return;
    }
  }
  if (Math.hypot(hero.x - 1960, hero.y - 640) < 190) {
    if (state.shards.size >= 5 && !state.beaconLit) {
      state.beaconLit = true;
      if (stage.id === 'beacon') completeStage('The High Beacon burns again! · +120 ☀');
    } else if (!state.beaconLit) say(`The beacon brazier is cold. Shards: ${state.shards.size}/5.`, hero);
    return;
  }
  if (Math.hypot(hero.x - 2960, hero.y - 880) < 200 && !state.bellRung) {
    state.bellRung = true;
    if (stage.id === 'sail') state.stage += 1;
    if (stageByIndex(state.stage).id === 'bell') completeStage('The First Bell rings over Ember Vale! · +200 ☀');
  }
}

function stepWorld(dt) {
  const run = keys.has('shift') ? 1.65 : 1;
  const speed = (mode === 'horse' ? 430 : mode === 'boat' ? 330 : 245) * run;
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  hero.moving = dx !== 0 || dy !== 0;
  if (!hero.moving) return;
  const len = Math.hypot(dx, dy);
  const nx = hero.x + (dx / len) * speed * dt;
  const ny = hero.y + (dy / len) * speed * dt;
  const water = isOnWater(nx, ny);
  if (mode === 'boat' ? !water && Math.hypot(nx - 2960, ny - 880) > 200 && Math.hypot(nx - 2380, ny - 1560) > 260 : water) {
    if (mode !== 'boat') say('Mirror Lake is too deep to wade — the boat crosses it.', hero);
    return;
  }
  hero.x = Math.max(60, Math.min(WORLD.width - 60, nx));
  hero.y = Math.max(60, Math.min(WORLD.height - 60, ny));
  hero.facing = dx < 0 ? -1 : dx > 0 ? 1 : hero.facing;
  if (mode === 'horse') { horse.x = hero.x; horse.y = hero.y + 26; }
  if (mode === 'boat') { boat.x = hero.x; boat.y = hero.y + 34; }
}

function camera() {
  return {
    x: Math.max(0, Math.min(WORLD.width - VIEW_W, hero.x - VIEW_W / 2)),
    y: Math.max(0, Math.min(WORLD.height - VIEW_H, hero.y - VIEW_H / 2)),
  };
}

function render(t) {
  const cam = camera();
  drawTerrain(ctx, cam, t);
  drawRouteRibbon(ctx, cam, t, objectivePoint());
  drawLandmarks(ctx, cam, t, state);
  drawVillagers(ctx, cam, t);
  ctx.save(); ctx.translate(-cam.x, -cam.y);
  if (mode !== 'boat') drawSailboat(ctx, boat, t, false);
  if (mode !== 'horse') drawHorse(ctx, horse, t, false);
  if (mode === 'horse') drawHorse(ctx, horse, t, true);
  if (mode === 'boat') drawSailboat(ctx, boat, t, true);
  drawWren(ctx, mode === 'boat' ? { ...hero, x: hero.x - 40 } : hero, t, mode);
  ctx.restore();
  // Lantern light leaning toward the mouse.
  const glow = ctx.createRadialGradient(mouse.x, mouse.y, 10, mouse.x, mouse.y, 260);
  glow.addColorStop(0, 'rgba(255,220,130,.16)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawTitleBanner(ctx);
  drawQuestLedger(ctx, state);
  drawMinimap(ctx, state, hero);
  drawStatusBar(ctx, state, mode);
  if (state.speech && performance.now() < state.speechUntil && state.speechAt) {
    drawSpeechBubble(ctx, state.speech, state.speechAt.x - cam.x, state.speechAt.y - cam.y - 84);
  }
  if (state.toast && performance.now() < state.toastUntil) drawRewardToast(ctx, state.toast);
  if (state.mapOpen) drawWorldMap(ctx, state, hero, t);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.mapOpen) stepWorld(dt);
  render(now);
  requestAnimationFrame(frame);
}

// Staged scenes (?scene=map|crossing|beacon|sail) put the real game into the
// four moments of the quest so its screenshots tell the road in order.
function stageScene(name) {
  if (name === 'map') {
    state.stage = 1; state.shards = new Set(['shard-mill', 'shard-falls']);
    hero.x = 1020; hero.y = 1330; horse.x = 930; horse.y = 1400;
    state.mapOpen = true;
  } else if (name === 'crossing') {
    state.stage = 1; state.shards = new Set(['shard-mill']);
    hero.x = 1005; hero.y = 1310; hero.moving = true;
    horse.x = 880; horse.y = 1420;
    say('Miller Saff: "One shard down — the grove keeps the next."', hero);
    state.speechUntil = performance.now() + 60000;
  } else if (name === 'beacon') {
    state.stage = 2;
    state.shards = new Set(emberShardSpots.map((s) => s.id));
    state.beaconLit = true; state.coins = 40;
    hero.x = 1820; hero.y = 600; hero.moving = true;
    horse.x = 1680; horse.y = 730;
    state.toast = 'The High Beacon burns again! · +120 ☀';
    state.toastUntil = performance.now() + 60000;
  } else if (name === 'sail') {
    state.stage = 3;
    state.shards = new Set(emberShardSpots.map((s) => s.id));
    state.beaconLit = true; state.coins = 160; state.sailing = true;
    mode = 'boat';
    hero.x = 2720; hero.y = 1120; hero.moving = true;
    boat.x = hero.x; boat.y = hero.y + 34;
    horse.x = 2380; horse.y = 1660;
    state.toast = '';
  }
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  keys.add(key);
  if (key === 'm') state.mapOpen = !state.mapOpen;
  if (key === 'e') interact();
  if (key === 'f') toggleVehicle();
  if (key.startsWith('arrow')) event.preventDefault();
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
  mouse.y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
});
canvas.addEventListener('click', () => interact());

stageScene(new URLSearchParams(location.search).get('scene') || '');
requestAnimationFrame(frame);
