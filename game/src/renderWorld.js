// renderWorld.js — painting Ember Vale on one canvas: meadows, Mirror Lake,
// the Lantern Road, six landmarks, Wren the lantern-bearer, her horse Bramble
// and Odo's sailboat. Pure drawing: game state lives in main.js.


const VIEW_W = 1280, VIEW_H = 720;

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}

function label(ctx, text, x, y, size = 17, colour = '#fff8e6') {
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(24,36,22,.75)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = colour; ctx.fillText(text, x, y);
}

function drawTerrain(ctx, cam, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#8fbc63'); grad.addColorStop(1, '#6da34e');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Mown field stripes and meadow patches, fixed to the world.
  ctx.save(); ctx.translate(-cam.x, -cam.y);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,244,170,.13)' : 'rgba(46,94,40,.12)';
    ctx.fillRect(120 + i * 150, 1320, 150, 640);
  }
  ellipse(ctx, 900, 420, 620, 300, 'rgba(62,110,52,.35)');
  ellipse(ctx, 1900, 430, 520, 280, 'rgba(120,96,64,.28)');
  ellipse(ctx, 620, 1780, 430, 320, 'rgba(222,196,140,.30)');
  // Mirror Lake with a sandy shore and slow sparkle.
  ellipse(ctx, lakeShape.x, lakeShape.y, lakeShape.rx + 46, lakeShape.ry + 46, '#e3cf9a');
  const water = ctx.createRadialGradient(lakeShape.x - 150, lakeShape.y - 200, 80, lakeShape.x, lakeShape.y, 700);
  water.addColorStop(0, '#7fc4dd'); water.addColorStop(1, '#2e7ba6');
  ellipse(ctx, lakeShape.x, lakeShape.y, lakeShape.rx, lakeShape.ry, water);
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const wx = lakeShape.x - 420 + (i * 173) % 840;
    const wy = lakeShape.y - 480 + (i * 211) % 960 + Math.sin(t / 900 + i) * 6;
    ctx.beginPath(); ctx.arc(wx, wy, 26, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  }
  // The river that feeds the lake, crossed by the stone bridge.
  ctx.strokeStyle = '#4d97bd'; ctx.lineWidth = 54; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  riverPath.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  // Isle of First Light.
  ellipse(ctx, 2960, 880, 215, 165, '#e3cf9a');
  ellipse(ctx, 2960, 880, 185, 138, '#86b95f');
  ctx.restore();
}

function drawRouteRibbon(ctx, cam, t, objective) {
  ctx.save(); ctx.translate(-cam.x, -cam.y);
  // The Lantern Road itself: pale packed earth with a darker edge.
  for (const [width, colour] of [[34, '#a98a5c'], [26, '#d9c08d']]) {
    ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    routeRibbon.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  // Stone bridge where the road meets the river.
  roundRect(ctx, 1985, 1718, 150, 84, 18, '#9a938a');
  ctx.strokeStyle = '#6f6a62'; ctx.lineWidth = 4;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(2010 + i * 28, 1722); ctx.lineTo(2010 + i * 28, 1798); ctx.stroke(); }
  label(ctx, 'Stone Bridge', 2060, 1695, 15);
  // Golden quest route: animated dashes running toward the objective.
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 6; ctx.setLineDash([18, 14]);
  ctx.lineDashOffset = -(t / 28) % 32;
  ctx.beginPath();
  routeRibbon.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
  // Sailing lane across the lake.
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; ctx.setLineDash([4, 16]);
  ctx.beginPath();
  sailingLane.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke(); ctx.setLineDash([]);
  // Pulsing objective beacon of light.
  if (objective) {
    const pulse = 30 + Math.sin(t / 260) * 9;
    const glow = ctx.createRadialGradient(objective.x, objective.y, 4, objective.x, objective.y, pulse + 42);
    glow.addColorStop(0, 'rgba(255,217,77,.85)'); glow.addColorStop(1, 'rgba(255,217,77,0)');
    ellipse(ctx, objective.x, objective.y, pulse + 42, pulse + 42, glow);
    ctx.beginPath(); ctx.arc(objective.x, objective.y - 64 - Math.sin(t / 300) * 8, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd94d'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#8a5a12'; ctx.stroke();
    label(ctx, '!', objective.x, objective.y - 57 - Math.sin(t / 300) * 8, 20, '#5a3a08');
  }
  ctx.restore();
}

function drawPine(ctx, x, y, s) {
  ellipse(ctx, x + 8, y + 16, 26 * s, 9 * s, 'rgba(20,40,20,.25)');
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x - 4 * s, y + 6 * s, 8 * s, 20 * s);
  for (const [dy, w, c] of [[16, 34, '#2e6b3e'], [-8, 27, '#38804a'], [-30, 19, '#43a35c']]) {
    ctx.beginPath();
    ctx.moveTo(x - w * s, y + dy * s); ctx.lineTo(x + w * s, y + dy * s); ctx.lineTo(x, y + (dy - 38) * s);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  }
}

