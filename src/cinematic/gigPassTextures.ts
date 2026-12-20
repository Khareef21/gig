import * as THREE from 'three';
import type { CinematicSkill, SkillSlug } from './data';

const CARD_W = 1024;
const CARD_H = 1440;

const RED = '#D71920';
const RED_DEEP = '#A30F18';
const RED_BRIGHT = '#FF3038';
const WHITE = '#FFFFFF';
const OFFWHITE = '#F5F5F5';
const BLACK = '#0A0A0A';
const BLACK_2 = '#171717';
const GREY = '#888888';

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function makeCanvas(w = CARD_W, h = CARD_H): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finishTexture(canvas: HTMLCanvasElement, anisotropy: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, anisotropy));
  tex.needsUpdate = true;
  return tex;
}

function drawBackdropPattern(ctx: CanvasRenderingContext2D, pattern: CinematicSkill['pattern']) {
  ctx.save();
  ctx.strokeStyle = WHITE;
  ctx.fillStyle = WHITE;
  if (pattern === 'grid') {
    ctx.globalAlpha = 0.045;
    ctx.lineWidth = 1.5;
    for (let x = 64; x < CARD_W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CARD_H);
      ctx.stroke();
    }
    for (let y = 64; y < CARD_H; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CARD_W, y);
      ctx.stroke();
    }
  } else if (pattern === 'dots') {
    ctx.globalAlpha = 0.08;
    for (let x = 56; x < CARD_W; x += 64) {
      for (let y = 56; y < CARD_H; y += 64) {
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pattern === 'diag') {
    ctx.globalAlpha = 0.045;
    ctx.lineWidth = 1.5;
    for (let d = -CARD_H; d < CARD_W + CARD_H; d += 72) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d - CARD_H * 0.65, CARD_H);
      ctx.stroke();
    }
  } else {
    ctx.globalAlpha = 0.04;
    for (let y = 40; y < CARD_H; y += 56) {
      ctx.fillRect(0, y, CARD_W, 1.5);
    }
  }
  ctx.restore();
}

/**
 * Draws a bespoke, skill-specific visual illustration panel inside the card (x=76, y=280, w=872, h=420).
 */
