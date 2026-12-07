import { FONT, HOTSPOTS, PALETTE, UI, VIEW } from './config.js';
import { ITEMS, orderedInventory } from './adventure.js';

const EYE = { x: 742, y: 372, r: 66 };
const SOCKET = { x: 872, y: 452 };
const VENT = { x: 958, y: 278 };
const LOCKER = { x: 426, y: 468, w: 128, h: 94 };

function seededRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createPainter(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const random = seededRandom(0x71de4ea7);
  const stars = Array.from({ length: 96 }, () => ({
    x: random() * VIEW.width,
    y: 26 + random() * 330,
    r: 0.6 + random() * 1.7,
    a: 0.18 + random() * 0.65,
    p: random() * Math.PI * 2,
  }));
  const sandSpecks = Array.from({ length: 140 }, () => ({
    x: random() * VIEW.width,
    y: 512 + random() * 200,
    w: 2 + random() * 8,
    h: 1 + random() * 3,
    a: 0.06 + random() * 0.16,
  }));
  const barnacles = Array.from({ length: 18 }, () => ({
    x: 690 + random() * 450,
    y: 320 + random() * 160,
    r: 3 + random() * 8,
  }));
  const constellations = [
    [655, 452], [710, 420], [760, 456], [812, 402], [846, 350], [900, 336], [936, 382],
  ];

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round((canvas.clientWidth || window.innerWidth) * ratio));
    const height = Math.max(1, Math.round((canvas.clientHeight || window.innerHeight) * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    view.scale = Math.min(width / VIEW.width, height / VIEW.height);
    view.x = (width - VIEW.width * view.scale) / 2;
    view.y = (height - VIEW.height * view.scale) / 2;
  }

  function gradient(x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [stop, color] of stops) g.addColorStop(stop, color);
    return g;
  }

  function glow(x, y, radius, inner, outer) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function roundRect(x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function text(value, x, y, size, color, align = 'left', family = FONT.body, weight = '400', alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
    ctx.restore();
  }

  function wrapText(value, maxWidth, size, family) {
    ctx.save();
    ctx.font = `400 ${size}px ${family}`;
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(next).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line !== '') lines.push(line);
    ctx.restore();
    return lines;
  }

  function drawSky(time, dawn) {
    ctx.fillStyle = dawn
      ? gradient(0, 0, 0, VIEW.horizonY, [[0, PALETTE.dawnTop], [0.55, PALETTE.dawnMid], [1, PALETTE.dawnLow]])
      : gradient(0, 0, 0, VIEW.horizonY, [[0, PALETTE.skyTop], [0.55, PALETTE.skyMid], [1, PALETTE.skyLow]]);
    ctx.fillRect(0, 0, VIEW.width, VIEW.horizonY);

    if (!dawn) {
      for (const star of stars) {
        const twinkle = 0.72 + Math.sin(time * 0.7 + star.p) * 0.28;
        ctx.fillStyle = PALETTE.star;
        ctx.globalAlpha = star.a * twinkle;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    const moonAlpha = dawn ? 0.2 : 1;
    glow(184, 142, 160, 'rgba(222, 235, 208, 0.18)', 'rgba(222, 235, 208, 0)');
    ctx.globalAlpha = moonAlpha;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(184, 142, 66, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.moonShade;
    for (const crater of [[160, 122, 11], [205, 155, 8], [172, 165, 6], [212, 118, 5]]) {
      ctx.globalAlpha = moonAlpha * 0.28;
      ctx.beginPath();
      ctx.arc(crater[0], crater[1], crater[2], 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = dawn ? 'rgba(255, 195, 140, 0.10)' : 'rgba(120, 168, 168, 0.07)';
    for (const cloud of [[230, 260, 210, 22], [520, 210, 260, 18], [900, 160, 300, 20], [430, 320, 340, 15]]) {
      ctx.beginPath();
      ctx.ellipse(cloud[0], cloud[1], cloud[2], cloud[3], 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = dawn ? 'rgba(80, 52, 54, 0.72)' : 'rgba(6, 20, 26, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, 420);
    ctx.lineTo(0, 386);
    ctx.lineTo(46, 392);
    ctx.lineTo(92, 378);
    ctx.lineTo(128, 420);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(66, 344, 13, 46);
    ctx.fillRect(58, 334, 29, 10);
    ctx.fillStyle = dawn ? 'rgba(255, 206, 130, 0.3)' : 'rgba(255, 214, 126, 0.55)';
    ctx.beginPath();
    ctx.arc(72, 338, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSea(time, dawn, state) {
    ctx.fillStyle = dawn
      ? gradient(0, VIEW.horizonY, 0, VIEW.shorelineY, [[0, PALETTE.dawnSea], [1, '#2c3430']])
      : gradient(0, VIEW.horizonY, 0, VIEW.shorelineY, [[0, PALETTE.seaFar], [1, PALETTE.seaNear]]);
    ctx.fillRect(0, VIEW.horizonY, VIEW.width, VIEW.shorelineY - VIEW.horizonY);

    ctx.strokeStyle = dawn ? 'rgba(255, 220, 160, 0.34)' : 'rgba(151, 197, 184, 0.24)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 7; row += 1) {
      const y = VIEW.horizonY + 12 + row * 10;
      ctx.beginPath();
      for (let x = -40; x <= VIEW.width + 40; x += 40) {
        const yy = y + Math.sin(x * 0.018 + time * 0.7 + row) * 2.2;
        if (x === -40) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }

    for (let dash = 0; dash < 15; dash += 1) {
      const x = 164 + Math.sin(dash * 2.7 + time * 0.8) * 26;
      const y = VIEW.horizonY + 6 + dash * 5;
      ctx.strokeStyle = dawn ? 'rgba(255, 228, 162, 0.28)' : 'rgba(220, 235, 211, 0.20)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 10 + (dash % 3) * 5, y);
      ctx.stroke();
    }

    const eyeOpen = state.flags.wound || state.flags.freed;
    if (eyeOpen) {
      for (let dash = 0; dash < 12; dash += 1) {
        const x = 718 + Math.sin(dash * 1.9 + time) * 34;
        const y = VIEW.horizonY + 8 + dash * 5;
        ctx.strokeStyle = state.flags.freed ? 'rgba(255, 235, 166, 0.44)' : 'rgba(255, 182, 77, 0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 8 + (dash % 4) * 4, y);
        ctx.stroke();
      }
    }

    ctx.fillStyle = dawn ? 'rgba(255, 222, 157, 0.14)' : 'rgba(136, 182, 173, 0.16)';
    ctx.beginPath();
    ctx.moveTo(0, VIEW.shorelineY);
    for (let x = 0; x <= VIEW.width; x += 32) {
      const y = VIEW.shorelineY + Math.sin(x * 0.02 + time * 0.9) * 5 + Math.sin(x * 0.006 - time * 0.5) * 7;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(VIEW.width, VIEW.shorelineY + 16);
    ctx.lineTo(0, VIEW.shorelineY + 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = dawn ? 'rgba(255, 232, 177, 0.55)' : 'rgba(161, 207, 194, 0.44)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 24) {
      const y = VIEW.shorelineY + Math.sin(x * 0.02 + time * 0.9) * 5 + Math.sin(x * 0.006 - time * 0.5) * 7;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function drawBeach(time, dawn) {
    ctx.fillStyle = dawn
      ? gradient(0, VIEW.shorelineY, 0, VIEW.height, [[0, PALETTE.dawnSand], [1, '#211f18']])
      : gradient(0, VIEW.shorelineY, 0, VIEW.height, [[0, PALETTE.sandHigh], [1, PALETTE.sandLow]]);
    ctx.fillRect(0, VIEW.shorelineY, VIEW.width, VIEW.height - VIEW.shorelineY);

    ctx.fillStyle = dawn ? 'rgba(255, 205, 138, 0.10)' : 'rgba(168, 198, 184, 0.08)';
    ctx.beginPath();
    ctx.ellipse(640, 520, 520, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    for (const speck of sandSpecks) {
      ctx.globalAlpha = speck.a * (dawn ? 1.3 : 1);
      ctx.fillStyle = dawn ? '#ead39b' : '#9eb0a2';
      ctx.beginPath();
      ctx.ellipse(speck.x, speck.y, speck.w, speck.h, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.strokeStyle = dawn ? 'rgba(255, 219, 157, 0.18)' : 'rgba(117, 157, 146, 0.22)';
    ctx.lineWidth = 3;
    for (let line = 0; line < 5; line += 1) {
      ctx.beginPath();
      for (let x = 80 + line * 40; x < 1200; x += 30) {
        const y = 540 + line * 16 + Math.sin(x * 0.03 + line + time * 0.2) * 3;
        if (x === 80 + line * 40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = dawn ? '#6b5d3c' : '#27342d';
    ctx.lineWidth = 4;
    for (const tuft of [[148, 544], [176, 532], [1200, 538], [1120, 528]]) {
      ctx.beginPath();
      ctx.moveTo(tuft[0], tuft[1]);
      ctx.quadraticCurveTo(tuft[0] - 12, tuft[1] - 30, tuft[0] - 5, tuft[1] - 52);
      ctx.moveTo(tuft[0], tuft[1]);
      ctx.quadraticCurveTo(tuft[0] + 5, tuft[1] - 34, tuft[0] + 18, tuft[1] - 48);
      ctx.stroke();
    }
  }

  function whaleBodyPath() {
    const body = new Path2D();
    body.moveTo(604, 452);
    body.bezierCurveTo(610, 410, 646, 350, 700, 315);
    body.bezierCurveTo(750, 288, 820, 258, 905, 250);
    body.bezierCurveTo(1005, 242, 1100, 286, 1150, 360);
    body.bezierCurveTo(1180, 404, 1178, 452, 1165, 480);
    body.bezierCurveTo(1120, 508, 1010, 512, 900, 508);
    body.bezierCurveTo(780, 502, 690, 488, 640, 470);
    body.bezierCurveTo(618, 462, 606, 458, 604, 452);
    body.closePath();
    return body;
  }

  function drawWhale(state, time) {
    const dawn = state.flags.freed;
    glow(900, 360, 390, dawn ? 'rgba(255, 212, 140, 0.24)' : 'rgba(113, 170, 155, 0.22)', 'rgba(0,0,0,0)');
    ctx.fillStyle = dawn ? 'rgba(255, 216, 145, 0.16)' : 'rgba(2, 10, 12, 0.38)';
    ctx.beginPath();
    ctx.ellipse(900, 508, 290, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    const fluke = new Path2D();
    fluke.moveTo(1138, 430);
    fluke.bezierCurveTo(1190, 404, 1224, 360, 1252, 348);
    fluke.bezierCurveTo(1258, 372, 1238, 410, 1204, 436);
    fluke.bezierCurveTo(1234, 450, 1244, 480, 1230, 496);
    fluke.bezierCurveTo(1200, 484, 1170, 466, 1148, 452);
    fluke.closePath();
    ctx.fillStyle = dawn ? '#3f4539' : '#041216';
    ctx.fill(fluke);
    ctx.strokeStyle = dawn ? '#b08f58' : '#6ba896';
    ctx.lineWidth = 2.5;
    ctx.stroke(fluke);

    const body = whaleBodyPath();
    ctx.fillStyle = dawn
      ? gradient(0, 250, 0, 510, [[0, '#4b4a3a'], [0.55, '#343a33'], [1, '#242c29']])
      : gradient(0, 250, 0, 510, [[0, '#041216'], [0.45, '#092227'], [1, '#041619']]);
    ctx.fill(body);
    ctx.strokeStyle = dawn ? '#e0b878' : '#6ba896';
    ctx.lineWidth = 3;
    ctx.stroke(body);

    ctx.save();
    ctx.clip(body);
    ctx.strokeStyle = dawn ? 'rgba(240, 202, 132, 0.20)' : 'rgba(79, 139, 128, 0.23)';
    ctx.lineWidth = 2;
    const ribTops = [[700, 316], [762, 298], [826, 282], [892, 270], [958, 264], [1024, 274], [1090, 304], [1148, 354]];
    for (const rib of ribTops) {
      ctx.beginPath();
      ctx.moveTo(rib[0], rib[1]);
      ctx.bezierCurveTo(rib[0] - 8, 380, rib[0] + 10, 450, rib[0] - 6, 508);
      ctx.stroke();
    }
    ctx.strokeStyle = dawn ? 'rgba(255, 221, 157, 0.20)' : 'rgba(87, 146, 133, 0.18)';
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      ctx.moveTo(660, 462 + row * 12);
      ctx.bezierCurveTo(800, 500 + row * 8, 1020, 512 + row * 4, 1160, 468 + row * 6);
      ctx.stroke();
    }

    for (const barnacle of barnacles) {
      ctx.fillStyle = dawn ? 'rgba(255, 226, 157, 0.40)' : 'rgba(88, 131, 119, 0.38)';
      ctx.beginPath();
      ctx.arc(barnacle.x, barnacle.y, barnacle.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dawn ? 'rgba(255, 238, 190, 0.58)' : 'rgba(147, 185, 166, 0.34)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.strokeStyle = dawn ? 'rgba(255, 224, 155, 0.42)' : 'rgba(121, 174, 157, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let index = 0; index < constellations.length; index += 1) {
      const point = constellations[index];
      if (index === 0) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0], point[1]);
    }
    ctx.stroke();
    for (const point of constellations) {
      ctx.fillStyle = dawn ? '#ffe6a0' : 'rgba(168, 208, 186, 0.58)';
      ctx.beginPath();
      ctx.arc(point[0], point[1], 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = dawn ? '#b78c51' : 'rgba(111, 166, 150, 0.52)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(606, 452);
    ctx.bezierCurveTo(660, 466, 734, 478, 812, 482);
    ctx.stroke();
    const baleen = ['#c9b477', '#b6a56f', '#d1bd82'];
    for (let index = 0; index < 12; index += 1) {
      const x = 640 + index * 13;
      const y = 457 + index * 1.9;
      ctx.strokeStyle = dawn ? baleen[index % 3] : 'rgba(121, 160, 146, 0.46)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 2, y + 17);
      ctx.stroke();
    }

    ctx.strokeStyle = dawn ? 'rgba(255, 231, 172, 0.74)' : 'rgba(143, 199, 178, 0.72)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(690, 318);
    ctx.bezierCurveTo(760, 282, 850, 255, 930, 252);
    ctx.bezierCurveTo(1030, 250, 1100, 292, 1146, 358);
    ctx.stroke();

    drawVent(state, time);
    drawSocket(state, time);
    drawEye(state, time);
  }

  function drawEye(state, time) {
    const flags = state.flags;
    const pulse = 0.5 + Math.sin(time * 1.6) * 0.5;
    const bright = flags.freed ? 1 : flags.wound ? 0.72 : 0.22;
    glow(EYE.x, EYE.y, 122, flags.freed ? 'rgba(255, 225, 144, 0.52)' : flags.wound ? 'rgba(255, 176, 72, 0.28)' : 'rgba(255, 190, 88, 0.12)', 'rgba(0,0,0,0)');

    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(EYE.x, EYE.y, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(EYE.x, EYE.y, 67, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#172b2d';
    ctx.beginPath();
    ctx.arc(EYE.x, EYE.y, 59, 0, Math.PI * 2);
    ctx.fill();

    for (let rivet = 0; rivet < 12; rivet += 1) {
      const angle = (rivet / 12) * Math.PI * 2;
      const x = EYE.x + Math.cos(angle) * 69;
      const y = EYE.y + Math.sin(angle) * 69;
      ctx.fillStyle = PALETTE.brassLight;
      ctx.beginPath();
      ctx.arc(x, y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    if (flags.wound || flags.freed) {
      const iris = ctx.createRadialGradient(EYE.x - 8, EYE.y - 10, 4, EYE.x, EYE.y, 48);
      iris.addColorStop(0, flags.freed ? '#fff9dc' : '#ffe8ad');
      iris.addColorStop(0.55, flags.freed ? '#ffd779' : PALETTE.amber);
      iris.addColorStop(1, flags.freed ? '#d88a35' : '#8a4b1f');
      ctx.fillStyle = iris;
      ctx.beginPath();
      ctx.arc(EYE.x, EYE.y, 47, 0, Math.PI * 2);
      ctx.fill();

      if (flags.freed) {
        ctx.strokeStyle = 'rgba(255, 246, 197, 0.62)';
        ctx.lineWidth = 2;
        for (let ray = 0; ray < 14; ray += 1) {
          const angle = (ray / 14) * Math.PI * 2 + time * 0.05;
          ctx.beginPath();
          ctx.moveTo(EYE.x + Math.cos(angle) * 18, EYE.y + Math.sin(angle) * 18);
          ctx.lineTo(EYE.x + Math.cos(angle) * 44, EYE.y + Math.sin(angle) * 44);
          ctx.stroke();
        }
      }

      ctx.fillStyle = '#20140d';
      ctx.beginPath();
      ctx.ellipse(EYE.x, EYE.y + 2, flags.freed ? 15 : 19, flags.freed ? 21 : 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff8dc';
      ctx.globalAlpha = 0.86;
      ctx.beginPath();
      ctx.arc(EYE.x - 14, EYE.y - 17, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#153c40';
      ctx.beginPath();
      ctx.arc(EYE.x, EYE.y, 47, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(148, 170, 160, 0.30)';
      for (const veil of [[-14, -9, 26], [17, 8, 19], [-2, 21, 14]]) {
        ctx.beginPath();
        ctx.arc(EYE.x + veil[0], EYE.y + veil[1], veil[2], 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(190, 205, 193, 0.26)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(EYE.x - 8, EYE.y + 2, 32, 0.4, 2.5);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 190, 92, 0.26)';
      ctx.beginPath();
      ctx.arc(EYE.x, EYE.y + 2, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(230, 238, 221, 0.20)';
      ctx.beginPath();
      ctx.arc(EYE.x + 18, EYE.y - 18, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(EYE.x, EYE.y, 75, Math.PI * 1.12, Math.PI * 1.86);
    ctx.stroke();

    if (flags.wound || flags.freed) {
      ctx.globalAlpha = bright * (0.4 + pulse * 0.6);
      ctx.strokeStyle = flags.freed ? 'rgba(255, 244, 189, 0.8)' : 'rgba(255, 190, 88, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(EYE.x, EYE.y, 62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function drawSocket(state, time) {
    const flags = state.flags;
    const cx = SOCKET.x;
    const cy = SOCKET.y;
    glow(cx, cy, 68, flags.oiled ? 'rgba(255, 223, 145, 0.16)' : 'rgba(255, 207, 110, 0.08)', 'rgba(0,0,0,0)');
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    for (let point = 0; point < 8; point += 1) {
      const angle = (point / 8) * Math.PI * 2 + Math.PI / 8;
      const x = cx + Math.cos(angle) * 43;
      const y = cy + Math.sin(angle) * 43;
      if (point === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#142a2b';
    ctx.beginPath();
    ctx.arc(cx, cy, 31, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    if (flags.wound) ctx.rotate(time * 0.7);
    ctx.fillStyle = flags.oiled ? '#e5c46d' : '#8c702d';
    for (let tooth = 0; tooth < 10; tooth += 1) {
      const angle = (tooth / 10) * Math.PI * 2;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillRect(21, -3, 11, 6);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#142a2b';
    ctx.beginPath();
    ctx.arc(-2, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-3, 1);
    ctx.lineTo(-1, 15);
    ctx.lineTo(5, 15);
    ctx.lineTo(4, 1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (flags.wound) {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + 53, cy - 29);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.brassLight;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx + 61, cy - 34, 12, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = flags.oiled ? 'rgba(255, 248, 205, 0.65)' : 'rgba(255, 241, 193, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 38, Math.PI * 1.08, Math.PI * 1.62);
    ctx.stroke();
  }

  function drawVent(state, time) {
    const flags = state.flags;
    const cx = VENT.x;
    const cy = VENT.y;
    const pulse = 0.5 + Math.sin(time * 2.1) * 0.5;
    if (flags.wound || flags.freed) {
      glow(cx, cy - 10, 80, flags.freed ? 'rgba(255, 228, 151, 0.42)' : 'rgba(255, 190, 92, 0.18)', 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 41, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a1c1f';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flags.freed ? '#ffe9a8' : flags.wound ? 'rgba(255, 183, 80, 0.55)' : 'rgba(37, 78, 77, 0.9)';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, 25, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 2;
    for (let slit = -1; slit <= 1; slit += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + slit * 10, cy - 11);
      ctx.lineTo(cx + slit * 10, cy + 7);
      ctx.stroke();
    }
    if (flags.wound && !flags.freed) {
      ctx.globalAlpha = 0.3 + pulse * 0.3;
      for (let mote = 0; mote < 5; mote += 1) {
        const angle = time * 0.8 + mote * 1.9;
        const x = cx + Math.cos(angle) * (18 + mote * 4);
        const y = cy - 20 - mote * 7 + Math.sin(angle * 1.3) * 6;
        ctx.fillStyle = '#ffd783';
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawLocker(state, time) {
    const flags = state.flags;
    const x = LOCKER.x;
    const y = LOCKER.y;
    const w = LOCKER.w;
    const h = LOCKER.h;
    ctx.fillStyle = 'rgba(0, 8, 9, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x + w / 2, 562, w * 0.7, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2c352d';
    ctx.beginPath();
    ctx.moveTo(x - 6, 562);
    ctx.lineTo(x + 4, 506);
    ctx.lineTo(x + w - 2, 500);
    ctx.lineTo(x + w + 8, 562);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#4b5140';
    ctx.beginPath();
    ctx.moveTo(x + 2, 506);
    ctx.lineTo(x + 6, 480);
    ctx.lineTo(x + w - 4, 474);
    ctx.lineTo(x + w - 1, 502);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#241f16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 4, 530);
    ctx.lineTo(x + w - 1, 524);
    ctx.moveTo(x + 3, 549);
    ctx.lineTo(x + w + 2, 543);
    ctx.stroke();

    ctx.strokeStyle = '#171b16';
    ctx.lineWidth = 2;
    for (let plank = 1; plank < 5; plank += 1) {
      ctx.beginPath();
      ctx.moveTo(x + 6 + plank * 24, 497);
      ctx.lineTo(x + 4 + plank * 25, 558);
      ctx.stroke();
    }

    ctx.strokeStyle = '#8b7c4c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 18, 500);
    ctx.bezierCurveTo(x + 42, 512, x + 62, 512, x + 82, 501);
    ctx.stroke();
    ctx.strokeStyle = '#b19955';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 101, 520, 7, 0, Math.PI * 2);
    ctx.stroke();

    if (flags.lockerOpen) {
      ctx.save();
      ctx.translate(x + 8, 486);
      ctx.rotate(-0.72);
      ctx.fillStyle = '#5a5b45';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(108, 3);
      ctx.lineTo(112, 24);
      ctx.lineTo(4, 22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8d825a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#060f10';
      ctx.beginPath();
      ctx.moveTo(x + 8, 500);
      ctx.lineTo(x + 112, 496);
      ctx.lineTo(x + 108, 512);
      ctx.lineTo(x + 10, 516);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c2a75e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 28, 502);
      ctx.bezierCurveTo(x + 52, 490, x + 70, 490, x + 92, 502);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#5d6048';
      ctx.beginPath();
      ctx.moveTo(x + 8, 478);
      ctx.lineTo(x + w - 4, 474);
      ctx.lineTo(x + w + 1, 502);
      ctx.lineTo(x + 6, 506);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8d855c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassDark;
      ctx.beginPath();
      ctx.arc(x + 92, 489, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    const glint = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.7));
    ctx.globalAlpha = glint;
    ctx.strokeStyle = '#ffe6a2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 116, 478);
    ctx.lineTo(x + 116, 494);
    ctx.moveTo(x + 108, 486);
    ctx.lineTo(x + 124, 486);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawLamplighter(state, time) {
    glow(272, 462, 168, 'rgba(117, 164, 149, 0.14)', 'rgba(117, 164, 149, 0)');
    const flicker = 0.82 + Math.sin(time * 9.3) * 0.08 + Math.sin(time * 4.1) * 0.06;
    const lanternX = 351;
    const lanternY = 472;
    glow(lanternX, lanternY, 108 * flicker, 'rgba(255, 207, 115, 0.30)', 'rgba(255, 207, 115, 0)');
    glow(lanternX, lanternY, 46, 'rgba(255, 236, 173, 0.74)', 'rgba(255, 207, 115, 0)');

    const x = 268;
    const feet = 566;
    ctx.fillStyle = 'rgba(0, 8, 9, 0.5)';
    ctx.beginPath();
    ctx.ellipse(x + 6, feet + 4, 62, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.coat;
    ctx.beginPath();
    ctx.moveTo(x - 30, 438);
    ctx.bezierCurveTo(x - 54, 472, x - 44, 518, x - 52, feet);
    ctx.lineTo(x - 12, feet);
    ctx.lineTo(x - 2, 510);
    ctx.lineTo(x + 8, feet);
    ctx.lineTo(x + 48, feet);
    ctx.bezierCurveTo(x + 48, 512, x + 43, 468, x + 30, 438);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(213, 154, 77, 0.52)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 29, 442);
    ctx.bezierCurveTo(x + 44, 474, x + 45, 522, x + 48, feet);
    ctx.stroke();

    ctx.fillStyle = PALETTE.coat;
    ctx.beginPath();
    ctx.moveTo(x + 19, 442);
    ctx.bezierCurveTo(x + 42, 448, x + 52, 462, x + 67, 468);
    ctx.lineTo(x + 58, 480);
    ctx.bezierCurveTo(x + 42, 474, x + 28, 468, x + 10, 466);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1a1e18';
    ctx.beginPath();
    ctx.ellipse(x - 37, feet - 2, 27, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 28, feet - 2, 27, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.coat;
    ctx.beginPath();
    ctx.arc(x, 414, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0c1719';
    ctx.beginPath();
    ctx.ellipse(x, 398, 65, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 25, 398);
    ctx.quadraticCurveTo(x - 21, 352, x - 6, 350);
    ctx.lineTo(x + 18, 352);
    ctx.quadraticCurveTo(x + 28, 360, x + 28, 398);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6832';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 24, 390);
    ctx.lineTo(x + 27, 390);
    ctx.stroke();

    ctx.fillStyle = PALETTE.coat;
    ctx.beginPath();
    ctx.moveTo(x - 18, 430);
    ctx.bezierCurveTo(x - 62, 438, x - 78, 452, x - 101, 442);
    ctx.lineTo(x - 96, 454);
    ctx.bezierCurveTo(x - 70, 466, x - 49, 456, x - 18, 446);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(181, 129, 70, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = '#3b2f1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 62, 466);
    ctx.lineTo(lanternX - 6, lanternY - 16);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(lanternX, lanternY - 30, 7, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    roundRect(lanternX - 18, lanternY - 26, 36, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#ffe4a3';
    ctx.beginPath();
    roundRect(lanternX - 14, lanternY - 17, 28, 34, 5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    roundRect(lanternX - 14, lanternY - 17, 28, 34, 5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(84, 66, 30, 0.62)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(lanternX, lanternY - 17);
    ctx.lineTo(lanternX, lanternY + 17);
    ctx.moveTo(lanternX - 14, lanternY + 2);
    ctx.lineTo(lanternX + 14, lanternY + 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    roundRect(lanternX - 18, lanternY + 15, 36, 8, 3);
    ctx.fill();

    ctx.fillStyle = '#18251c';
    ctx.beginPath();
    roundRect(x - 33, 468, 28, 34, 6);
    ctx.fill();
    ctx.strokeStyle = '#8b7440';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 31, 468);
    ctx.lineTo(x + 22, 440);
    ctx.stroke();
  }

  function drawMoths(state, time) {
    if (!state.flags.freed) return;
    const moths = 24;
    for (let index = 0; index < moths; index += 1) {
      const phase = index * 2.399;
      const radius = 55 + (index % 7) * 15;
      const x = EYE.x + Math.cos(phase + time * 0.33) * radius;
      const y = EYE.y + Math.sin(phase * 1.3 + time * 0.41) * (radius * 0.72) - 22;
      const flicker = 0.46 + 0.54 * Math.abs(Math.sin(time * 2 + index));
      ctx.globalAlpha = flicker;
      ctx.fillStyle = '#ffe6a2';
      ctx.beginPath();
      ctx.ellipse(x - 3, y, 4, 2, -0.5, 0, Math.PI * 2);
      ctx.ellipse(x + 3, y, 4, 2, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (let index = 0; index < 12; index += 1) {
      const rise = (time * 18 + index * 13) % 52;
      const x = VENT.x + Math.sin(index * 2.1 + time) * (20 + rise * 0.4);
      const y = VENT.y - 6 - rise;
      ctx.globalAlpha = Math.max(0, 0.5 - rise / 110);
      ctx.fillStyle = '#ffe9ad';
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawDawnRays(time) {
    ctx.save();
    ctx.translate(EYE.x, EYE.y);
    ctx.globalAlpha = 0.10;
    for (let ray = 0; ray < 12; ray += 1) {
      const angle = (ray / 12) * Math.PI * 2 + time * 0.03;
      ctx.rotate(Math.PI / 6);
      const g = ctx.createLinearGradient(0, 0, 760, 0);
      g.addColorStop(0, 'rgba(255, 228, 156, 0.9)');
      g.addColorStop(1, 'rgba(255, 228, 156, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(760, -42);
      ctx.lineTo(760, 42);
      ctx.closePath();
      ctx.fill();
      void angle;
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawHotspotGlints(state, time) {
    const glints = {
      eye: [EYE.x + 44, EYE.y - 50],
      socket: [SOCKET.x + 30, SOCKET.y - 38],
      locker: [LOCKER.x + 118, LOCKER.y + 10],
      vent: [VENT.x + 34, VENT.y - 22],
    };
    for (let index = 0; index < HOTSPOTS.length; index += 1) {
      const spot = HOTSPOTS[index];
      const point = glints[spot.id];
      if (!point) continue;
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.5 + index * 1.7));
      ctx.globalAlpha = pulse;
      ctx.strokeStyle = '#ffe49a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(point[0] - 5, point[1]);
      ctx.lineTo(point[0] + 5, point[1]);
      ctx.moveTo(point[0], point[1] - 5);
      ctx.lineTo(point[0], point[1] + 5);
      ctx.stroke();
      ctx.fillStyle = '#fff2c2';
      ctx.beginPath();
      ctx.arc(point[0], point[1], 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    const hovered = state.ui.hoverHotspot;
    if (!hovered) return;
    const spot = HOTSPOTS.find((candidate) => candidate.id === hovered);
    if (!spot) return;
    ctx.strokeStyle = 'rgba(255, 224, 145, 0.86)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 7]);
    if (spot.shape.type === 'circle') {
      ctx.beginPath();
      ctx.arc(spot.shape.x, spot.shape.y, spot.shape.r + 9, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      roundRect(spot.shape.x - 8, spot.shape.y - 8, spot.shape.w + 16, spot.shape.h + 16, 10);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function drawHoverLabel(state) {
    const hovered = state.ui.hoverHotspot;
    if (!hovered) return;
    const spot = HOTSPOTS.find((candidate) => candidate.id === hovered);
    if (!spot) return;
    const anchors = {
      eye: [EYE.x + 18, EYE.y - 128],
      socket: [SOCKET.x - 42, SOCKET.y + 74],
      locker: [LOCKER.x + 2, LOCKER.y - 50],
      vent: [VENT.x - 30, VENT.y - 68],
    };
    const anchor = anchors[spot.id] ?? [state.ui.cursor.x + 22, state.ui.cursor.y + 24];
    ctx.save();
    ctx.font = `600 17px ${FONT.body}`;
    const width = ctx.measureText(spot.label).width + 28;
    const x = Math.min(VIEW.width - width - 10, Math.max(10, anchor[0]));
    const y = Math.min(VIEW.height - 110, Math.max(102, anchor[1]));
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(6, 19, 20, 0.92)';
    ctx.beginPath();
    roundRect(x, y, width, 34, 8);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(231, 198, 111, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    roundRect(x, y, width, 34, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, x + 14, y + 18);
    ctx.restore();
  }

  function drawCursor(state) {
    const cursor = state.ui.cursor;
    const x = cursor.x;
    const y = cursor.y;
    ctx.save();
    ctx.translate(x, y);
    if (cursor.kind === 'hand') {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#fff2c8';
      ctx.strokeStyle = '#4a3518';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.lineTo(-2, 20);
      ctx.quadraticCurveTo(-2, 28, 6, 28);
      ctx.lineTo(18, 28);
      ctx.quadraticCurveTo(24, 28, 24, 21);
      ctx.lineTo(24, 11);
      ctx.quadraticCurveTo(24, 7, 20, 7);
      ctx.lineTo(12, 7);
      ctx.lineTo(12, 2);
      ctx.quadraticCurveTo(12, -3, 8, -3);
      ctx.lineTo(5, -3);
      ctx.quadraticCurveTo(-2, -3, -2, 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#b58a45';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(12, 12);
      ctx.lineTo(20, 12);
      ctx.moveTo(12, 18);
      ctx.lineTo(20, 18);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#fff2c8';
      ctx.strokeStyle = '#3d2c15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 26);
      ctx.lineTo(7, 20);
      ctx.lineTo(13, 32);
      ctx.lineTo(19, 29);
      ctx.lineTo(13, 18);
      ctx.lineTo(23, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    if (state.selected) {
      const item = ITEMS[state.selected];
      ctx.save();
      ctx.font = `600 13px ${FONT.body}`;
      const width = ctx.measureText(item.name).width + 40;
      ctx.fillStyle = 'rgba(7, 20, 22, 0.92)';
      ctx.beginPath();
      roundRect(x + 26, y + 33, width, 28, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(231, 198, 111, 0.7)';
      ctx.stroke();
      drawItemIcon(item.icon, x + 36, y + 47, 18);
      ctx.fillStyle = PALETTE.gold;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.name, x + 50, y + 47);
      ctx.restore();
    }
  }

  function drawTitle(state) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 14;
    text('TIDEHEART', 42, 66, 44, PALETTE.ink, 'left', FONT.display, '600');
    ctx.shadowBlur = 0;
    text(state.flags.freed ? 'THE TIDE TURNS · THE END' : 'A LAMPLIGHTER’S ERRAND', 44, 90, 13, PALETTE.gold, 'left', FONT.body, '600');
    ctx.strokeStyle = 'rgba(231, 198, 111, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(44, 101);
    ctx.lineTo(190, 101);
    ctx.stroke();
    ctx.restore();
  }

  function drawObjective(state) {
    const x = 930;
    const y = 26;
    const w = 312;
    const h = 86;
    const marks = [state.flags.oiled, state.flags.wound, state.flags.freed];
    const labels = ['OIL', 'WIND', 'LIGHT'];
    ctx.save();
    ctx.fillStyle = PALETTE.panelSoft;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.stroke();
    text(state.flags.freed ? 'TIDE RESTORED' : 'WAKE THE STAR-WHALE', x + 18, y + 27, 15, PALETTE.gold, 'left', FONT.body, '700');
    for (let index = 0; index < 3; index += 1) {
      const px = x + 34 + index * 94;
      const py = y + 56;
      ctx.fillStyle = marks[index] ? PALETTE.gold : 'rgba(30, 52, 51, 0.9)';
      ctx.strokeStyle = marks[index] ? PALETTE.brassLight : 'rgba(139, 153, 133, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (marks[index]) {
        ctx.strokeStyle = '#26321f';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(px - 5, py);
        ctx.lineTo(px - 1, py + 4);
        ctx.lineTo(px + 6, py - 5);
        ctx.stroke();
      }
      text(labels[index], px + 18, py + 5, 15, marks[index] ? PALETTE.ink : PALETTE.muted, 'left', FONT.body, '600');
    }
    ctx.restore();
  }

  function drawDialogue(state) {
    const box = UI.dialogue;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = PALETTE.panel;
    ctx.beginPath();
    roundRect(box.x, box.y, box.w, box.h, 14);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(123, 98, 49, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    roundRect(box.x, box.y, box.w, box.h, 14);
    ctx.stroke();

    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    roundRect(box.x + 14, box.y + 14, 4, box.h - 28, 2);
    ctx.fill();

    text(state.dialogue.speaker, box.x + 32, box.y + 23, 14, PALETTE.gold, 'left', FONT.body, '700');
    const lines = wrapText(state.dialogue.text, box.w - 280, 23, FONT.display);
    text(lines[0] ?? '', box.x + 32, box.y + 50, 23, PALETTE.ink, 'left', FONT.display);
    if (lines.length > 1) text(lines[1], box.x + 32, box.y + 70, 23, PALETTE.ink, 'left', FONT.display);

    if (state.selected) {
      const item = ITEMS[state.selected];
      ctx.font = `600 13px ${FONT.body}`;
      const label = `USING  ${item.name.toUpperCase()}`;
      const width = ctx.measureText(label).width + 30;
      ctx.fillStyle = 'rgba(35, 45, 30, 0.9)';
      ctx.beginPath();
      roundRect(box.x + box.w - width - 18, box.y + 20, width, 30, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(231, 198, 111, 0.7)';
      ctx.stroke();
      text(label, box.x + box.w - width - 3, box.y + 40, 13, PALETTE.gold, 'left', FONT.body, '700');
    }
    ctx.restore();
  }

  function drawItemIcon(icon, cx, cy, size) {
    const s = size / 24;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    if (icon === 'key') {
      ctx.strokeStyle = PALETTE.brassLight;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(-8, 0, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(13, 0);
      ctx.moveTo(9, 0);
      ctx.lineTo(9, 6);
      ctx.moveTo(13, 0);
      ctx.lineTo(13, 4);
      ctx.stroke();
    } else if (icon === 'jar') {
      ctx.strokeStyle = '#9fd4c6';
      ctx.lineWidth = 2;
      ctx.fillStyle = 'rgba(159, 212, 198, 0.18)';
      ctx.beginPath();
      roundRect(-9, -10, 18, 21, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      roundRect(-10, -13, 20, 5, 2);
      ctx.fill();
      for (const dot of [[-4, -2], [3, -4], [1, 4], [-4, 5]]) {
        ctx.fillStyle = '#ffe49a';
        ctx.beginPath();
        ctx.arc(dot[0], dot[1], 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (icon === 'oil') {
      ctx.fillStyle = '#8b7540';
      ctx.beginPath();
      roundRect(-9, -8, 18, 19, 3);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassLight;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#b9a266';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3, -8);
      ctx.lineTo(-3, -13);
      ctx.lineTo(6, -13);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(9, -4);
      ctx.lineTo(14, -8);
      ctx.stroke();
      ctx.fillStyle = '#d8bd78';
      ctx.fillRect(-4, -1, 8, 7);
    } else if (icon === 'pearl') {
      glow(0, 0, 14, 'rgba(255, 243, 201, 0.8)', 'rgba(255, 243, 201, 0)');
      ctx.fillStyle = PALETTE.pearl;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fffdf0';
      ctx.beginPath();
      ctx.arc(-2, -3, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawInventory(state) {
    const bar = UI.inventory;
    ctx.save();
    ctx.fillStyle = gradient(0, bar.y, 0, bar.y + bar.h, [[0, 'rgba(10, 28, 29, 0.97)'], [1, 'rgba(4, 12, 13, 0.99)']]);
    ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
    ctx.strokeStyle = 'rgba(123, 98, 49, 0.95)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, bar.y + 1);
    ctx.lineTo(VIEW.width, bar.y + 1);
    ctx.stroke();
    text('SATCHEL', 42, bar.y + 32, 21, PALETTE.gold, 'left', FONT.display, '600');
    text('PICK ITEM · THEN CLICK', 42, bar.y + 53, 12, PALETTE.muted, 'left', FONT.body, '600');

    const items = orderedInventory(state);
    for (let slot = 0; slot < UI.maxCards; slot += 1) {
      const card = UI.card;
      const x = card.x + slot * (card.w + card.gap);
      const y = card.y;
      const id = items[slot];
      const selected = id !== undefined && state.selected === id;
      const hovered = id !== undefined && state.ui.hoverCard === slot;
      ctx.fillStyle = id ? 'rgba(15, 43, 44, 0.92)' : 'rgba(10, 26, 27, 0.5)';
      ctx.strokeStyle = selected ? PALETTE.gold : hovered ? 'rgba(231, 198, 111, 0.7)' : 'rgba(75, 105, 96, 0.55)';
      ctx.lineWidth = selected ? 2.5 : 1.4;
      ctx.setLineDash(id ? [] : [5, 6]);
      ctx.beginPath();
      roundRect(x, y, card.w, card.h, 10);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      if (selected) {
        ctx.globalAlpha = 0.18;
        glow(x + card.w / 2, y + card.h / 2, 82, 'rgba(255, 224, 145, 0.9)', 'rgba(255, 224, 145, 0)');
        ctx.globalAlpha = 1;
      }
      if (!id) continue;
      const item = ITEMS[id];
      drawItemIcon(item.icon, x + 30, y + card.h / 2, 34);
      text(item.short, x + 56, y + 38, 17, selected ? PALETTE.ink : '#dbe4cf', 'left', FONT.body, '600');
    }
    ctx.restore();
  }

  function drawSolvedBanner(state, time) {
    if (!state.flags.freed) return;
    const pulse = 0.7 + Math.sin(time * 0.9) * 0.3;
    ctx.save();
    ctx.globalAlpha = 0.86 + pulse * 0.14;
    ctx.textAlign = 'center';
    ctx.font = `600 27px ${FONT.display}`;
    ctx.fillStyle = '#ffe6a0';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 12;
    ctx.fillText('THE TIDE TURNS', 640, 57);
    ctx.shadowBlur = 0;
    ctx.font = `600 12px ${FONT.body}`;
    ctx.fillStyle = '#f4ead2';
    ctx.fillText('THE STAR-WHALE DREAMS AGAIN', 640, 79);
    ctx.restore();
  }

  function draw(state, time) {
    resize();
    const dawn = state.flags.freed;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#03090b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VIEW.width, VIEW.height);
    ctx.clip();

    drawSky(time, dawn);
    drawSea(time, dawn, state);
    drawBeach(time, dawn);
    drawWhale(state, time);
    drawLocker(state, time);
    drawLamplighter(state, time);
    drawMoths(state, time);
    if (dawn) drawDawnRays(time);

    ctx.fillStyle = 'rgba(4, 10, 12, 0.13)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    drawHotspotGlints(state, time);
    drawTitle(state);
    drawObjective(state);
    drawSolvedBanner(state, time);
    drawDialogue(state);
    drawInventory(state);
    drawHoverLabel(state);
    drawCursor(state);

    ctx.restore();
  }

  return { draw };
}