function drawHouse(ctx, x, y, roof) {
  ellipse(ctx, x + 10, y + 52, 74, 16, 'rgba(20,40,20,.25)');
  roundRect(ctx, x - 58, y - 28, 116, 82, 6, '#f3e5c3');
  ctx.beginPath();
  ctx.moveTo(x - 70, y - 24); ctx.lineTo(x, y - 86); ctx.lineTo(x + 70, y - 24); ctx.closePath();
  ctx.fillStyle = roof; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 3; ctx.stroke();
  roundRect(ctx, x - 14, y + 8, 28, 46, 12, '#6b4a2a');
  roundRect(ctx, x - 44, y - 8, 24, 24, 3, '#ffe9a3');
  roundRect(ctx, x + 22, y - 8, 24, 24, 3, '#ffe9a3');
  ctx.fillStyle = '#8a8a8a'; ctx.fillRect(x + 34, y - 74, 16, 30);
}

function drawWindmill(ctx, x, y, t) {
  ellipse(ctx, x + 12, y + 86, 86, 18, 'rgba(20,40,20,.25)');
  ctx.beginPath();
  ctx.moveTo(x - 52, y + 88); ctx.lineTo(x - 30, y - 92); ctx.lineTo(x + 30, y - 92); ctx.lineTo(x + 52, y + 88);
  ctx.closePath(); ctx.fillStyle = '#efe3c8'; ctx.fill();
  ctx.strokeStyle = '#b09a6d'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 42, y - 88); ctx.lineTo(x, y - 140); ctx.lineTo(x + 42, y - 88); ctx.closePath();
  ctx.fillStyle = '#b5533c'; ctx.fill();
  roundRect(ctx, x - 15, y + 34, 30, 54, 13, '#6b4a2a');
  const spin = t / 1600;
  ctx.save(); ctx.translate(x, y - 96); ctx.rotate(spin);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -118); ctx.lineTo(46, -104); ctx.lineTo(10, 0); ctx.closePath();
    ctx.fillStyle = '#fff6dd'; ctx.fill(); ctx.strokeStyle = '#a98a5c'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y - 96, 12, 0, Math.PI * 2); ctx.fillStyle = '#6b4a2a'; ctx.fill();
}

function drawBeaconTower(ctx, x, y, t, lit) {
  ellipse(ctx, x + 14, y + 104, 100, 20, 'rgba(20,40,20,.3)');
  for (let i = 0; i < 6; i++) {
    const w = 118 - i * 11;
    roundRect(ctx, x - w / 2, y + 96 - (i + 1) * 42, w, 44, 5, i % 2 ? '#cfc4ae' : '#b8ab90');
  }
  roundRect(ctx, x - 58, y - 196, 116, 44, 8, '#8a7a5c');
  // Spiral stair hinted on the tower face.
  ctx.strokeStyle = 'rgba(90,74,44,.65)'; ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const px = x + Math.sin(i / 3.4) * (52 - i * 0.7);
    const py = y + 92 - i * 10.4;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.stroke();
  if (lit) {
    const flick = Math.sin(t / 90) * 6;
    const glow = ctx.createRadialGradient(x, y - 228, 6, x, y - 228, 190);
    glow.addColorStop(0, 'rgba(255,190,60,.95)'); glow.addColorStop(1, 'rgba(255,120,20,0)');
    ellipse(ctx, x, y - 228, 190, 190, glow);
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 196);
    ctx.quadraticCurveTo(x - 12, y - 262 - flick, x, y - 292 - flick);
    ctx.quadraticCurveTo(x + 16, y - 256 + flick, x + 30, y - 196);
    ctx.closePath(); ctx.fillStyle = '#ff9a2d'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 196);
    ctx.quadraticCurveTo(x, y - 244 - flick, x + 15, y - 196);
    ctx.closePath(); ctx.fillStyle = '#ffe27a'; ctx.fill();
  } else {
    ellipse(ctx, x, y - 204, 34, 12, '#4c4438');
    label(ctx, 'dark for nine winters', x, y - 226, 15, '#e8e2d2');
  }
}

