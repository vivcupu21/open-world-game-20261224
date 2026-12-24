// minimapHud.js — the parchment minimap, the quest ledger panel, the status
// bar and the full world map. This is where the task, the route and the reward
// stay readable at a glance, in play and in every screenshot.


function parchment(ctx, x, y, w, h) {
  roundRect(ctx, x + 4, y + 6, w, h, 14, 'rgba(30,24,12,.35)');
  roundRect(ctx, x, y, w, h, 14, '#f6ead0');
  ctx.strokeStyle = '#a98a5c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(169,138,92,.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x + 7, y + 7, w - 14, h - 14, 10); ctx.stroke();
}

function mapPoint(x, y, box) {
  return [box.x + (x / WORLD.width) * box.w, box.y + (y / WORLD.height) * box.h];
}

function drawMinimap(ctx, state, hero) {
  const box = { x: 972, y: 18, w: 290, h: 205 };
  parchment(ctx, box.x - 8, box.y - 8, box.w + 16, box.h + 42);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 9); ctx.clip();
  ctx.fillStyle = '#9cc474'; ctx.fillRect(box.x, box.y, box.w, box.h);
  const [lx, ly] = mapPoint(lakeShape.x, lakeShape.y, box);
  ellipse(ctx, lx, ly, (lakeShape.rx / WORLD.width) * box.w, (lakeShape.ry / WORLD.height) * box.h, '#5ea8c9');
  const [ix, iy] = mapPoint(2960, 880, box);
  ellipse(ctx, ix, iy, 17, 12, '#86b95f');
  ctx.strokeStyle = '#d9c08d'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  routeRibbon.forEach(([x, y], i) => { const [px, py] = mapPoint(x, y, box); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.6; ctx.setLineDash([6, 5]);
  ctx.beginPath();
  routeRibbon.forEach(([x, y], i) => { const [px, py] = mapPoint(x, y, box); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.setLineDash([2, 6]);
  ctx.beginPath();
  sailingLane.forEach(([x, y], i) => { const [px, py] = mapPoint(x, y, box); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke(); ctx.setLineDash([]);
  for (const mark of landmarkLore) {
    const [px, py] = mapPoint(mark.x, mark.y, box);
    ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6dd'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#7a5a34'; ctx.stroke();
  }
  const [hx, hy] = mapPoint(hero.x, hero.y, box);
  ctx.beginPath(); ctx.arc(hx, hy, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#e0452f'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.restore();
  ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#5a4632';
  ctx.fillText('EMBER VALE · Lantern Road', box.x + 2, box.y + box.h + 28);
  ctx.textAlign = 'right'; ctx.fillStyle = '#b5533c';
  ctx.fillText('N ↑', box.x + box.w - 2, box.y + box.h + 28);
}

function drawQuestLedger(ctx, state) {
  const stage = stageByIndex(state.stage);
  parchment(ctx, 18, 18, 408, 148);
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px Georgia, serif'; ctx.fillStyle = '#b5533c';
  ctx.fillText('✦ QUEST LEDGER', 38, 48);
  ctx.font = 'bold 25px Georgia, serif'; ctx.fillStyle = '#3c2c18';
  ctx.fillText(stage.title, 38, 80);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#5a4632';
  wrapText(ctx, stage.task, 38, 106, 368, 20);
  ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#1f7a72';
  ctx.fillText(questProgressText(state), 38, 152);
  if (stage.reward) {
    ctx.textAlign = 'right'; ctx.fillStyle = '#9a7414';
    ctx.fillText(`reward ${stage.reward} ☀`, 406, 152);
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '', cy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy); line = word; cy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawStatusBar(ctx, state, mode) {
  roundRect(ctx, 18, 648, 560, 54, 14, 'rgba(24,36,28,.82)');
  ctx.textAlign = 'left'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#ff7a6b';
  ctx.fillText('♥♥♥♥♥', 38, 683);
  ctx.fillStyle = '#ffd94d';
  ctx.fillText(`☀ ${state.coins} sun-coins`, 168, 683);
  ctx.fillStyle = '#a8e0d8';
  const modeText = mode === 'horse' ? '🐴 riding Bramble' : mode === 'boat' ? '⛵ sailing Mirror Lake' : '🥾 on foot';
  ctx.fillText(modeText, 356, 683);
  roundRect(ctx, 700, 648, 562, 54, 14, 'rgba(24,36,28,.82)');
  ctx.fillStyle = '#f6ead0'; ctx.font = '16px Georgia, serif';
  ctx.fillText('WASD walk · Shift run · E interact · F horse/boat · M map', 724, 683);
}

function drawSpeechBubble(ctx, text, x, y) {
  ctx.font = '17px Georgia, serif';
  const w = Math.min(430, ctx.measureText(text).width + 44);
  parchment(ctx, x - w / 2, y - 58, w, 52);
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 6); ctx.lineTo(x + 12, y - 6); ctx.lineTo(x + 2, y + 10);
  ctx.closePath(); ctx.fillStyle = '#f6ead0'; ctx.fill();
  ctx.textAlign = 'center'; ctx.fillStyle = '#3c2c18';
  ctx.fillText(text, x, y - 26);
}

function drawRewardToast(ctx, text) {
  parchment(ctx, 390, 196, 500, 86);
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#b5533c';
  ctx.fillText('✦ QUEST COMPLETE ✦', 640, 228);
  ctx.font = 'bold 24px Georgia, serif'; ctx.fillStyle = '#3c2c18';
  ctx.fillText(text, 640, 260);
}

function drawTitleBanner(ctx) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(24,36,22,.8)';
  ctx.strokeText('Ember Vale', 640, 64);
  ctx.fillStyle = '#fff3cf'; ctx.fillText('Ember Vale', 640, 64);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.lineWidth = 4; ctx.strokeText('the Lantern Road — cross it on foot, horse and sail', 640, 92);
  ctx.fillStyle = '#ffe9a3';
  ctx.fillText('the Lantern Road — cross it on foot, horse and sail', 640, 92);
}

// The full world map: every landmark named, the golden route, the sailing lane,
// the quest ledger and its rewards — the whole open world on one parchment.
function drawWorldMap(ctx, state, hero, t) {
  ctx.fillStyle = 'rgba(18,30,24,.72)'; ctx.fillRect(0, 0, 1280, 720);
  parchment(ctx, 56, 36, 1168, 648);
  ctx.textAlign = 'left';
  ctx.font = 'bold 34px Georgia, serif'; ctx.fillStyle = '#3c2c18';
  ctx.fillText('Ember Vale — World Map', 92, 92);
  ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#7a5a34';
  ctx.fillText('One valley, one lake, one island. Walk the Lantern Road, ride Bramble, sail Mirror Lake.', 92, 120);
  const box = { x: 92, y: 140, w: 760, h: 470 };
  ctx.save();
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.clip();
  const grad = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.h);
  grad.addColorStop(0, '#a8cc7e'); grad.addColorStop(1, '#7fb35c');
  ctx.fillStyle = grad; ctx.fillRect(box.x, box.y, box.w, box.h);
  const [lx, ly] = mapPoint(lakeShape.x, lakeShape.y, box);
  ellipse(ctx, lx, ly, (lakeShape.rx / WORLD.width) * box.w + 8, (lakeShape.ry / WORLD.height) * box.h + 8, '#e3cf9a');
  ellipse(ctx, lx, ly, (lakeShape.rx / WORLD.width) * box.w, (lakeShape.ry / WORLD.height) * box.h, '#5ea8c9');
  const [ix, iy] = mapPoint(2960, 880, box);
  ellipse(ctx, ix, iy, 44, 32, '#86b95f');
  ctx.strokeStyle = '#d9c08d'; ctx.lineWidth = 13; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  routeRibbon.forEach(([x, y], i) => { const [px, py] = mapPoint(x, y, box); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke();
  ctx.strokeStyle = '#e9a13c'; ctx.lineWidth = 4.5; ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -(t / 40) % 21;
  ctx.beginPath();
  routeRibbon.forEach(([x, y], i) => { const [px, py] = mapPoint(x, y, box); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.setLineDash([3, 10]);
  ctx.beginPath();
  sailingLane.forEach(([x, y], i) => { const [px, py] = mapPoint(x, y, box); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.stroke(); ctx.setLineDash([]);
  const icons = { village: '⌂', windmill: '✳', grove: '♣', beacon: '♜', harbour: '⚓', shrine: '♪' };
  for (const mark of landmarkLore) {
    const [px, py] = mapPoint(mark.x, mark.y, box);
    ctx.beginPath(); ctx.arc(px, py, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6dd'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#7a5a34'; ctx.stroke();
    ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#7a4a21';
    ctx.fillText(icons[mark.kind], px, py + 7);
    label(ctx, mark.name, px, py - 26, 16, '#fff8e6');
  }
  const [hx, hy] = mapPoint(hero.x, hero.y, box);
  ctx.beginPath(); ctx.arc(hx, hy, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#e0452f'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  label(ctx, 'Wren — you are here', hx, hy + 34, 15, '#ffffff');
  ctx.restore();
  ctx.strokeStyle = '#a98a5c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(box.x, box.y, box.w, box.h, 12); ctx.stroke();
  // Legend + ledger column.
  const colX = 888;
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = '#3c2c18';
  ctx.fillText('The Lantern Road', colX, 168);
  ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#5a4632';
  const legend = [
    '— golden dashes: quest route',
    '· · white dots: sailing lane',
    '⌂ village   ✳ windmill   ♣ grove',
    '♜ beacon   ⚓ harbour   ♪ shrine',
    '',
    'Task: gather 5 ember shards,',
    'light the High Beacon, sail',
    'Mirror Lake, ring the bell.',
    '',
    `Shards ${state.shards.size}/5 · ☀ ${state.coins}`,
    state.beaconLit ? 'Beacon: BURNING ✦' : 'Beacon: dark, nine winters',
    '',
    'Cross the vale three ways:',
    '🥾 on foot — WASD',
    '🐴 on Bramble — F to ride',
    '⛵ by sailboat — F at harbour',
  ];
  legend.forEach((line, i) => ctx.fillText(line, colX, 198 + i * 26));
  ctx.font = 'italic 15px Georgia, serif'; ctx.fillStyle = '#7a5a34';
  ctx.fillText('Press M to return to the road.', 92, 648);
}