function drawSkillIllustration(ctx: CanvasRenderingContext2D, slug: SkillSlug) {
  const x = 76;
  const y = 276;
  const w = CARD_W - 152;
  const h = 426;

  ctx.save();
  drawRoundRect(ctx, x, y, w, h, 28);
  ctx.fillStyle = '#0F0F0F';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.clip();

  // Subtle corner red glow inside stage
  const g = ctx.createRadialGradient(x + w * 0.78, y + h * 0.22, 10, x + w * 0.78, y + h * 0.22, 340);
  g.addColorStop(0, 'rgba(215,25,32,0.28)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  switch (slug) {
    case 'video-editing': {
      // Preview frames strip + playhead + multi-track timeline
      const fw = 220;
      const fh = 128;
      for (let i = 0; i < 3; i++) {
        const fx = x + 36 + i * 246;
        drawRoundRect(ctx, fx, y + 36, fw, fh, 14);
        ctx.fillStyle = i === 1 ? '#241012' : '#1B1B1B';
        ctx.fill();
        ctx.strokeStyle = i === 1 ? RED_BRIGHT : 'rgba(255,255,255,0.18)';
        ctx.lineWidth = i === 1 ? 3 : 2;
        ctx.stroke();
        // Play triangle inside active frame
        if (i === 1) {
          ctx.fillStyle = WHITE;
          ctx.beginPath();
          ctx.moveTo(fx + fw / 2 - 14, y + 36 + fh / 2 - 20);
          ctx.lineTo(fx + fw / 2 + 22, y + 36 + fh / 2);
          ctx.lineTo(fx + fw / 2 - 14, y + 36 + fh / 2 + 20);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.fillRect(fx + 22, y + 66, 90, 12);
          ctx.fillRect(fx + 22, y + 90, 140, 8);
        }
      }
      // Timecode ruler
      ctx.fillStyle = GREY;
      ctx.font = '500 18px "DM Mono", monospace';
      for (let t = 0; t < 6; t++) {
        ctx.fillText(`00:0${t * 5}`, x + 42 + t * 136, y + 214);
        ctx.fillRect(x + 42 + t * 136, y + 222, 2, 10);
      }
      // Timeline tracks
      const tracks = [
        { top: 244, blocks: [{ l: 36, w: 220, c: RED }, { l: 270, w: 300, c: '#2E2E2E' }, { l: 584, w: 250, c: RED_DEEP }] },
        { top: 298, blocks: [{ l: 36, w: 150, c: '#333333' }, { l: 200, w: 390, c: WHITE }, { l: 604, w: 230, c: '#2A2A2A' }] },
        { top: 352, blocks: [{ l: 36, w: 420, c: '#262626' }, { l: 472, w: 362, c: '#3A3A3A' }] },
      ];
      tracks.forEach((tr) => {
        tr.blocks.forEach((b) => {
          drawRoundRect(ctx, x + b.l, y + tr.top, b.w, 38, 10);
          ctx.fillStyle = b.c;
          ctx.fill();
        });
      });
      // Red playhead line
      ctx.strokeStyle = RED_BRIGHT;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 392, y + 206);
      ctx.lineTo(x + 392, y + 402);
      ctx.stroke();
      ctx.fillStyle = RED_BRIGHT;
      ctx.beginPath();
      ctx.arc(x + 392, y + 206, 9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'project-building': {
      // Modular architecture nodes + connection lines + build badge
      const nodes = [
        { nx: 120, ny: 112, label: 'BRIEF', w: 168, active: false },
        { nx: 352, ny: 62, label: 'CORE APP', w: 196, active: true },
        { nx: 352, ny: 214, label: 'MODULES', w: 196, active: false },
        { nx: 628, ny: 138, label: 'DELIVERY', w: 196, active: true },
      ];
      // Edges
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 3.5;
      const drawEdge = (x1: number, y1: number, x2: number, y2: number, red = false) => {
        ctx.save();
        if (red) ctx.strokeStyle = RED_BRIGHT;
        ctx.beginPath();
        ctx.moveTo(x + x1, y + y1);
        ctx.bezierCurveTo(x + (x1 + x2) / 2, y + y1, x + (x1 + x2) / 2, y + y2, x + x2, y + y2);
        ctx.stroke();
        ctx.restore();
      };
      drawEdge(288, 152, 352, 102, true);
      drawEdge(288, 152, 352, 254, false);
      drawEdge(548, 102, 628, 178, true);
      drawEdge(548, 254, 628, 178, false);

      nodes.forEach((n) => {
        drawRoundRect(ctx, x + n.nx, y + n.ny, n.w, 80, 18);
        ctx.fillStyle = n.active ? '#241012' : '#1A1A1A';
        ctx.fill();
        ctx.strokeStyle = n.active ? RED_BRIGHT : 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = n.active ? WHITE : '#D4D4D4';
        ctx.font = '700 22px "DM Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(n.label, x + n.nx + n.w / 2, y + n.ny + 48);
      });
      ctx.textAlign = 'left';
      // Bottom build progress strip
      drawRoundRect(ctx, x + 56, y + 332, w - 112, 52, 14);
      ctx.fillStyle = '#181818';
      ctx.fill();
      drawRoundRect(ctx, x + 76, y + 350, (w - 152) * 0.78, 16, 8);
      ctx.fillStyle = RED;
      ctx.fill();
      break;
    }

    case 'online-tutoring': {
      // Digital classroom board + live lesson + participant tiles
      drawRoundRect(ctx, x + 38, y + 38, 560, 290, 20);
      ctx.fillStyle = '#181818';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.stroke();

      // Whiteboard lesson formula & diagram
      ctx.fillStyle = RED_BRIGHT;
      ctx.font = '600 20px "DM Mono", monospace';
      ctx.fillText('LIVE BOARD // LESSON 04', x + 70, y + 84);
      ctx.fillStyle = WHITE;
      ctx.font = '700 44px "Sora", sans-serif';
      ctx.fillText('f(x) = ax + b', x + 70, y + 162);
      ctx.strokeStyle = WHITE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 70, y + 266);
      ctx.lineTo(x + 290, y + 266);
      ctx.moveTo(x + 70, y + 266);
      ctx.lineTo(x + 70, y + 190);
      ctx.stroke();
      ctx.strokeStyle = RED_BRIGHT;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 84, y + 256);
      ctx.lineTo(x + 270, y + 198);
      ctx.stroke();

      // Side video tiles
      for (let i = 0; i < 3; i++) {
        drawRoundRect(ctx, x + 628, y + 38 + i * 102, 206, 86, 14);
        ctx.fillStyle = i === 0 ? '#241012' : '#1E1E1E';
        ctx.fill();
        ctx.strokeStyle = i === 0 ? RED_BRIGHT : 'rgba(255,255,255,0.14)';
        ctx.stroke();
        ctx.fillStyle = i === 0 ? WHITE : GREY;
        ctx.beginPath();
        ctx.arc(x + 678, y + 81 + i * 102, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillRect(x + 716, y + 72 + i * 102, 86, 10);
        ctx.fillRect(x + 716, y + 90 + i * 102, 56, 8);
      }
      // Bottom toolbar
      drawRoundRect(ctx, x + 190, y + 352, 492, 44, 22);
      ctx.fillStyle = '#1E1E1E';
      ctx.fill();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i === 0 ? RED : 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.arc(x + 290 + i * 96, y + 374, 12, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'graphic-designing': {
      // Artboard + giant typography specimen + bezier handles + swatches
      drawRoundRect(ctx, x + 46, y + 40, 480, 346, 18);
      ctx.fillStyle = OFFWHITE;
      ctx.fill();

      ctx.fillStyle = BLACK;
      ctx.font = '800 182px "Sora", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Aa', x + 78, y + 236);

      // Red geometric accent circle & bezier handles
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.arc(x + 412, y + 140, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = BLACK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 92, y + 308);
      ctx.quadraticCurveTo(x + 260, y + 240, x + 458, y + 324);
      ctx.stroke();
      ctx.strokeStyle = RED;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 260, y + 240);
      ctx.lineTo(x + 170, y + 216);
      ctx.stroke();
      [
        [92, 308],
        [458, 324],
        [260, 240],
      ].forEach(([px, py]) => {
        ctx.fillStyle = WHITE;
        ctx.strokeStyle = RED;
        ctx.lineWidth = 3;
        ctx.fillRect(x + px - 8, y + py - 8, 16, 16);
        ctx.strokeRect(x + px - 8, y + py - 8, 16, 16);
      });

      // Right swatch inspector
      const swatches = [RED, RED_DEEP, WHITE, GREY, BLACK_2];
      swatches.forEach((c, i) => {
        drawRoundRect(ctx, x + 566, y + 40 + i * 72, 258, 56, 14);
        ctx.fillStyle = c;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.stroke();
        ctx.fillStyle = c === WHITE ? BLACK : WHITE;
        ctx.font = '600 20px "DM Mono", monospace';
        ctx.fillText(c, x + 592, y + 75 + i * 72);
      });
      break;
    }

    case 'web-development': {
      // Split code editor & live browser window
      drawRoundRect(ctx, x + 36, y + 38, 444, 350, 18);
      ctx.fillStyle = '#141414';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.stroke();
      // Window dots
      [RED, '#555555', '#333333'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(x + 70 + i * 26, y + 70, 7, 0, Math.PI * 2);
        ctx.fill();
      });
      const codeLines: Array<{ indent: number; segs: Array<[number, string]> }> = [
        { indent: 0, segs: [[84, RED_BRIGHT], [130, WHITE]] },
        { indent: 26, segs: [[60, GREY], [170, WHITE]] },
        { indent: 26, segs: [[110, RED], [95, '#CCCCCC']] },
        { indent: 52, segs: [[155, WHITE], [60, RED_BRIGHT]] },
        { indent: 52, segs: [[120, GREY], [110, WHITE]] },
        { indent: 26, segs: [[80, WHITE]] },
        { indent: 0, segs: [[115, RED_BRIGHT]] },
      ];
      codeLines.forEach((line, idx) => {
        let cx = x + 64 + line.indent;
        line.segs.forEach(([lw, col]) => {
          drawRoundRect(ctx, cx, y + 114 + idx * 36, lw, 14, 7);
          ctx.fillStyle = col;
          ctx.fill();
          cx += lw + 12;
        });
      });

      // Right live preview browser
      drawRoundRect(ctx, x + 506, y + 38, 330, 350, 18);
      ctx.fillStyle = OFFWHITE;
      ctx.fill();
      // Address bar
      drawRoundRect(ctx, x + 530, y + 60, 282, 32, 10);
      ctx.fillStyle = '#E2E2E2';
      ctx.fill();
      // Hero block in preview
      drawRoundRect(ctx, x + 530, y + 112, 282, 128, 14);
      ctx.fillStyle = BLACK;
      ctx.fill();
      drawRoundRect(ctx, x + 556, y + 150, 144, 18, 6);
      ctx.fillStyle = WHITE;
      ctx.fill();
      drawRoundRect(ctx, x + 556, y + 184, 92, 28, 14);
      ctx.fillStyle = RED;
      ctx.fill();
      // Two feature boxes
      drawRoundRect(ctx, x + 530, y + 260, 132, 98, 12);
      ctx.fillStyle = '#D8D8D8';
      ctx.fill();
      drawRoundRect(ctx, x + 680, y + 260, 132, 98, 12);
      ctx.fillStyle = '#D8D8D8';
      ctx.fill();
      break;
    }

    case 'ui-ux-designing': {
      // Three connected wireframe / prototype screens
      const screens = [
        { sx: 46, redAccent: false },
        { sx: 320, redAccent: true },
        { sx: 594, redAccent: false },
      ];
      screens.forEach((sc, idx) => {
        drawRoundRect(ctx, x + sc.sx, y + 48, 232, 332, 28);
        ctx.fillStyle = sc.redAccent ? '#1E1112' : '#181818';
        ctx.fill();
        ctx.strokeStyle = sc.redAccent ? RED_BRIGHT : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = sc.redAccent ? 3 : 2;
        ctx.stroke();

        // Top nav notch
        drawRoundRect(ctx, x + sc.sx + 74, y + 66, 84, 10, 5);
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fill();

        // Wireframe blocks
        drawRoundRect(ctx, x + sc.sx + 24, y + 102, 184, 84, 14);
        ctx.fillStyle = sc.redAccent ? RED : '#2B2B2B';
        ctx.fill();

        drawRoundRect(ctx, x + sc.sx + 24, y + 206, 128, 16, 6);
        ctx.fillStyle = WHITE;
        ctx.fill();
        drawRoundRect(ctx, x + sc.sx + 24, y + 234, 174, 12, 6);
        ctx.fillStyle = GREY;
        ctx.fill();

        drawRoundRect(ctx, x + sc.sx + 24, y + 300, 184, 44, 22);
        ctx.fillStyle = idx === 1 ? WHITE : '#2B2B2B';
        ctx.fill();
      });
      // Connector arrows
      ctx.strokeStyle = RED_BRIGHT;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(x + 278, y + 214);
      ctx.lineTo(x + 320, y + 214);
      ctx.moveTo(x + 552, y + 214);
      ctx.lineTo(x + 594, y + 214);
      ctx.stroke();
      break;
    }

    case 'content-writing': {
      // Clean editorial document sheet
      drawRoundRect(ctx, x + 120, y + 34, 632, 358, 20);
      ctx.fillStyle = OFFWHITE;
      ctx.fill();

      drawRoundRect(ctx, x + 168, y + 84, 220, 18, 9);
      ctx.fillStyle = RED;
      ctx.fill();
      ctx.fillStyle = BLACK;
      ctx.font = '800 44px "Sora", sans-serif';
      ctx.fillText('Editorial Brief', x + 166, y + 166);

      const widths = [520, 480, 505, 390, 510, 440];
      widths.forEach((lw, idx) => {
        drawRoundRect(ctx, x + 168, y + 198 + idx * 28, lw, 12, 6);
        ctx.fillStyle = idx === 3 ? '#B8B8B8' : '#262626';
        ctx.fill();
      });
      // Blinking-style red cursor bar
      ctx.fillStyle = RED;
      ctx.fillRect(x + 616, y + 332, 6, 30);
      break;
    }

    case 'photography': {
      // Rule-of-thirds viewfinder + focus brackets + exposure dial
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 2;
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(x + (w / 3) * i, y + 26);
        ctx.lineTo(x + (w / 3) * i, y + h - 76);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 26, y + ((h - 90) / 3) * i + 26);
        ctx.lineTo(x + w - 26, y + ((h - 90) / 3) * i + 26);
        ctx.stroke();
      }
      // Red corner focus brackets
      const bx = x + w / 2 - 120;
      const by = y + 92;
      const bs = 240;
      const bl = 38;
      ctx.strokeStyle = RED_BRIGHT;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bx, by + bl); ctx.lineTo(bx, by); ctx.lineTo(bx + bl, by);
      ctx.moveTo(bx + bs - bl, by); ctx.lineTo(bx + bs, by); ctx.lineTo(bx + bs, by + bl);
      ctx.moveTo(bx, by + bs - bl); ctx.lineTo(bx, by + bs); ctx.lineTo(bx + bl, by + bs);
      ctx.moveTo(bx + bs - bl, by + bs); ctx.lineTo(bx + bs, by + bs); ctx.lineTo(bx + bs, by + bs - bl);
      ctx.stroke();

      // Lens aperture circle center
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 212, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = RED;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 212, 16, 0, Math.PI * 2);
      ctx.fill();

      // Bottom camera HUD bar
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(x, y + h - 66, w, 66);
      ctx.fillStyle = WHITE;
      ctx.font = '600 24px "DM Mono", monospace';
      ctx.fillText('f/1.8   1/250s   ISO 400', x + 46, y + h - 25);
      ctx.fillStyle = RED_BRIGHT;
      ctx.textAlign = 'right';
      ctx.fillText('RAW · 24MM', x + w - 46, y + h - 25);
      ctx.textAlign = 'left';
      break;
    }

    case 'digital-marketing': {
      // Campaign dashboard + funnel bars + growth line
      const kpis = [
        { l: 'REACH', v: '42.8K', c: WHITE },
        { l: 'CTR', v: '6.4%', c: RED_BRIGHT },
        { l: 'LEADS', v: '1,240', c: WHITE },
      ];
      kpis.forEach((k, i) => {
        drawRoundRect(ctx, x + 38 + i * 272, y + 36, 250, 108, 18);
        ctx.fillStyle = '#181818';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.stroke();
        ctx.fillStyle = GREY;
        ctx.font = '500 18px "DM Mono", monospace';
        ctx.fillText(k.l, x + 64 + i * 272, y + 74);
        ctx.fillStyle = k.c;
        ctx.font = '800 40px "Sora", sans-serif';
        ctx.fillText(k.v, x + 64 + i * 272, y + 122);
      });

      // Trend curve chart
      drawRoundRect(ctx, x + 38, y + 174, w - 76, 214, 20);
      ctx.fillStyle = '#141414';
      ctx.fill();
      ctx.strokeStyle = RED_BRIGHT;
      ctx.lineWidth = 6;
      ctx.beginPath();
      const pts = [
        [80, 342],
        [200, 310],
        [330, 326],
        [470, 256],
        [620, 272],
        [790, 208],
      ];
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(x + px, y + py);
        else ctx.lineTo(x + px, y + py);
      });
      ctx.stroke();
      pts.forEach(([px, py]) => {
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(x + px, y + py, 9, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'data-analysis': {
      // Structured spreadsheet grid + bar chart comparison
      drawRoundRect(ctx, x + 38, y + 36, 400, 354, 18);
      ctx.fillStyle = '#161616';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.stroke();
      for (let r = 0; r < 6; r++) {
        ctx.fillStyle = r === 0 ? RED : r % 2 === 0 ? '#1E1E1E' : '#161616';
        ctx.fillRect(x + 38, y + 36 + r * 58, 400, 56);
        ctx.fillStyle = r === 0 ? WHITE : '#C4C4C4';
        ctx.fillRect(x + 62, y + 58 + r * 58, 92, 12);
        ctx.fillRect(x + 190, y + 58 + r * 58, 76, 12);
        ctx.fillRect(x + 300, y + 58 + r * 58, 108, 12);
      }
      // Right bar chart
      drawRoundRect(ctx, x + 464, y + 36, 370, 354, 18);
      ctx.fillStyle = '#161616';
      ctx.fill();
      const bars = [120, 190, 260, 170, 232];
      bars.forEach((bh, i) => {
        drawRoundRect(ctx, x + 500 + i * 62, y + 344 - bh, 40, bh, 10);
        ctx.fillStyle = i === 2 ? RED_BRIGHT : i === 4 ? WHITE : '#4A4A4A';
        ctx.fill();
      });
      break;
    }

    case 'social-media-management': {
      // Content calendar grid with red scheduled post indicators
      const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      ctx.font = '700 22px "DM Mono", monospace';
      ctx.textAlign = 'center';
      days.forEach((d, i) => {
        ctx.fillStyle = GREY;
        ctx.fillText(d, x + 94 + i * 114, y + 72);
      });
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 7; c++) {
          const active = (r === 0 && (c === 1 || c === 4)) || (r === 1 && (c === 0 || c === 2 || c === 5)) || (r === 2 && c === 3);
          const highlighted = r === 1 && c === 2;
          drawRoundRect(ctx, x + 44 + c * 114, y + 98 + r * 92, 98, 76, 16);
          ctx.fillStyle = highlighted ? RED : active ? '#262626' : '#141414';
          ctx.fill();
          ctx.strokeStyle = active ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)';
          ctx.stroke();
          if (active) {
            ctx.fillStyle = highlighted ? WHITE : RED_BRIGHT;
            ctx.fillRect(x + 62 + c * 114, y + 126 + r * 92, 62, 10);
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.fillRect(x + 62 + c * 114, y + 146 + r * 92, 42, 8);
          }
        }
      }
      ctx.textAlign = 'left';
      break;
    }

    case 'market-research': {
      // Survey result horizontal bars + insight quote box
      const rows = [
        { label: 'Option A', pct: 0.78, color: RED },
        { label: 'Option B', pct: 0.54, color: WHITE },
        { label: 'Option C', pct: 0.36, color: '#737373' },
        { label: 'Option D', pct: 0.22, color: '#4A4A4A' },
      ];
      ctx.font = '600 22px "DM Mono", monospace';
      rows.forEach((r, i) => {
        const ry = y + 54 + i * 72;
        ctx.fillStyle = '#D4D4D4';
        ctx.fillText(r.label, x + 44, ry + 18);
        drawRoundRect(ctx, x + 190, ry - 4, 520, 32, 16);
        ctx.fillStyle = '#222222';
        ctx.fill();
        drawRoundRect(ctx, x + 190, ry - 4, 520 * r.pct, 32, 16);
        ctx.fillStyle = r.color;
        ctx.fill();
        ctx.textAlign = 'right';
        ctx.fillStyle = WHITE;
        ctx.fillText(`${Math.round(r.pct * 100)}%`, x + 812, ry + 18);
        ctx.textAlign = 'left';
      });
      drawRoundRect(ctx, x + 44, y + 332, w - 88, 60, 14);
      ctx.fillStyle = 'rgba(215,25,32,0.16)';
      ctx.fill();
      ctx.fillStyle = WHITE;
      ctx.font = '600 22px "Inter", sans-serif';
      ctx.fillText('Key Insight · Structured student response report', x + 72, y + 369);
      break;
    }
  }

  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
) {
  const words = text.split(' ');
  let line = '';
  let drawnLines = 0;
  let curY = y;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      drawnLines += 1;
      if (drawnLines === maxLines) {
        const truncated = `${line.replace(/[.,;·|\s]+$/, '')}`;
        ctx.fillText(i < words.length ? `${truncated}…` : truncated, x, curY);
        return;
      }
      ctx.fillText(line, x, curY);
      line = word;
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
  }
}