function drawHarbour(ctx, x, y, t) {
  // Wooden dock reaching into the lake, barrels, crates and a striped lighthouse.
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.5);
  ctx.fillStyle = '#8a6844'; ctx.fillRect(-14, -30, 190, 58);
  ctx.strokeStyle = '#64482a'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(6 + i * 27, -30); ctx.lineTo(6 + i * 27, 28); ctx.stroke(); }
  ctx.restore();
  for (const [bx, by] of [[-70, 66], [-34, 78], [40, 84]]) {
    ellipse(ctx, x + bx, y + by, 22, 26, '#9c6b3f');
    ctx.strokeStyle = '#64482a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x + bx, y + by, 22, 26, 0, 0, Math.PI * 2); ctx.stroke();
  }
  roundRect(ctx, x - 118, y + 30, 52, 52, 4, '#b98d55');
  ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 3; ctx.strokeRect(x - 118, y + 30, 52, 52);
  const lx = x + 150, ly = y - 150;
  for (let i = 0; i < 5; i++) {
    const w = 62 - i * 7;
    roundRect(ctx, lx - w / 2, ly + 90 - (i + 1) * 40, w, 42, 4, i % 2 ? '#e8e2d2' : '#c24b3a');
  }
  roundRect(ctx, lx - 24, ly - 142, 48, 38, 6, '#ffe27a');
  ctx.beginPath(); ctx.moveTo(lx - 32, ly - 140); ctx.lineTo(lx, ly - 178); ctx.lineTo(lx + 32, ly - 140); ctx.closePath();
  ctx.fillStyle = '#37424e'; ctx.fill();
  const beam = ctx.createRadialGradient(lx, ly - 122, 4, lx, ly - 122, 120);
  beam.addColorStop(0, 'rgba(255,226,122,.8)'); beam.addColorStop(1, 'rgba(255,226,122,0)');
  ellipse(ctx, lx, ly - 122, 120, 120, beam);
}

