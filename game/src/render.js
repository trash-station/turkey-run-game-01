// Every pixel of Gobble's Great Escape, drawn on one canvas: the farmyard, the
// barn and the kitchen, the turkey, Farmer Bram, the obstacles, the HUD and the
// title / pause / caught / escaped screens. All art is code-drawn; no images.
import { CORN, ESCAPE_DISTANCE, FIELD, FONT, FONT_DISPLAY, PALETTE, PLAYER, STAGES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WON = 'won';

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function heart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -5, -10, 0, -4);
  ctx.bezierCurveTo(5, -10, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = filled ? PALETTE.wattle : 'rgba(255, 243, 214, 0.25)';
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const scale = { x: 1, y: 1 };

  function fit() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    scale.x = canvas.width / FIELD.width;
    scale.y = canvas.height / FIELD.height;
  }

  function skyAndGround(stage, distance) {
    const s = STAGES[stage];
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    grad.addColorStop(0, s.skyTop);
    grad.addColorStop(1, s.sky);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    if (stage === 0) {
      // Sun and drifting clouds.
      ctx.fillStyle = '#fff2b0';
      ctx.beginPath();
      ctx.arc(1080, 110, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 4; i += 1) {
        const cx = ((i * 340 - distance * 8) % 1400 + 1400) % 1400 - 60;
        const cy = 70 + i * 42;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 44, cy + 8, 48, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Rolling hills and the red barn on the horizon.
      ctx.fillStyle = '#8fbf5a';
      ctx.beginPath();
      ctx.moveTo(0, 560);
      for (let x = 0; x <= FIELD.width; x += 40) ctx.lineTo(x, 560 - Math.sin((x + distance * 14) * 0.004) * 26);
      ctx.lineTo(FIELD.width, FIELD.groundY);
      ctx.lineTo(0, FIELD.groundY);
      ctx.fill();
      const barnX = 980 - ((distance * 14) % 1500);
      ctx.fillStyle = '#a83c2a';
      ctx.fillRect(barnX, 470, 120, 90);
      ctx.beginPath();
      ctx.moveTo(barnX - 10, 470);
      ctx.lineTo(barnX + 60, 420);
      ctx.lineTo(barnX + 130, 470);
      ctx.closePath();
      ctx.fillStyle = '#7d2c1e';
      ctx.fill();
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(barnX + 48, 500, 24, 24);
    } else if (stage === 1) {
      // Barn interior: plank walls, beams, a round window with a light shaft.
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, 0, 4, FIELD.groundY);
      ctx.fillStyle = '#5d3a22';
      ctx.fillRect(0, 120, FIELD.width, 26);
      ctx.fillRect(0, 300, FIELD.width, 22);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(640, 180, 64, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 233, 168, 0.16)';
      ctx.beginPath();
      ctx.moveTo(580, 180);
      ctx.lineTo(700, 180);
      ctx.lineTo(820, FIELD.groundY);
      ctx.lineTo(460, FIELD.groundY);
      ctx.closePath();
      ctx.fill();
      // Hanging lanterns.
      for (const lx of [220, 1060]) {
        ctx.strokeStyle = '#3a2415';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, 70);
        ctx.stroke();
        ctx.fillStyle = '#ffca55';
        ctx.beginPath();
        ctx.arc(lx, 88, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Kitchen: tile wall, a window, hanging pots, a checkered floor line.
      ctx.fillStyle = 'rgba(120, 90, 50, 0.25)';
      for (let x = 0; x < FIELD.width; x += 80) ctx.fillRect(x, 0, 2, 480);
      for (let y = 0; y < 480; y += 80) ctx.fillRect(0, y, FIELD.width, 2);
      ctx.fillStyle = '#bfe3f2';
      ctx.fillRect(120, 80, 190, 150);
      ctx.fillStyle = '#7fb8d9';
      ctx.fillRect(120, 80, 190, 150);
      ctx.fillStyle = '#fff3d6';
      ctx.fillRect(210, 80, 8, 150);
      ctx.fillRect(120, 148, 190, 8);
      ctx.fillStyle = '#fff2b0';
      ctx.beginPath();
      ctx.arc(270, 130, 26, 0, Math.PI * 2);
      ctx.fill();
      // Hanging pans.
      ctx.strokeStyle = '#5a4a38';
      ctx.lineWidth = 4;
      for (const px of [520, 640, 760]) {
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, 60);
        ctx.stroke();
        ctx.fillStyle = '#6b6b72';
        ctx.beginPath();
        ctx.arc(px, 92, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3f3f46';
        ctx.beginPath();
        ctx.arc(px, 92, 20, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8a6a3e';
      ctx.fillRect(0, 470, FIELD.width, 14);
    }
    // Ground.
    ctx.fillStyle = s.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = s.groundDark;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let x = 0; x < FIELD.width; x += 90) {
      const gx = x - ((distance * 28) % 90);
      ctx.fillRect(gx, FIELD.groundY + 26, 34, 5);
    }
  }

  function drawTurkey(x, y, time, sliding, dashing, invulnerable) {
    // While invulnerable the turkey blinks — but it only fades, it never
    // vanishes, so the player (and a screenshot) can always see it.
    const blinkOff = invulnerable && Math.floor(time * 14) % 2 === 0;
    ctx.save();
    if (blinkOff) ctx.globalAlpha = 0.35;
    ctx.translate(x, y);
    const run = Math.sin(time * 22);
    if (sliding) {
      // Low slide: body flat, tail up, feet forward.
      ctx.fillStyle = PALETTE.turkeyDark;
      ctx.beginPath();
      ctx.ellipse(-6, -16, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.feather[1];
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.ellipse(-36 - i * 6, -26 - i * 4, 16, 7, -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.head;
      ctx.beginPath();
      ctx.arc(26, -22, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.beak;
      ctx.beginPath();
      ctx.moveTo(34, -24);
      ctx.lineTo(46, -20);
      ctx.lineTo(34, -16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.wattle;
      ctx.beginPath();
      ctx.arc(30, -12, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b1d12';
      ctx.beginPath();
      ctx.arc(28, -25, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    const bob = dashing ? 0 : Math.abs(Math.sin(time * 22)) * 3;
    // Tail fan.
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.translate(-22, -26);
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.feather[i % PALETTE.feather.length];
      ctx.beginPath();
      ctx.ellipse(-16, 0, 22, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e8a33c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const legSwing = dashing ? 10 : 8;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 + run * legSwing, 0);
    ctx.moveTo(8, -8);
    ctx.lineTo(8 - run * legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = PALETTE.turkey;
    ctx.beginPath();
    ctx.ellipse(0, -30 - bob, 30, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(2, -24 - bob, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping.
    ctx.save();
    ctx.translate(-2, -32 - bob);
    ctx.rotate(-0.3 + run * 0.25);
    ctx.fillStyle = '#7d4a24';
    ctx.beginPath();
    ctx.ellipse(-6, 0, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Neck and head.
    ctx.fillStyle = PALETTE.turkey;
    ctx.fillRect(16, -62 - bob, 12, 26);
    ctx.fillStyle = PALETTE.head;
    ctx.beginPath();
    ctx.arc(24, -64 - bob, 13, 0, Math.PI * 2);
    ctx.fill();
    // Wattle and beak.
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.arc(28, -52 - bob, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(34, -68 - bob);
    ctx.lineTo(48, -62 - bob);
    ctx.lineTo(34, -58 - bob);
    ctx.closePath();
    ctx.fill();
    // Determined eye.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(27, -68 - bob, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b1d12';
    ctx.beginPath();
    ctx.arc(28.5, -68 - bob, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFarmer(x, y, time, threat, confused) {
    ctx.save();
    ctx.translate(x, y);
    const run = Math.sin(time * 20);
    // Legs.
    ctx.strokeStyle = '#2f4a6b';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.lineTo(-8 + run * 12, 0);
    ctx.moveTo(8, -34);
    ctx.lineTo(8 - run * 12, 0);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-20, -78, 40, 48);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-22, -96, 44, 26);
    // Arms: one pumping, one holding the knife.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-20, -88);
    ctx.lineTo(-34, -66 + run * 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(20, -88);
    ctx.lineTo(38, -70);
    ctx.stroke();
    // The carving knife, glinting.
    ctx.save();
    ctx.translate(38, -70);
    ctx.rotate(0.5);
    ctx.fillStyle = '#7a4a26';
    ctx.fillRect(0, -4, 14, 8);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(44, 0);
    ctx.lineTo(14, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Head, hat, moustache, angry brows.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -112, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(0, -124, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-13, -140, 26, 16);
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(-16, -116, 10, 5);
    ctx.fillRect(6, -116, 10, 5);
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, -112, 3, 0, Math.PI * 2);
    ctx.arc(8, -112, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b1d12';
    ctx.beginPath();
    ctx.arc(-5, -112, 1.6, 0, Math.PI * 2);
    ctx.arc(9, -112, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.ellipse(0, -102, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (confused) {
      ctx.fillStyle = PALETTE.ink;
      ctx.font = 'bold 30px ' + FONT_DISPLAY;
      ctx.textAlign = 'center';
      ctx.fillText('?', 0, -152);
    }
    ctx.restore();
    // Threat label.
    ctx.fillStyle = 'rgba(43, 29, 18, 0.75)';
    ctx.fillRect(x - 46, y - 168, 92, 20);
    ctx.fillStyle = threat > 0.7 ? '#ff6b5e' : '#fff3d6';
    ctx.font = 'bold 13px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('BRAM', x, y - 153);
  }

  function drawObstacle(e, time) {
    const ground = FIELD.groundY;
    ctx.save();
    switch (e.kind) {
      case 'fence': {
        ctx.fillStyle = '#8a6a3e';
        ctx.fillRect(e.x, ground - e.height, 8, e.height);
        ctx.fillRect(e.x + e.width - 8, ground - e.height, 8, e.height);
        ctx.fillStyle = '#a9804f';
        ctx.fillRect(e.x - 4, ground - e.height + 8, e.width + 8, 10);
        ctx.fillRect(e.x - 4, ground - e.height + 34, e.width + 8, 10);
        break;
      }
      case 'hay': {
        ctx.fillStyle = '#d9a441';
        ctx.beginPath();
        ctx.arc(e.x + e.width / 2, ground - e.height / 2, e.height / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b8862e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(e.x + e.width / 2, ground - e.height / 2, e.height / 2 - 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(e.x + e.width / 2, ground - e.height / 2, e.height / 2 - 18, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'puddle': {
        ctx.fillStyle = '#5aa3d9';
        ctx.beginPath();
        ctx.ellipse(e.x + e.width / 2, ground - 4, e.width / 2, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.ellipse(e.x + e.width / 2 - 20, ground - 6, 26, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'pumpkin': {
        ctx.fillStyle = '#e07b28';
        ctx.beginPath();
        ctx.ellipse(e.x + e.width / 2, ground - e.height / 2, e.width / 2, e.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b85c14';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(e.x + e.width / 2, ground - e.height / 2, e.width / 4, e.height / 2 - 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#5d8a37';
        ctx.fillRect(e.x + e.width / 2 - 3, ground - e.height - 8, 7, 12);
        break;
      }
      case 'crate':
      case 'pot': {
        if (e.kind === 'pot') {
          ctx.fillStyle = '#3f3f46';
          ctx.beginPath();
          ctx.ellipse(e.x + e.width / 2, ground - e.height, e.width / 2 + 6, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(e.x, ground - e.height, e.width, e.height);
          ctx.fillStyle = '#55555e';
          ctx.fillRect(e.x, ground - e.height, e.width, 10);
        } else {
          ctx.fillStyle = '#a9804f';
          ctx.fillRect(e.x, ground - e.height, e.width, e.height);
          ctx.strokeStyle = '#7d5a34';
          ctx.lineWidth = 4;
          ctx.strokeRect(e.x + 2, ground - e.height + 2, e.width - 4, e.height - 4);
          ctx.beginPath();
          ctx.moveTo(e.x, ground - e.height);
          ctx.lineTo(e.x + e.width, ground);
          ctx.moveTo(e.x + e.width, ground - e.height);
          ctx.lineTo(e.x, ground);
          ctx.stroke();
        }
        break;
      }
      case 'oven': {
        const fire = 0.5 + 0.5 * Math.sin(time * 6 + (e.firePhase || 0));
        ctx.fillStyle = PALETTE.oven;
        ctx.fillRect(e.x, ground - e.height, e.width, e.height);
        ctx.fillStyle = '#33333a';
        ctx.fillRect(e.x + 10, ground - e.height + 14, e.width - 20, 56);
        ctx.fillStyle = fire > 0.6 ? '#ffdd55' : '#ff9933';
        ctx.fillRect(e.x + 14, ground - e.height + 18, e.width - 28, 48);
        ctx.fillStyle = '#dfe5ec';
        ctx.fillRect(e.x + 10, ground - 34, e.width - 20, 10);
        ctx.fillStyle = '#2b2b31';
        ctx.beginPath();
        ctx.arc(e.x + e.width - 16, ground - e.height - 4, 7, 0, Math.PI * 2);
        ctx.fill();
        // Flames licking out of the top.
        for (let i = 0; i < 3; i += 1) {
          const fx = e.x + 24 + i * 34;
          const fh = 18 + fire * 26 + Math.sin(time * 9 + i * 2) * 6;
          ctx.fillStyle = PALETTE.ovenFire[i % 3];
          ctx.beginPath();
          ctx.moveTo(fx, ground - e.height);
          ctx.quadraticCurveTo(fx + 10, ground - e.height - fh, fx + 20, ground - e.height);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'cleaver': {
        ctx.strokeStyle = '#3a2415';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(e.x + e.width / 2, 0);
        ctx.lineTo(e.x + e.width / 2, e.y - e.height);
        ctx.stroke();
        ctx.fillStyle = '#5a3a22';
        ctx.fillRect(e.x + 4, e.y - e.height, e.width - 8, 22);
        ctx.fillStyle = PALETTE.knifeBlade;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y - e.height + 22);
        ctx.lineTo(e.x + e.width, e.y - e.height + 22);
        ctx.lineTo(e.x + e.width - 6, e.y);
        ctx.lineTo(e.x + 6, e.y);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'thrown': {
        ctx.save();
        ctx.translate(e.x + 17, e.y + 6);
        ctx.rotate(e.stuck ? 0.5 : time * 12);
        ctx.fillStyle = '#5a3a22';
        ctx.fillRect(-16, -4, 12, 8);
        ctx.fillStyle = PALETTE.knifeBlade;
        ctx.beginPath();
        ctx.moveTo(-4, -6);
        ctx.lineTo(18, 0);
        ctx.lineTo(-4, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }
      case 'corn': {
        ctx.save();
        ctx.translate(e.x + 13, e.y + 13);
        if (e.golden) {
          ctx.fillStyle = 'rgba(255, 217, 74, 0.35)';
          ctx.beginPath();
          ctx.arc(0, 0, 24 + Math.sin(time * 6) * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.rotate(0.6);
        ctx.fillStyle = e.golden ? PALETTE.gold : PALETTE.corn;
        ctx.beginPath();
        ctx.ellipse(0, 0, 13, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = PALETTE.cornHusk;
        ctx.beginPath();
        ctx.moveTo(-12, 2);
        ctx.lineTo(-20, 10);
        ctx.lineTo(-10, 8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }
      case 'haystack': {
        ctx.fillStyle = '#d9a441';
        ctx.beginPath();
        ctx.moveTo(e.x, FIELD.groundY);
        ctx.quadraticCurveTo(e.x + e.width / 2, FIELD.groundY - e.height - 24, e.x + e.width, FIELD.groundY);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#b8862e';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i += 1) {
          ctx.beginPath();
          ctx.moveTo(e.x + 14 + i * 20, FIELD.groundY - 10);
          ctx.lineTo(e.x + 20 + i * 20, FIELD.groundY - 46 - i * 6);
          ctx.stroke();
        }
        ctx.fillStyle = '#fff3d6';
        ctx.font = 'bold 13px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('HIDE!', e.x + e.width / 2, FIELD.groundY - e.height - 30);
        break;
      }
      case 'sauce': {
        ctx.fillStyle = '#d9382b';
        ctx.beginPath();
        ctx.ellipse(e.x + 15, e.y + 22, 13, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8a1f16';
        ctx.fillRect(e.x + 10, e.y, 10, 12);
        ctx.fillStyle = '#fff3d6';
        ctx.font = 'bold 11px ' + FONT;
        ctx.textAlign = 'center';
        ctx.fillText('HOT', e.x + 15, e.y + 26);
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }

  function drawHud(state, best) {
    const p = state.player;
    ctx.fillStyle = PALETTE.hudBg;
    ctx.fillRect(0, 0, FIELD.width, 64);
    ctx.fillStyle = PALETTE.hudText;
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px ' + FONT_DISPLAY;
    ctx.fillText('SCORE ' + state.score, 20, 40);
    ctx.font = '20px ' + FONT;
    ctx.fillText(Math.floor(state.distance) + ' m / ' + ESCAPE_DISTANCE + ' m', 240, 38);
    // Progress bar to the woods.
    ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
    ctx.fillRect(240, 46, 220, 8);
    ctx.fillStyle = PALETTE.good;
    ctx.fillRect(240, 46, 220 * clamp(state.distance / ESCAPE_DISTANCE, 0, 1), 8);
    // Stage name.
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px ' + FONT_DISPLAY;
    ctx.fillText(STAGES[state.stage].name, 640, 38);
    // Lives.
    for (let i = 0; i < 3; i += 1) heart(ctx, 1060 + i * 34, 32, 22, i < state.lives);
    // Dash meter.
    ctx.textAlign = 'right';
    ctx.font = 'bold 13px ' + FONT;
    ctx.fillStyle = PALETTE.hudText;
    ctx.fillText('DASH', 1236, 22);
    ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
    ctx.fillRect(1140, 28, 96, 8);
    ctx.fillStyle = p.dashCooldown <= 0 ? '#7fd4ff' : '#5a7a96';
    ctx.fillRect(1140, 28, 96 * (p.dashCooldown <= 0 ? 1 : 1 - p.dashCooldown / PLAYER.dashCooldown), 8);
    // Farmer threat bar, on its own dark pill so the label reads on any sky.
    ctx.fillStyle = 'rgba(43, 29, 18, 0.6)';
    ctx.fillRect(12, 70, 268, 24);
    ctx.textAlign = 'left';
    ctx.font = 'bold 13px ' + FONT;
    ctx.fillStyle = PALETTE.hudText;
    ctx.fillText('BRAM', 20, 88);
    ctx.fillStyle = 'rgba(255, 243, 214, 0.25)';
    ctx.fillRect(70, 76, 200, 12);
    ctx.fillStyle = state.threat > 0.7 ? '#ff6b5e' : state.threat > 0.4 ? '#ffca55' : '#7fae4c';
    ctx.fillRect(70, 76, 200 * clamp(state.threat, 0, 1), 12);
    if (state.threat > 0.7) {
      ctx.fillStyle = '#ff6b5e';
      ctx.font = 'bold 15px ' + FONT_DISPLAY;
      ctx.fillText("HE'S RIGHT BEHIND YOU!", 288, 88);
    }
    // Stage banner.
    if (state.stageBanner > 0) {
      ctx.save();
      ctx.globalAlpha = clamp(state.stageBanner, 0, 1);
      ctx.fillStyle = 'rgba(43, 29, 18, 0.55)';
      ctx.fillRect(0, 250, FIELD.width, 90);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = 'bold 44px ' + FONT_DISPLAY;
      ctx.textAlign = 'center';
      ctx.fillText(state.stageBannerText, 640, 300);
      ctx.font = '18px ' + FONT;
      ctx.fillText(state.stage === 2 ? 'The oven is lit. The knife is out. Run!' : state.stage === 1 ? 'Darker in here. Mind the cleavers.' : '', 640, 328);
      ctx.restore();
    }
    // Best distance, small.
    ctx.textAlign = 'right';
    ctx.font = '14px ' + FONT;
    ctx.fillStyle = 'rgba(255, 243, 214, 0.8)';
    ctx.fillText('BEST ' + Math.max(best, Math.floor(state.distance)) + ' m', 1260, 88);
  }

  function drawPanel(x, y, width, height) {
    ctx.fillStyle = 'rgba(43, 29, 18, 0.88)';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#e8a33c';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 4, y + 4, width - 8, height - 8);
  }

  function draw(state, screen, best, muted) {
    fit();
    ctx.setTransform(scale.x, 0, 0, scale.y, 0, 0);
    const time = state.time;
    const stage = state.stage;
    skyAndGround(stage, state.distance);

    // The farmer runs behind the turkey.
    const farmerX = PLAYER.x - 200 + state.threat * 150;
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_TITLE) {
      drawFarmer(farmerX, FIELD.groundY, time, state.threat, state.farmerConfused > 0);
    }

    // Entities.
    for (const e of state.entities) {
      if (e.active) drawObstacle(e, time);
    }

    // The turkey.
    const p = state.player;
    drawTurkey(p.x, p.y, time, p.sliding, p.dashTimer > 0, p.invulnerableTimer > 0);

    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
      drawHud(state, best);
      if (p.invulnerableTimer > 1.3) {
        ctx.fillStyle = 'rgba(217, 56, 43, 0.18)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      }
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(43, 29, 18, 0.6)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        drawPanel(440, 250, 400, 200);
        ctx.fillStyle = PALETTE.cream;
        ctx.font = 'bold 44px ' + FONT_DISPLAY;
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', 640, 320);
        ctx.font = '18px ' + FONT;
        ctx.fillText('P or click to keep running', 640, 360);
        ctx.fillText(muted ? 'Sound: OFF (M)' : 'Sound: ON (M)', 640, 392);
      }
      return;
    }

    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(43, 29, 18, 0.45)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel(290, 110, 700, 500);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 64px ' + FONT_DISPLAY;
      ctx.textAlign = 'center';
      ctx.fillText("GOBBLE'S", 640, 190);
      ctx.fillStyle = PALETTE.cream;
      ctx.fillText('GREAT ESCAPE', 640, 258);
      ctx.font = '20px ' + FONT;
      ctx.fillText('Thanksgiving is tomorrow. Bram has the knife.', 640, 300);
      ctx.fillText('Run 1,000 metres to the woods — or become dinner.', 640, 328);
      ctx.font = 'bold 18px ' + FONT;
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText('SPACE / CLICK — jump      ↓ — slide      SHIFT — dash', 640, 380);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '17px ' + FONT;
      ctx.fillText('Grab corn for points. Hide in haystacks to lose Bram.', 640, 414);
      ctx.fillText('Hot sauce makes you fast and untouchable. Mind the oven.', 640, 440);
      ctx.font = 'bold 22px ' + FONT_DISPLAY;
      ctx.fillStyle = '#7fd4ff';
      ctx.fillText(best > 0 ? 'Best escape: ' + best + ' m  —  press SPACE to run' : 'Press SPACE or click to run', 640, 500);
      ctx.font = '15px ' + FONT;
      ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
      ctx.fillText('A turkey, a farmer, and one very sharp knife. No turkeys were harmed in this game. Yet.', 640, 552);
      return;
    }

    if (screen === SCREEN_OVER) {
      ctx.fillStyle = 'rgba(43, 29, 18, 0.55)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel(340, 150, 600, 420);
      ctx.fillStyle = '#ff6b5e';
      ctx.font = 'bold 60px ' + FONT_DISPLAY;
      ctx.textAlign = 'center';
      ctx.fillText('CAUGHT!', 640, 240);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '21px ' + FONT;
      ctx.fillText('Bram wins this round. Dinner is served… almost.', 640, 282);
      ctx.font = 'bold 20px ' + FONT;
      ctx.fillText('Distance: ' + Math.floor(state.distance) + ' m    Score: ' + state.score, 640, 330);
      ctx.fillText('Corn: ' + state.cornCollected + '    Stumbles: ' + state.stumbles, 640, 362);
      ctx.font = '18px ' + FONT;
      ctx.fillText('Best escape: ' + Math.max(best, Math.floor(state.distance)) + ' m', 640, 398);
      ctx.font = 'bold 22px ' + FONT_DISPLAY;
      ctx.fillStyle = '#7fd4ff';
      ctx.fillText('Press R or click to run again', 640, 470);
      ctx.font = '15px ' + FONT;
      ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
      ctx.fillText('Tip: slide under cleavers, dash when Bram gets close.', 640, 512);
      return;
    }

    if (screen === SCREEN_WON) {
      ctx.fillStyle = 'rgba(30, 60, 30, 0.5)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      drawPanel(340, 150, 600, 420);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 60px ' + FONT_DISPLAY;
      ctx.textAlign = 'center';
      ctx.fillText('FREE RANGE!', 640, 240);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '21px ' + FONT;
      ctx.fillText('Gobble made it to the woods. Bram is still running.', 640, 282);
      ctx.font = 'bold 20px ' + FONT;
      ctx.fillText('Distance: 1,000 m    Score: ' + state.score, 640, 330);
      ctx.fillText('Corn: ' + state.cornCollected + '    Golden corn: ' + state.goldenCollected, 640, 362);
      ctx.font = '18px ' + FONT;
      ctx.fillText('Best escape: ' + Math.max(best, Math.floor(state.distance)) + ' m', 640, 398);
      ctx.font = 'bold 22px ' + FONT_DISPLAY;
      ctx.fillStyle = '#7fd4ff';
      ctx.fillText('Press R or click to run it back', 640, 470);
      ctx.font = '15px ' + FONT;
      ctx.fillStyle = 'rgba(255, 243, 214, 0.75)';
      ctx.fillText('Thanksgiving is cancelled. The turkey has left the farm.', 640, 512);
    }
  }

  return { draw };
}