function drawScreenshotIntoPanel(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  drawRoundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#0A0A0A';
  ctx.fill();
  ctx.clip();

  // Crisp cover-fit preserving aspect ratio with zero stretching
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);

  // Subtle dark edge vignette so screenshot integrates into the black smoked-glass card
  const vig = ctx.createLinearGradient(x, y, x, y + h);
  vig.addColorStop(0, 'rgba(10,10,10,0.06)');
  vig.addColorStop(0.72, 'rgba(10,10,10,0.0)');
  vig.addColorStop(1, 'rgba(10,10,10,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(x, y, w, h);

  // Subtle top specular sheen
  const sheen = ctx.createLinearGradient(x, y, x + w * 0.45, y + h * 0.45);
  sheen.addColorStop(0, 'rgba(255,255,255,0.09)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // Crisp red-tinted inner rim stroke over the panel
  ctx.save();
  drawRoundRect(ctx, x, y, w, h, 24);
  ctx.strokeStyle = 'rgba(215,25,32,0.62)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

export function createSkillPassTexture(
  skill: CinematicSkill,
  idx: number,
  anisotropy: number
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas();

  // Deep obsidian black glass body
  const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, '#171717');
  bg.addColorStop(0.5, BLACK);
  bg.addColorStop(1, '#0D0506');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Subtle signature red ambient sheen behind the screenshot frame
  const sheen = ctx.createRadialGradient(CARD_W * 0.5, 620, 60, CARD_W * 0.5, 620, 640);
  sheen.addColorStop(0, 'rgba(215,25,32,0.30)');
  sheen.addColorStop(0.55, 'rgba(163,15,24,0.09)');
  sheen.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  drawBackdropPattern(ctx, skill.pattern);

  // Diagonal glass reflection
  const diag = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  diag.addColorStop(0, 'rgba(255,255,255,0.10)');
  diag.addColorStop(0.32, 'rgba(255,255,255,0.02)');
  diag.addColorStop(0.75, 'rgba(215,25,32,0.07)');
  diag.addColorStop(1, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = diag;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Crisp inner card border
  drawRoundRect(ctx, 26, 26, CARD_W - 52, CARD_H - 52, 54);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top red accent hairline bar
  drawRoundRect(ctx, 68, 56, 112, 7, 3.5);
  ctx.fillStyle = RED;
  ctx.fill();

  // Header brand & index
  drawRoundRect(ctx, 68, 90, 68, 68, 16);
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.fillStyle = WHITE;
  ctx.font = '800 34px "Sora", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('st', 102, 126);

  ctx.textAlign = 'left';
  ctx.fillStyle = WHITE;
  ctx.font = '700 36px "Sora", sans-serif';
  ctx.fillText('st. Gigs', 156, 114);
  ctx.fillStyle = GREY;
  ctx.font = '500 19px "DM Mono", monospace';
  ctx.fillText('SKILL PROFILE', 156, 148);

  ctx.textAlign = 'right';
  ctx.fillStyle = WHITE;
  ctx.font = '800 78px "Sora", sans-serif';
  ctx.fillText(skill.indexLabel, CARD_W - 70, 130);
  ctx.textAlign = 'left';

  // Thin divider
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(68, 190, CARD_W - 136, 2);

  // Skill counter, prominent uppercase name & subtitle
  ctx.fillStyle = RED_BRIGHT;
  ctx.font = '600 22px "DM Mono", monospace';
  ctx.fillText(`SKILL ${skill.indexLabel} / 12`, 70, 232);

  const upperName = skill.name.toUpperCase();
  const titleSize = upperName.length > 20 ? 48 : upperName.length > 16 ? 56 : 62;
  ctx.fillStyle = WHITE;
  ctx.font = `800 ${titleSize}px "Sora", sans-serif`;
  ctx.fillText(upperName, 68, 294);

  ctx.fillStyle = '#A3A3A3';
  ctx.font = '500 20px "DM Mono", monospace';
  ctx.fillText(skill.subtitle, 70, 344);

  // Prominent 16:9 software-interface screenshot stage (888 x 500 ≈ 16:9)
  const panelX = 68;
  const panelY = 382;
  const panelW = 888;
  const panelH = 500;

  // Draw procedural fallback immediately so the card is never blank while loading or on error
  ctx.save();
  drawRoundRect(ctx, panelX, panelY, panelW, panelH, 24);
  ctx.clip();
  ctx.translate(panelX, panelY);
  ctx.scale(panelW / 872, panelH / 426);
  ctx.translate(-76, -276);
  drawSkillIllustration(ctx, skill.id);
  ctx.restore();

  ctx.save();
  drawRoundRect(ctx, panelX, panelY, panelW, panelH, 24);
  ctx.strokeStyle = 'rgba(215,25,32,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Short supporting description
  ctx.fillStyle = '#D4D4D4';
  ctx.font = '400 28px "Inter", sans-serif';
  drawWrappedText(ctx, skill.shortDescription, 70, 932, CARD_W - 140, 38, 2);

  // CAPABILITY TOOLS box
  drawRoundRect(ctx, 68, 1020, CARD_W - 136, 128, 22);
  ctx.fillStyle = '#141414';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = RED_BRIGHT;
  ctx.font = '600 19px "DM Mono", monospace';
  ctx.fillText('CAPABILITY TOOLS', 100, 1060);
  ctx.fillStyle = WHITE;
  ctx.font = '600 27px "Inter", sans-serif';
  drawWrappedText(ctx, skill.capabilityTools, 100, 1106, CARD_W - 200, 34, 1);

  // PRACTICAL OUTPUT box
  drawRoundRect(ctx, 68, 1170, CARD_W - 136, 146, 22);
  ctx.fillStyle = '#141414';
  ctx.fill();
  ctx.strokeStyle = 'rgba(215,25,32,0.50)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = RED_BRIGHT;
  ctx.font = '600 19px "DM Mono", monospace';
  ctx.fillText('PRACTICAL OUTPUT', 100, 1210);
  ctx.fillStyle = OFFWHITE;
  ctx.font = '500 25px "Inter", sans-serif';
  drawWrappedText(ctx, skill.practicalOutput, 100, 1254, CARD_W - 200, 34, 2);

  // Footer identifier
  ctx.fillStyle = GREY;
  ctx.font = '500 20px "DM Mono", monospace';
  ctx.fillText('ST. GIGS // SKILL PROFILE', 70, 1372);
  ctx.textAlign = 'right';
  ctx.fillStyle = RED_BRIGHT;
  ctx.fillText(`PASS ${String(idx + 1).padStart(2, '0')} / 12`, CARD_W - 70, 1372);
  ctx.textAlign = 'left';

  const tex = finishTexture(canvas, anisotropy);

  // Async-load real software interface screenshot and swap straight into the live CanvasTexture
  if (typeof Image !== 'undefined' && skill.imageUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        drawScreenshotIntoPanel(ctx, img, panelX, panelY, panelW, panelH);
        tex.needsUpdate = true;
      }
    };
    img.onerror = () => {
      // Keep the procedural software illustration fallback cleanly
    };
    img.src = skill.imageUrl;
  }

  return tex;
}

