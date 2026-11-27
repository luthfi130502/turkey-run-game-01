// Turkey Escape — the renderer: every pixel on the canvas.
// One job: draw the farm, the turkey, the farmer, the dangers and the
// screens, in the stage's own autumn palette. No game rules live here.
'use strict';

function makeTurkeyRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const W = TURKEY_CONFIG.canvasWidth;
  const H = TURKEY_CONFIG.canvasHeight;

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSky(stage, world) {
    const grad = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    grad.addColorStop(0, stage.skyTop);
    grad.addColorStop(1, stage.sky);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H * 0.62);
    ctx.fillStyle = 'rgba(255,244,214,0.9)';
    for (const cloud of world.clouds) {
      ctx.beginPath();
      ctx.ellipse(cloud.x, cloud.y, 46 * cloud.scale, 16 * cloud.scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cloud.x + 26 * cloud.scale, cloud.y + 6, 30 * cloud.scale, 12 * cloud.scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(W - 92, 66, 30, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGround(stage, world) {
    ctx.fillStyle = stage.grass;
    ctx.fillRect(0, TURKEY_CONFIG.groundTop - 26, W, 34);
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, TURKEY_CONFIG.groundTop + 8, W, H - TURKEY_CONFIG.groundTop - 8);
    ctx.strokeStyle = 'rgba(60,32,10,0.25)';
    ctx.lineWidth = 2;
    for (let lane = 0; lane < TURKEY_CONFIG.laneCount; lane += 1) {
      const y = laneY(lane);
      ctx.beginPath();
      ctx.setLineDash([14, 18]);
      ctx.moveTo(0, y + 34);
      ctx.lineTo(W, y + 34);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(60,32,10,0.18)';
    for (const tree of world.trees) {
      const base = TURKEY_CONFIG.groundTop - 8;
      ctx.fillRect(tree.x - 4, base - 46 * tree.scale, 8, 46 * tree.scale);
      ctx.beginPath();
      ctx.arc(tree.x, base - 62 * tree.scale, 30 * tree.scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(0, TURKEY_CONFIG.groundTop - 30, W, 6);
    ctx.fillStyle = '#5d3a1a';
    for (let x = 20; x < W; x += 90) {
      ctx.fillRect(x, TURKEY_CONFIG.groundTop - 30, 6, 6);
    }
  }

  function drawTurkey(turkey, time) {
    const x = turkey.x;
    const y = turkey.y;
    const bob = turkey.jumping ? 0 : Math.sin(time * 14) * 3;
    const squash = 1 - turkey.squash * 0.6;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(1, squash);
    if (turkey.invulnerable > 0 && Math.floor(time * 10) % 2 === 0) ctx.globalAlpha = 0.45;
    const P = TURKEY_PALETTE;
    ctx.fillStyle = P.featherRed;
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(-26, -6);
      ctx.rotate(i * 0.42 - 0.1);
      ctx.beginPath();
      ctx.ellipse(-16, 0, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = P.turkeyBrown;
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(-4, 12, 22, 12, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#e8c98a';
    ctx.beginPath();
    ctx.arc(24, -22, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2b234';
    ctx.beginPath();
    ctx.moveTo(36, -24);
    ctx.lineTo(50, -19);
    ctx.lineTo(36, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c23b22';
    ctx.beginPath();
    ctx.ellipse(34, -12, 4, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(28, -26, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = P.featherOrange;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(-22, 34 + (turkey.jumping ? -6 : 0));
    ctx.moveTo(10, 20);
    ctx.lineTo(14, 34);
    ctx.stroke();
    ctx.restore();
  }

  function drawFarmer(world) {
    const turkey = world.turkey;
    const x = turkey.x - world.farmer.gap - 46;
    const y = laneY(turkey.lane);
    const t = world.time;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 12) * 2);
    ctx.fillStyle = '#3a6ea5';
    ctx.beginPath();
    ctx.ellipse(0, 2, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(16, -22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.moveTo(2, -30);
    ctx.lineTo(30, -30);
    ctx.lineTo(28, -40);
    ctx.lineTo(4, -40);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(0, -32, 32, 5);
    ctx.fillStyle = '#1c1210';
    ctx.beginPath();
    ctx.arc(20, -24, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, 18);
    ctx.lineTo(-16, 34);
    ctx.moveTo(8, 20);
    ctx.lineTo(14, 34);
    ctx.stroke();
    if (world.farmer.mood === 'closing in' || world.farmer.mood === 'spotted') {
      ctx.fillStyle = '#ff5340';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 16, -52);
    }
    ctx.restore();
  }

  function drawObstacle(obstacle) {
    const y = laneY(obstacle.lane);
    const x = obstacle.x;
    ctx.save();
    ctx.translate(x, y);
    if (obstacle.kind === 'hay') {
      ctx.fillStyle = '#e0a83c';
      ctx.beginPath();
      ctx.ellipse(0, -14, 34, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87a22';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 12, -38);
        ctx.lineTo(i * 12, 8);
        ctx.stroke();
      }
    } else if (obstacle.kind === 'fence') {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(-13, -74, 8, 74);
      ctx.fillRect(5, -74, 8, 74);
      ctx.fillRect(-18, -66, 36, 7);
      ctx.fillRect(-18, -40, 36, 7);
    } else if (obstacle.kind === 'puddle') {
      ctx.fillStyle = '#6a4a2f';
      ctx.beginPath();
      ctx.ellipse(0, 4, 44, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a6a42';
      ctx.beginPath();
      ctx.ellipse(-10, 2, 20, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (obstacle.kind === 'oven') {
      ctx.fillStyle = '#3c3c46';
      roundRect(-42, -96, 84, 96, 8);
      ctx.fill();
      ctx.fillStyle = '#181820';
      roundRect(-32, -70, 64, 40, 5);
      ctx.fill();
      ctx.fillStyle = '#ff7b2e';
      ctx.beginPath();
      ctx.moveTo(-24, -34);
      ctx.quadraticCurveTo(-12, -58, 0, -34);
      ctx.quadraticCurveTo(12, -58, 24, -34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff5340';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', 0, -104);
    } else if (obstacle.kind === 'knife') {
      const sway = Math.sin(obstacle.wobble) * 0.22;
      ctx.rotate(sway);
      ctx.fillStyle = '#c8ccd4';
      ctx.beginPath();
      ctx.moveTo(-4, -92);
      ctx.lineTo(12, -92);
      ctx.lineTo(2, -20);
      ctx.lineTo(-4, -20);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(-6, -20, 14, 20);
      ctx.fillStyle = '#ff5340';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 4, -100);
    }
    ctx.restore();
  }

  function drawCorn(corn) {
    const y = laneY(corn.lane) - 6 + Math.sin(corn.bob) * 4;
    ctx.save();
    ctx.translate(corn.x, y);
    ctx.fillStyle = '#f2b234';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(i * 4, -4 + Math.abs(i) * 4, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHud(world) {
    const P = TURKEY_PALETTE;
    ctx.fillStyle = P.hudPanel;
    roundRect(14, 12, 300, 62, 12);
    ctx.fill();
    ctx.fillStyle = P.hudText;
    ctx.textAlign = 'left';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('SCORE ' + Math.floor(world.score), 28, 38);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(Math.floor(world.distance) + ' m  ·  ' + world.stage.name, 28, 62);
    ctx.fillStyle = P.hudPanel;
    roundRect(W - 214, 12, 200, 62, 12);
    ctx.fill();
    ctx.fillStyle = P.hudText;
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('♥'.repeat(Math.max(0, world.hearts)) + '♡'.repeat(Math.max(0, 3 - world.hearts)), W - 28, 38);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('COMBO x' + world.combo, W - 28, 62);
    const danger = world.farmer.gap < 90;
    ctx.fillStyle = danger ? P.danger : 'rgba(46,26,12,0.72)';
    roundRect(14, H - 44, 250, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      danger ? '⚠ FARMER RIGHT BEHIND YOU!' : 'Farmer: ' + world.farmer.mood,
      26, H - 24,
    );
    if (world.messageTimer > 0 && world.message) {
      ctx.fillStyle = 'rgba(46,26,12,0.8)';
      const mw = Math.min(620, ctx.measureText(world.message).width + 36);
      roundRect((W - mw) / 2, 92, mw, 38, 12);
      ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.font = 'bold 17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(world.message, W / 2, 117);
    }
    ctx.fillStyle = P.hudText;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.stage.label, W / 2, H - 52);
  }

  function drawTitle(world) {
    ctx.fillStyle = 'rgba(40,20,8,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('🦃 TURKEY ESCAPE', W / 2, 150);
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('Run, Gobbles — Thanksgiving is coming for YOU!', W / 2, 196);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Dodge the hay, the fences, the oven and the carving knife.', W / 2, 250);
    ctx.fillText('Outrun the farmer for 1,500 m and reach the forest — freedom!', W / 2, 278);
    ctx.fillStyle = '#8fd14f';
    roundRect(W / 2 - 150, 320, 300, 56, 14);
    ctx.fill();
    ctx.fillStyle = '#1c2b08';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('▶  START THE RUN', W / 2, 356);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('↑ ↓ switch lane   ·   SPACE jump   ·   → dash   ·   touch buttons work too', W / 2, 414);
    ctx.fillText('Grab corn for points — three clean dodges in a row push the farmer back.', W / 2, 442);
  }

  function drawEnd(world, escaped) {
    ctx.fillStyle = escaped ? 'rgba(20,60,20,0.62)' : 'rgba(60,10,5,0.66)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 58px system-ui, sans-serif';
    ctx.fillText(escaped ? '🎉 ESCAPED!' : '😱 CAUGHT!', W / 2, 168);
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText(
      escaped
        ? 'Gobbles reached the forest. Thanksgiving is cancelled!'
        : 'The farmer got Gobbles… but every great escape deserves a retry.',
      W / 2, 214,
    );
    ctx.fillStyle = '#fff3d6';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Score: ' + Math.floor(world.score) + '   ·   Distance: ' + Math.floor(world.distance) + ' m   ·   Best combo: x' + world.bestCombo, W / 2, 262);
    ctx.fillStyle = '#8fd14f';
    roundRect(W / 2 - 150, 306, 300, 56, 14);
    ctx.fill();
    ctx.fillStyle = '#1c2b08';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('↻  RUN AGAIN', W / 2, 342);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Press ENTER or tap the button to run again.', W / 2, 402);
  }

  function render(world) {
    const stage = world.stage;
    ctx.clearRect(0, 0, W, H);
    drawSky(stage, world);
    drawGround(stage, world);
    if (world.state === 'title') {
      // Title scene: the farmer chases Gobbles in from the left while the
      // turkey waits at the right, clear of the title text and the button.
      const turkeyX = W - 150;
      drawTurkey({ ...world.turkey, x: turkeyX, y: laneY(1) }, world.time);
      drawFarmer({
        ...world,
        farmer: { gap: turkeyX - 130, mood: 'searching' },
        turkey: { ...world.turkey, x: turkeyX },
      });
      drawTitle(world);
      return;
    }
    for (const corn of world.corns) drawCorn(corn);
    for (const obstacle of world.obstacles) drawObstacle(obstacle);
    drawFarmer(world);
    drawTurkey(world.turkey, world.time);
    drawHud(world);
    if (world.state === 'caught') drawEnd(world, false);
    if (world.state === 'escaped') drawEnd(world, true);
  }

  return { render };
}