function drawShrine(ctx, x, y, t, rung) {
  ellipse(ctx, x, y + 66, 110, 20, 'rgba(20,40,20,.25)');
  for (const dx of [-78, -26, 26, 78]) roundRect(ctx, x + dx - 13, y - 88, 26, 154, 6, '#e8e2d2');
  roundRect(ctx, x - 112, y - 122, 224, 36, 8, '#c9b48a');
  ctx.beginPath(); ctx.moveTo(x - 126, y - 120); ctx.lineTo(x, y - 186); ctx.lineTo(x + 126, y - 120); ctx.closePath();
  ctx.fillStyle = '#3c6eb5'; ctx.fill();
  const swing = rung ? Math.sin(t / 220) * 0.35 : 0.06;
  ctx.save(); ctx.translate(x, y - 84); ctx.rotate(swing);
  ctx.beginPath();
  ctx.moveTo(-30, 62); ctx.quadraticCurveTo(-34, 6, 0, -6); ctx.quadraticCurveTo(34, 6, 30, 62);
  ctx.closePath(); ctx.fillStyle = '#e9b93c'; ctx.fill();
  ctx.strokeStyle = '#9a7414'; ctx.lineWidth = 4; ctx.stroke();
  ellipse(ctx, 0, 70, 12, 12, '#9a7414');
  ctx.restore();
  if (rung) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(x, y - 40, 70 + i * 44 + (t / 12 + i * 30) % 44, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,226,122,${0.55 - i * 0.16})`; ctx.lineWidth = 4; ctx.stroke();
    }
  }
}

function drawLandmarks(ctx, cam, t, state) {
  ctx.save(); ctx.translate(-cam.x, -cam.y);
  for (const f of meadowFlowers) {
    if (f.x < cam.x - 40 || f.x > cam.x + VIEW_W + 40 || f.y < cam.y - 40 || f.y > cam.y + VIEW_H + 40) continue;
    ctx.fillStyle = ['#ffd94d', '#ff9ec4', '#ffffff', '#c4a3ff'][Math.floor(f.r * 4)];
    ctx.beginPath(); ctx.arc(f.x, f.y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  for (const rock of shoreRocks) {
    if (rock.x < cam.x - 60 || rock.x > cam.x + VIEW_W + 60 || rock.y < cam.y - 60 || rock.y > cam.y + VIEW_H + 60) continue;
    if (isOnWater(rock.x, rock.y)) continue;
    ellipse(ctx, rock.x, rock.y, 16 + rock.r * 22, 11 + rock.r * 12, '#9a938a');
  }
  for (const [hx, hy, roof] of villageHouses) drawHouse(ctx, hx, hy, roof);
  // Village well, the heart of Tallow Village.
  ellipse(ctx, 620, 1780, 46, 30, '#8a8a8a');
  ellipse(ctx, 620, 1774, 34, 20, '#2e5a78');
  ctx.fillStyle = '#6b4a2a'; ctx.fillRect(584, 1706, 8, 62); ctx.fillRect(648, 1706, 8, 62);
  ctx.beginPath(); ctx.moveTo(566, 1712); ctx.lineTo(620, 1668); ctx.lineTo(674, 1712); ctx.closePath();
  ctx.fillStyle = '#b5533c'; ctx.fill();
  drawWindmill(ctx, 1180, 1180, t);
  drawBeaconTower(ctx, 1960, 640, t, state.beaconLit);
  drawHarbour(ctx, 2380, 1560, t);
  drawShrine(ctx, 2960, 880, t, state.bellRung);
  // Whisper Grove: a ring of tall pines around a standing stone.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    drawPine(ctx, 700 + Math.cos(a) * 150, 620 + Math.sin(a) * 118, 1.35);
  }
  roundRect(ctx, 678, 556, 44, 96, 14, '#a8a094');
  label(ctx, '✦', 700, 606, 30, '#ffe27a');
  // Ember shards still waiting to be gathered.
  for (const shard of emberShardSpots) {
    if (state.shards.has(shard.id)) continue;
    const bob = Math.sin(t / 320 + shard.x) * 7;
    const glow = ctx.createRadialGradient(shard.x, shard.y + bob, 2, shard.x, shard.y + bob, 52);
    glow.addColorStop(0, 'rgba(255,170,50,.95)'); glow.addColorStop(1, 'rgba(255,120,20,0)');
    ellipse(ctx, shard.x, shard.y + bob, 52, 52, glow);
    ctx.save(); ctx.translate(shard.x, shard.y + bob); ctx.rotate(Math.PI / 4);
    roundRect(ctx, -14, -14, 28, 28, 5, '#ffb03a');
    ctx.strokeStyle = '#fff2cc'; ctx.lineWidth = 3; ctx.strokeRect(-14, -14, 28, 28);
    ctx.restore();
    label(ctx, 'ember shard', shard.x, shard.y + bob - 34, 14, '#ffe2a3');
  }
  // Forest, drawn after the road so the road runs through clearings.
  for (const pine of pineForest) {
    if (pine.x < cam.x - 80 || pine.x > cam.x + VIEW_W + 80 || pine.y < cam.y - 120 || pine.y > cam.y + VIEW_H + 80) continue;
    if (Math.hypot(pine.x - 620, pine.y - 1780) < 330) continue;
    if (Math.hypot(pine.x - 1180, pine.y - 1180) < 230) continue;
    if (Math.hypot(pine.x - 1960, pine.y - 640) < 360) continue;
    if (Math.hypot(pine.x - 2380, pine.y - 1560) < 300) continue;
    drawPine(ctx, pine.x, pine.y, 0.75 + pine.r * 0.7);
  }
  for (const mark of landmarkLore) {
    const dy = mark.kind === 'beacon' ? 150 : mark.kind === 'shrine' ? 118 : 128;
    label(ctx, mark.name, mark.x, mark.y + dy, 19);
  }
  ctx.restore();
}

function drawVillager(ctx, npc, t) {
  const bob = Math.sin(t / 420 + npc.x) * 2.4;
  ellipse(ctx, npc.x, npc.y + 30, 22, 8, 'rgba(20,40,20,.3)');
  ctx.beginPath();
  ctx.moveTo(npc.x - 17, npc.y + 30); ctx.quadraticCurveTo(npc.x, npc.y - 26 + bob, npc.x + 17, npc.y + 30);
  ctx.closePath(); ctx.fillStyle = npc.coat; ctx.fill();
  ctx.beginPath(); ctx.arc(npc.x, npc.y - 30 + bob, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#f2c79b'; ctx.fill();
  ctx.beginPath(); ctx.arc(npc.x, npc.y - 37 + bob, 14, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#5a4632'; ctx.fill();
  label(ctx, npc.name, npc.x, npc.y - 56 + bob, 14);
}

function drawHorse(ctx, horse, t, mounted) {
  const { x, y } = horse;
  const gait = mounted ? Math.sin(t / 110) * 7 : Math.sin(t / 600) * 2;
  ellipse(ctx, x, y + 34, 62, 14, 'rgba(20,40,20,.3)');
  ctx.strokeStyle = '#7a4a26'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  for (const [lx, ph] of [[-38, 0], [-22, 3], [30, 3], [46, 0]]) {
    ctx.beginPath(); ctx.moveTo(x + lx, y + 12);
    ctx.lineTo(x + lx + Math.sin(t / 110 + ph) * (mounted ? 14 : 2), y + 44); ctx.stroke();
  }
  ellipse(ctx, x, y, 66, 30, '#9c6236');
  ctx.save(); ctx.translate(x + 58, y - 26); ctx.rotate(-0.6);
  ellipse(ctx, 16, 0, 34, 16, '#9c6236');
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(x + 74, y - 58); ctx.lineTo(x + 84, y - 84); ctx.lineTo(x + 94, y - 56); ctx.closePath();
  ctx.fillStyle = '#7a4a26'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + 86, y - 48, 4.5, 0, Math.PI * 2); ctx.fillStyle = '#241a10'; ctx.fill();
  ctx.strokeStyle = '#4c2f16'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x - 62, y - 12);
  ctx.quadraticCurveTo(x - 92, y + 16 + gait, x - 84, y + 46); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 30, y - 30);
  ctx.quadraticCurveTo(x + 52, y - 62, x + 78, y - 66); ctx.stroke();
  roundRect(ctx, x - 26, y - 36, 54, 30, 8, '#b5533c');
  roundRect(ctx, x - 18, y - 44, 38, 16, 6, '#6b4a2a');
  if (!mounted) label(ctx, 'Bramble · F to ride', x, y - 66, 15, '#ffe2a3');
}

function drawSailboat(ctx, boat, t, sailing) {
  const { x, y } = boat;
  const bob = Math.sin(t / 480) * 4;
  if (sailing) {
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x - 70 - i * 42, y + 26 + i * 7);
      ctx.quadraticCurveTo(x - 104 - i * 42, y + 12 + i * 7, x - 138 - i * 42, y + 28 + i * 7);
      ctx.stroke();
    }
  }
  ellipse(ctx, x, y + 34 + bob, 92, 18, 'rgba(16,52,74,.35)');
  ctx.beginPath();
  ctx.moveTo(x - 96, y + bob); ctx.lineTo(x + 96, y + bob);
  ctx.quadraticCurveTo(x + 62, y + 48 + bob, x, y + 52 + bob);
  ctx.quadraticCurveTo(x - 62, y + 48 + bob, x - 96, y + bob);
  ctx.closePath(); ctx.fillStyle = '#8a5a34'; ctx.fill();
  ctx.strokeStyle = '#5f3c1f'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#c24b3a'; ctx.fillRect(x - 96, y - 6 + bob, 192, 12);
  ctx.strokeStyle = '#5f3c1f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x, y + bob); ctx.lineTo(x, y - 148 + bob); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 8, y - 144 + bob); ctx.quadraticCurveTo(x + 128, y - 70 + bob, x + 8, y - 14 + bob);
  ctx.closePath(); ctx.fillStyle = '#fff6dd'; ctx.fill();
  ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 132 + bob); ctx.quadraticCurveTo(x - 100, y - 70 + bob, x - 8, y - 14 + bob);
  ctx.closePath(); ctx.fillStyle = '#f3d9a0'; ctx.fill(); ctx.stroke();
  label(ctx, '✦', x + 34, y - 74 + bob, 34, '#e9a13c');
  ctx.beginPath(); ctx.moveTo(x, y - 148 + bob); ctx.lineTo(x + 40, y - 136 + bob); ctx.lineTo(x, y - 124 + bob);
  ctx.closePath(); ctx.fillStyle = '#c24b3a'; ctx.fill();
  if (!sailing) label(ctx, "Odo's sailboat · F to sail", x, y - 172 + bob, 15, '#ffe2a3');
}

function drawWren(ctx, hero, t, mode) {
  const { x, y } = hero;
  const step = hero.moving ? Math.sin(t / 95) * 6 : Math.sin(t / 500) * 1.6;
  const lift = mode === 'horse' ? -58 : mode === 'boat' ? -6 : 0;
  ellipse(ctx, x, y + 34, 26, 9, 'rgba(20,40,20,.35)');
  ctx.save(); ctx.translate(x, y + lift + step * 0.3);
  // Teal travelling cloak with a gold clasp.
  ctx.beginPath();
  ctx.moveTo(-21, 34); ctx.quadraticCurveTo(-26, -22, 0, -30);
  ctx.quadraticCurveTo(26, -22, 21, 34); ctx.quadraticCurveTo(0, 24, -21, 34);
  ctx.closePath(); ctx.fillStyle = '#1f7a72'; ctx.fill();
  ctx.strokeStyle = '#14544e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -14, 6, 0, Math.PI * 2); ctx.fillStyle = '#ffd94d'; ctx.fill();
  // Head, hair and the wide lantern-keeper hat.
  ctx.beginPath(); ctx.arc(0, -42, 16, 0, Math.PI * 2); ctx.fillStyle = '#f2c79b'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -47, 16, Math.PI * 0.95, Math.PI * 2.05); ctx.fillStyle = '#7a3b1e'; ctx.fill();
  ellipse(ctx, 0, -54, 30, 8, '#c98a2d');
  ctx.beginPath(); ctx.moveTo(-17, -54); ctx.quadraticCurveTo(0, -82, 17, -54); ctx.closePath();
  ctx.fillStyle = '#e0a83e'; ctx.fill();
  ctx.beginPath(); ctx.arc(-6, -42, 2.6, 0, Math.PI * 2); ctx.arc(6, -42, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#241a10'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -36, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#9a5a3a'; ctx.lineWidth = 2.4; ctx.stroke();
  // The lantern on its staff, swinging as she walks.
  const swing = Math.sin(t / 300) * 0.16;
  ctx.save(); ctx.translate(24, -18); ctx.rotate(swing);
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(6, -52); ctx.stroke();
  const glow = ctx.createRadialGradient(10, -40, 2, 10, -40, 58);
  glow.addColorStop(0, 'rgba(255,214,90,.95)'); glow.addColorStop(1, 'rgba(255,160,40,0)');
  ellipse(ctx, 10, -40, 58, 58, glow);
  roundRect(ctx, -2, -56, 24, 32, 5, '#37424e');
  roundRect(ctx, 2, -51, 16, 22, 4, '#ffe27a');
  ctx.restore();
  // Boots mid-stride on foot.
  if (mode === 'foot') {
    ellipse(ctx, -10 + step, 38, 10, 6, '#5a3a1e');
    ellipse(ctx, 10 - step, 38, 10, 6, '#5a3a1e');
  }
  ctx.restore();
  label(ctx, 'Wren', x, y + lift - 96, 16, '#ffffff');
}

function drawVillagers(ctx, cam, t) {
  ctx.save(); ctx.translate(-cam.x, -cam.y);
  for (const npc of npcVillagers) drawVillager(ctx, npc, t);
  ctx.restore();
}