export function createCapabilityBackTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas();

  const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, '#141414');
  bg.addColorStop(0.5, BLACK);
  bg.addColorStop(1, '#1A0708');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  drawBackdropPattern(ctx, 'grid');
  drawRoundRect(ctx, 26, 26, CARD_W - 52, CARD_H - 52, 54);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Signature red strip across top
  const strip = ctx.createLinearGradient(30, 98, CARD_W - 30, 98);
  strip.addColorStop(0, RED_DEEP);
  strip.addColorStop(0.5, RED);
  strip.addColorStop(1, BLACK_2);
  ctx.fillStyle = strip;
  ctx.fillRect(30, 98, CARD_W - 60, 72);

  ctx.textAlign = 'left';
  ctx.fillStyle = WHITE;
  ctx.font = '600 23px "DM Mono", monospace';
  ctx.fillText('SKILLPROOF PASSPORT  //  CAPABILITY PROFILE', 80, 141);

  ctx.fillStyle = WHITE;
  ctx.font = '800 54px "Sora", sans-serif';
  ctx.fillText('Show Work.', 80, 272);
  ctx.fillStyle = RED_BRIGHT;
  ctx.fillText('Prove Skills.', 80, 336);

  // Score ring
  const rx = CARD_W - 208;
  const ry = 304;
  ctx.lineWidth = 18;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.arc(rx, ry, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = RED;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(rx, ry, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.86);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = WHITE;
  ctx.font = '800 48px "Sora", sans-serif';
  ctx.fillText('86%', rx, ry - 4);
  ctx.fillStyle = RED_BRIGHT;
  ctx.font = '500 20px "DM Mono", monospace';
  ctx.fillText('SKILL FIT', rx, ry + 34);

  // Rows
  const rows = [
    { label: 'Video Editing', meta: 'Timeline Reel · Demo Reviewed', pct: 0.9, c: RED },
    { label: 'Web Development', meta: 'Responsive Build · Code Sample', pct: 0.84, c: WHITE },
    { label: 'UI/UX Designing', meta: 'Wireframes · Prototype Set', pct: 0.78, c: RED_BRIGHT },
    { label: 'Market Research', meta: 'Survey Brief · Structured Data', pct: 0.95, c: '#CCCCCC' },
  ];

  let ryPos = 458;
  ctx.textAlign = 'left';
  rows.forEach((row) => {
    drawRoundRect(ctx, 76, ryPos, CARD_W - 152, 152, 24);
    ctx.fillStyle = '#141414';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = WHITE;
    ctx.font = '700 32px "Inter", sans-serif';
    ctx.fillText(row.label, 112, ryPos + 50);

    ctx.textAlign = 'right';
    ctx.fillStyle = row.c;
    ctx.font = '700 30px "DM Mono", monospace';
    ctx.fillText(`${Math.round(row.pct * 100)}%`, CARD_W - 112, ryPos + 50);

    ctx.textAlign = 'left';
    ctx.fillStyle = GREY;
    ctx.font = '500 22px "DM Mono", monospace';
    ctx.fillText(row.meta, 112, ryPos + 88);

    drawRoundRect(ctx, 112, ryPos + 114, CARD_W - 224, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    drawRoundRect(ctx, 112, ryPos + 114, (CARD_W - 224) * row.pct, 14, 7);
    ctx.fillStyle = row.c;
    ctx.fill();
    ryPos += 176;
  });

  drawRoundRect(ctx, 76, 1190, CARD_W - 152, 138, 22);
  ctx.fillStyle = 'rgba(215,25,32,0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(215,25,32,0.42)';
  ctx.stroke();

  ctx.fillStyle = RED_BRIGHT;
  ctx.font = '600 21px "DM Mono", monospace';
  ctx.fillText('COMPATIBILITY NOTE // DEMO PROFILE', 110, 1238);
  ctx.fillStyle = '#E5E5E5';
  ctx.font = '400 24px "Inter", sans-serif';
  ctx.fillText('Scores represent skill & schedule compatibility,', 110, 1280);
  ctx.fillText('not a guaranteed hiring outcome.', 110, 1310);

  return finishTexture(canvas, anisotropy);
}

export function createEarningsCardTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas();

  const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, '#1B0709');
  bg.addColorStop(0.5, BLACK);
  bg.addColorStop(1, '#171717');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  drawBackdropPattern(ctx, 'bars');
  drawRoundRect(ctx, 26, 26, CARD_W - 52, CARD_H - 52, 54);
  ctx.strokeStyle = 'rgba(215,25,32,0.52)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = RED_BRIGHT;
  ctx.font = '600 23px "DM Mono", monospace';
  ctx.fillText('ST. GIGS // EARNINGS PLANNER', 82, 118);

  ctx.fillStyle = WHITE;
  ctx.font = '800 54px "Sora", sans-serif';
  ctx.fillText('Skill Value', 82, 206);

  drawRoundRect(ctx, 76, 264, CARD_W - 152, 300, 32);
  ctx.fillStyle = '#141414';
  ctx.fill();
  ctx.strokeStyle = 'rgba(215,25,32,0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = GREY;
  ctx.font = '500 23px "DM Mono", monospace';
  ctx.fillText('ILLUSTRATIVE WEEKLY ESTIMATE', 118, 334);
  ctx.fillStyle = WHITE;
  ctx.font = '800 124px "Sora", sans-serif';
  ctx.fillText('₹1,350', 114, 456);
  ctx.fillStyle = RED_BRIGHT;
  ctx.font = '500 26px "Inter", sans-serif';
  ctx.fillText('Sample mix: Market Research + Video Editing · 7 hrs', 118, 524);

  // Clean monochrome + red chart bars
  const bars = [
    { label: 'Research', h: 165, c: '#737373', val: '₹500' },
    { label: 'Video', h: 262, c: RED, val: '₹850' },
    { label: 'Design', h: 145, c: WHITE, val: '₹450' },
    { label: 'Data', h: 120, c: '#A3A3A3', val: '₹400' },
  ];
  const baseBottom = 1044;
  let bx = 112;
  bars.forEach((b) => {
    drawRoundRect(ctx, bx, baseBottom - b.h, 152, b.h, 18);
    ctx.fillStyle = b.c;
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = WHITE;
    ctx.font = '700 28px "DM Mono", monospace';
    ctx.fillText(b.val, bx + 76, baseBottom - b.h - 24);
    ctx.fillStyle = GREY;
    ctx.font = '500 24px "Inter", sans-serif';
    ctx.fillText(b.label, bx + 76, baseBottom + 40);
    bx += 206;
  });

  drawRoundRect(ctx, 76, 1152, CARD_W - 152, 166, 24);
  ctx.fillStyle = 'rgba(215,25,32,0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(215,25,32,0.38)';
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = WHITE;
  ctx.font = '700 32px "Sora", sans-serif';
  ctx.fillText('PLAN BY SKILLS & HOURS', 110, 1218);
  ctx.fillStyle = GREY;
  ctx.font = '500 22px "DM Mono", monospace';
  ctx.fillText('ILLUSTRATIVE PROJECTION · NOT GUARANTEED INCOME', 110, 1268);

  return finishTexture(canvas, anisotropy);
}

export function createBrandSymbolTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas();

  const bg = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  bg.addColorStop(0, '#1D0608');
  bg.addColorStop(0.55, BLACK);
  bg.addColorStop(1, '#141414');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const halo = ctx.createRadialGradient(CARD_W / 2, CARD_H * 0.44, 30, CARD_W / 2, CARD_H * 0.44, 520);
  halo.addColorStop(0, 'rgba(215,25,32,0.48)');
  halo.addColorStop(0.45, 'rgba(163,15,24,0.2)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  drawBackdropPattern(ctx, 'grid');
  drawRoundRect(ctx, 26, 26, CARD_W - 52, CARD_H - 52, 54);
  ctx.strokeStyle = 'rgba(215,25,32,0.52)';
  ctx.lineWidth = 3;
  ctx.stroke();

  const cx = CARD_W / 2;
  const cy = CARD_H * 0.44;
  ctx.strokeStyle = 'rgba(255,48,56,0.42)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 240, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 14]);
  ctx.beginPath();
  ctx.arc(cx, cy, 310, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  drawRoundRect(ctx, cx - 150, cy - 150, 300, 300, 74);
  const markGrad = ctx.createLinearGradient(cx - 150, cy - 150, cx + 150, cy + 150);
  markGrad.addColorStop(0, RED_BRIGHT);
  markGrad.addColorStop(0.55, RED);
  markGrad.addColorStop(1, RED_DEEP);
  ctx.fillStyle = markGrad;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = WHITE;
  ctx.font = '800 156px "Sora", sans-serif';
  ctx.fillText('st', cx, cy + 6);

  ctx.fillStyle = WHITE;
  ctx.font = '800 84px "Sora", sans-serif';
  ctx.fillText('st. Gigs', cx, 1020);
  ctx.fillStyle = RED_BRIGHT;
  ctx.font = '500 30px "DM Mono", monospace';
  ctx.fillText('FROM SKILLS TO EARNINGS', cx, 1106);

  return finishTexture(canvas, anisotropy);
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  const g = ctx.createRadialGradient(256, 256, 16, 256, 256, 250);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
  g.addColorStop(0.5, 'rgba(10, 10, 10, 0.36)');
  g.addColorStop(1, 'rgba(10, 10, 10, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
