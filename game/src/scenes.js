// Ember Edition artwork: three vector pictures painted on a 560 by 460 stage.
// Every painter receives the canvas context plus a flag; when the flag is set,
// the painter swaps in that picture's seven altered details. The exported
// scene table at the bottom records where each alteration sits, in the same
// picture coordinates the painters draw in, along with its caption.

export const PW = 560;
export const PH = 460;

const FULL_TURN = Math.PI * 2;

// Small drawing vocabulary shared by all three pictures.

function rounded(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

function disc(c, x, y, r, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, FULL_TURN);
  c.fill();
}

function oval(c, x, y, rx, ry, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, FULL_TURN);
  c.fill();
}

function shape(c, points, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (const point of points.slice(1)) c.lineTo(point[0], point[1]);
  c.closePath();
  c.fill();
}

function stroke(c, x1, y1, x2, y2, colour, width) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

function wash(c, x, y, w, h, stops) {
  const gradient = c.createLinearGradient(x, y, x, y + h);
  for (const [offset, colour] of stops) gradient.addColorStop(offset, colour);
  c.fillStyle = gradient;
  c.fillRect(x, y, w, h);
}

function puff(c, x, y, scale, colour = '#ffffff') {
  c.fillStyle = colour;
  const lobes = [[0, 0, 26], [28, 4, 20], [-28, 6, 18], [8, -12, 20]];
  for (const [dx, dy, r] of lobes) {
    c.beginPath();
    c.arc(x + dx * scale, y + dy * scale, r * scale, 0, FULL_TURN);
    c.fill();
  }
  rounded(c, x - 42 * scale, y - 2 * scale, 86 * scale, 20 * scale, 10 * scale);
  c.fill();
}

function label(c, s, x, y, size, colour, align = 'center', weight = 800) {
  c.fillStyle = colour;
  c.font = `${weight} ${size}px system-ui,sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

/* ============================ Ember Harbor ============================ */

function paintHarbor(c, alt) {
  // Sky fading into a warm band at the horizon.
  wash(c, 0, 0, PW, 300, [[0, '#7ec8e3'], [0.6, '#bfe7f2'], [1, '#fdeecb']]);

  // Sun: golden normally, pink in the altered picture.
  disc(c, 478, 64, 44, alt ? '#ff8fab' : '#ffd23f');
  disc(c, 478, 64, 34, alt ? '#ffb3c6' : '#ffe27a');

  puff(c, 110, 62, 1);
  puff(c, 300, 44, 0.75);

  // Gulls are two shallow arcs; the lowest one disappears when altered.
  const gull = (x, y, s) => {
    c.strokeStyle = '#33566b';
    c.lineWidth = 3;
    c.lineCap = 'round';
    for (const side of [-1, 1]) {
      c.beginPath();
      c.arc(x + side * 10 * s, y, 10 * s, Math.PI * 1.15, Math.PI * 1.85);
      c.stroke();
    }
  };
  gull(190, 96, 1);
  gull(240, 122, 0.8);
  if (!alt) gull(140, 132, 0.9);

  // Hills behind the shoreline houses.
  shape(c, [[0, 262], [90, 196], [190, 262]], '#7fb069');
  shape(c, [[130, 262], [250, 182], [370, 262]], '#588157');

  const house = (x, y, walls, roof, lit) => {
    c.fillStyle = walls;
    c.fillRect(x, y, 54, 46);
    shape(c, [[x - 6, y], [x + 27, y - 26], [x + 60, y]], roof);
    c.fillStyle = lit ? '#ffe27a' : '#274156';
    c.fillRect(x + 8, y + 14, 13, 15);
    c.fillRect(x + 33, y + 14, 13, 15);
    c.fillStyle = '#5b3a29';
    c.fillRect(x + 22, y + 28, 12, 18);
  };
  house(36, 216, '#fff3d6', '#c75146', true);
  house(112, 224, '#f6d8b1', '#8a5a44', alt); // middle windows light up
  house(196, 212, '#e8f1f2', '#3d6e8f', true);

  // Lighthouse: tapered tower, clipped stripes, lamp room, cap and door.
  shape(c, [[452, 262], [462, 128], [492, 128], [502, 262]], '#f8f9fa');
  c.save();
  c.beginPath();
  c.moveTo(452, 262);
  c.lineTo(462, 128);
  c.lineTo(492, 128);
  c.lineTo(502, 262);
  c.closePath();
  c.clip();
  c.fillStyle = alt ? '#4361ee' : '#e63946'; // stripes turn blue
  c.fillRect(448, 156, 60, 26);
  c.fillRect(448, 212, 60, 26);
  c.restore();
  c.fillStyle = '#274156';
  c.fillRect(460, 104, 34, 26);
  disc(c, 477, 117, 8, '#ffe27a');
  shape(c, [[454, 104], [477, 82], [500, 104]], '#274156');
  c.fillStyle = '#5b3a29';
  c.fillRect(470, 232, 14, 30);

  // Pennant on the cap: orange, or teal when altered.
  stroke(c, 477, 82, 477, 58, '#274156', 3);
  shape(c, [[477, 58], [503, 64], [477, 72]], alt ? '#2a9d8f' : '#f4a261');

  // Sea, with a field of small wave arcs and the lamp's reflection.
  wash(c, 0, 262, PW, 198, [[0, '#2a9d8f'], [1, '#14666b']]);
  c.strokeStyle = 'rgba(255,255,255,.55)';
  c.lineWidth = 3;
  c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 18 + ((i * 83) % 520);
    const y = 282 + ((i * 47) % 158);
    c.beginPath();
    c.arc(x, y, 13, Math.PI * 1.08, Math.PI * 1.55);
    c.stroke();
  }
  oval(c, 477, 292, 64, 10, 'rgba(255,226,122,.35)');

  // The big sailboat; its red sail band is removed in the altered picture.
  stroke(c, 150, 196, 150, 330, '#5b3a29', 5);
  shape(c, [[156, 206], [156, 316], [228, 316]], '#ffffff');
  if (!alt) shape(c, [[156, 252], [156, 278], [196, 278]], '#e63946');
  shape(c, [[144, 222], [144, 316], [92, 316]], '#fdeecb');
  shape(c, [[72, 330], [248, 330], [222, 362], [98, 362]], '#8a5a44');
  c.fillStyle = '#c75146';
  c.fillRect(84, 330, 152, 10);
  disc(c, 126, 348, 7, '#f8f9fa');
  disc(c, 160, 348, 7, '#f8f9fa');
  disc(c, 194, 348, 7, '#f8f9fa');

  // A smaller boat further out.
  shape(c, [[318, 352], [412, 352], [394, 376], [334, 376]], '#3d6e8f');
  stroke(c, 364, 300, 364, 352, '#5b3a29', 4);
  shape(c, [[368, 306], [368, 348], [402, 348]], '#ffd23f');

  // Buoy: red, or violet when altered, with a white band and lamp.
  shape(c, [[492, 392], [516, 392], [508, 368], [500, 368]], alt ? '#8338ec' : '#e63946');
  c.fillStyle = '#fff';
  c.fillRect(496, 380, 16, 6);
  disc(c, 504, 362, 6, '#ffd23f');

  // Foreground dock, crates and a life ring.
  c.fillStyle = '#7a4b2a';
  c.fillRect(0, 404, 210, 14);
  for (let x = 8; x < 210; x += 34) c.fillRect(x, 418, 10, 34);
  c.fillStyle = '#b07d4f';
  c.fillRect(22, 368, 36, 36);
  c.strokeStyle = '#7a4b2a';
  c.lineWidth = 3;
  c.strokeRect(22, 368, 36, 36);
  stroke(c, 22, 368, 58, 404, '#7a4b2a', 3);
  stroke(c, 58, 368, 22, 404, '#7a4b2a', 3);
  c.fillStyle = '#c98f57';
  c.fillRect(62, 380, 30, 24);
  c.strokeRect(62, 380, 30, 24);
  disc(c, 120, 392, 13, '#e63946');
  disc(c, 120, 392, 7, '#fff');

  label(c, 'EMBER HARBOR', 452, 432, 15, 'rgba(255,255,255,.85)');
}

/* ============================ Ember Kitchen =========================== */

function paintKitchen(c, alt) {
  // Warm wall and a plank floor.
  wash(c, 0, 0, PW, 460, [[0, '#f7e8cf'], [1, '#eed9b7']]);
  c.fillStyle = '#d9a05b';
  c.fillRect(0, 372, PW, 88);
  c.strokeStyle = 'rgba(122,75,42,.35)';
  c.lineWidth = 2;
  for (let x = 0; x < PW; x += 70) {
    c.beginPath();
    c.moveTo(x, 372);
    c.lineTo(x - 26, 460);
    c.stroke();
  }

  // Concentric oval rug.
  oval(c, 280, 424, 168, 30, '#c75146');
  oval(c, 280, 424, 128, 21, '#e9c46a');
  oval(c, 280, 424, 84, 13, '#2a9d8f');

  // Window looking onto hills; curtains swap red for blue when altered.
  rounded(c, 196, 36, 168, 158, 10);
  c.fillStyle = '#a8dadc';
  c.fill();
  c.strokeStyle = '#8a5a44';
  c.lineWidth = 8;
  c.stroke();
  disc(c, 322, 78, 20, '#ffd23f');
  puff(c, 248, 84, 0.55);
  shape(c, [[196, 168], [262, 116], [330, 168], [364, 140], [364, 194], [196, 194]], '#7fb069');
  stroke(c, 280, 36, 280, 194, '#8a5a44', 6);
  stroke(c, 196, 115, 364, 115, '#8a5a44', 6);
  const curtain = alt ? '#4361ee' : '#e63946';
  shape(c, [[188, 28], [232, 28], [222, 150], [196, 178], [188, 120]], curtain);
  shape(c, [[372, 28], [328, 28], [338, 150], [364, 178], [372, 120]], curtain);
  c.fillStyle = '#5b3a29';
  c.fillRect(182, 20, 196, 8);

  // Potted flower on the sill; its bloom turns violet when altered.
  shape(c, [[258, 196], [302, 196], [294, 224], [266, 224]], '#c75146');
  stroke(c, 280, 196, 280, 168, '#2d6a4f', 4);
  stroke(c, 280, 182, 262, 166, '#2d6a4f', 3);
  stroke(c, 280, 182, 298, 166, '#2d6a4f', 3);
  disc(c, 280, 160, 11, alt ? '#8338ec' : '#ff8fab');
  disc(c, 280, 160, 5, '#ffd23f');
  oval(c, 258, 164, 10, 6, '#40916c');
  oval(c, 302, 164, 10, 6, '#40916c');

  // Wall clock; the short hand points the other way when altered.
  disc(c, 478, 84, 40, '#fff');
  c.strokeStyle = '#274156';
  c.lineWidth = 7;
  c.beginPath();
  c.arc(478, 84, 40, 0, FULL_TURN);
  c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * FULL_TURN;
    stroke(c,
      478 + Math.sin(a) * 30, 84 - Math.cos(a) * 30,
      478 + Math.sin(a) * 35, 84 - Math.cos(a) * 35,
      '#274156', 3);
  }
  stroke(c, 478, 84, 478, 60, '#274156', 5);
  if (alt) stroke(c, 478, 84, 456, 96, '#274156', 5);
  else stroke(c, 478, 84, 500, 96, '#274156', 5);
  disc(c, 478, 84, 5, '#e63946');

  // Wall cabinets and a rail of pans; the middle pan vanishes when altered.
  c.fillStyle = '#2a9d8f';
  c.fillRect(24, 44, 128, 86);
  c.strokeStyle = '#1d6f65';
  c.lineWidth = 4;
  c.strokeRect(32, 52, 52, 70);
  c.strokeRect(92, 52, 52, 70);
  disc(c, 78, 88, 4, '#ffd23f');
  disc(c, 98, 88, 4, '#ffd23f');
  stroke(c, 24, 152, 152, 152, '#8a5a44', 5);
  const pan = (x) => {
    stroke(c, x, 152, x, 168, '#555', 4);
    disc(c, x, 190, 20, '#6c757d');
    disc(c, x, 190, 14, '#adb5bd');
  };
  pan(48);
  if (!alt) pan(92);
  pan(134);

  // Fridge with magnets and a shopping note; one magnet changes shape.
  rounded(c, 448, 150, 88, 222, 12);
  c.fillStyle = '#e9ecef';
  c.fill();
  c.strokeStyle = '#adb5bd';
  c.lineWidth = 3;
  c.stroke();
  stroke(c, 448, 226, 536, 226, '#adb5bd', 4);
  stroke(c, 462, 176, 462, 212, '#6c757d', 5);
  stroke(c, 462, 240, 462, 282, '#6c757d', 5);
  disc(c, 492, 182, 8, '#e63946');
  disc(c, 516, 202, 8, '#ffd23f');
  if (alt) shape(c, [[492, 252], [504, 274], [480, 274]], '#8338ec');
  else disc(c, 492, 264, 9, '#2a9d8f');
  rounded(c, 486, 292, 40, 30, 3);
  c.fillStyle = '#fff3d6';
  c.fill();
  label(c, 'milk', 506, 307, 11, '#8a5a44');

  // Counter run with cupboard doors and a four-ring stove.
  c.fillStyle = '#8a5a44';
  c.fillRect(16, 262, 300, 16);
  c.fillStyle = '#f1fa8c';
  c.fillRect(16, 278, 300, 94);
  c.fillStyle = '#e9c46a';
  for (const x of [28, 104, 228]) c.fillRect(x, 290, 64, 70);
  c.fillStyle = '#495057';
  c.fillRect(168, 278, 76, 94);
  for (const [x, y] of [[188, 300], [224, 300], [188, 332], [224, 332]]) {
    disc(c, x, y, 13, '#212529');
  }

  // Kettle on the stove, steam curling up.
  oval(c, 206, 262, 26, 18, '#e63946');
  stroke(c, 182, 258, 164, 246, '#e63946', 7);
  c.strokeStyle = 'rgba(120,140,160,.7)';
  c.lineWidth = 4;
  c.lineCap = 'round';
  for (const dx of [-10, 4]) {
    c.beginPath();
    c.moveTo(206 + dx, 238);
    c.quadraticCurveTo(198 + dx, 224, 208 + dx, 212);
    c.stroke();
  }

  // Fruit bowl; the middle apple becomes an orange when altered.
  shape(c, [[52, 262], [132, 262], [116, 286], [68, 286]], '#3d6e8f');
  disc(c, 70, 252, 15, '#e63946');
  disc(c, 94, 246, 15, alt ? '#f4842b' : '#e63946');
  disc(c, 116, 252, 15, '#ffd23f');
  oval(c, 94, 230, 8, 5, '#40916c');

  // Mug beside the stove: teal, or violet when altered.
  const mug = alt ? '#8338ec' : '#2a9d8f';
  rounded(c, 262, 236, 30, 26, 5);
  c.fillStyle = mug;
  c.fill();
  c.strokeStyle = mug;
  c.lineWidth = 5;
  c.beginPath();
  c.arc(296, 249, 9, -1.2, 1.2);
  c.stroke();

  // Round table with two chairs and a plate.
  oval(c, 392, 332, 86, 20, '#b07d4f');
  c.fillStyle = '#8a5a44';
  c.fillRect(384, 332, 14, 52);
  rounded(c, 318, 322, 14, 58, 5);
  c.fillStyle = '#7a4b2a';
  c.fill();
  rounded(c, 452, 322, 14, 58, 5);
  c.fill();
  disc(c, 392, 314, 17, '#fff');
  disc(c, 392, 314, 11, '#f4a261');

  // Cat asleep on the rug.
  oval(c, 150, 424, 42, 18, '#f4a261');
  disc(c, 188, 414, 17, '#f4a261');
  shape(c, [[176, 402], [180, 388], [190, 400]], '#f4a261');
  shape(c, [[192, 400], [202, 388], [204, 404]], '#f4a261');
  c.strokeStyle = '#c96f2e';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(112, 418, 16, 2.6, 5.4);
  c.stroke();
  stroke(c, 180, 414, 188, 414, '#5b3a29', 3);
  stroke(c, 194, 414, 202, 414, '#5b3a29', 3);

  label(c, 'EMBER KITCHEN', 92, 24, 14, '#8a5a44');
}

/* ============================ Ember Garden ============================ */

function paintGarden(c, alt) {
  // Sky, sun and clouds; the small low cloud is missing when altered.
  wash(c, 0, 0, PW, 300, [[0, '#8ecae6'], [1, '#e0f4f8']]);
  disc(c, 66, 62, 34, '#ffd23f');
  disc(c, 66, 62, 26, '#ffe27a');
  puff(c, 210, 58, 0.9);
  puff(c, 430, 44, 0.7);
  if (!alt) puff(c, 330, 104, 0.55);

  // Two rolling bands of ground.
  shape(c, [[0, 300], [160, 258], [360, 292], [560, 262], [560, 460], [0, 460]], '#74c69d');
  shape(c, [[0, 356], [220, 322], [560, 352], [560, 460], [0, 460]], '#40916c');

  // Picket fence; the middle plank is painted red when altered.
  for (let i = 0; i < 9; i++) {
    const x = 330 + i * 26;
    const plank = alt && i === 4 ? '#e63946' : '#f1faee';
    c.fillStyle = plank;
    c.fillRect(x, 238, 18, 74);
    shape(c, [[x, 238], [x + 9, 224], [x + 18, 238]], plank);
  }
  c.fillStyle = 'rgba(0,0,0,.08)';
  c.fillRect(326, 258, 234, 8);
  c.fillRect(326, 288, 234, 8);

  // Apple tree; one apple is picked in the altered picture.
  shape(c, [[118, 340], [134, 220], [150, 340]], '#7a4b2a');
  stroke(c, 134, 252, 92, 214, '#7a4b2a', 10);
  stroke(c, 134, 240, 178, 206, '#7a4b2a', 10);
  for (const [x, y, r] of [[134, 150, 74], [82, 188, 48], [188, 188, 50], [134, 104, 48]]) {
    disc(c, x, y, r, '#2d6a4f');
  }
  for (const [x, y, r] of [[110, 132, 44], [164, 140, 42], [134, 186, 46]]) {
    disc(c, x, y, r, '#40916c');
  }
  const apples = [[96, 150], [150, 112], [186, 176], [118, 206], [168, 214]];
  apples.forEach(([x, y], i) => {
    if (alt && i === 3) return;
    disc(c, x, y, 10, '#e63946');
    oval(c, x + 5, y - 10, 6, 4, '#74c69d');
  });

  // Birdhouse on a post, roof re-coloured when altered, bird peeking out.
  stroke(c, 474, 330, 474, 238, '#7a4b2a', 8);
  c.fillStyle = '#f4a261';
  c.fillRect(446, 188, 56, 52);
  shape(c, [[438, 190], [474, 158], [510, 190]], alt ? '#4361ee' : '#c75146');
  disc(c, 474, 208, 12, '#5b3a29');
  stroke(c, 462, 230, 486, 230, '#7a4b2a', 5);
  disc(c, 474, 184, 7, '#3d6e8f');
  oval(c, 474, 196, 8, 7, '#a8dadc');

  // Garden shed behind the path.
  c.fillStyle = '#e9c46a';
  c.fillRect(238, 238, 84, 72);
  shape(c, [[230, 240], [280, 206], [330, 240]], '#8a5a44');
  c.fillStyle = '#5b3a29';
  c.fillRect(264, 262, 30, 48);
  disc(c, 288, 288, 3, '#ffd23f');
  rounded(c, 244, 252, 16, 16, 2);
  c.fillStyle = '#a8dadc';
  c.fill();

  // Stepping stones; the second one is gone when altered.
  const stones = [[280, 330, 30], [268, 362, 36], [286, 398, 44], [272, 436, 52]];
  stones.forEach(([x, y, r], i) => {
    if (alt && i === 1) return;
    oval(c, x, y, r, r * 0.42, '#ced4da');
    oval(c, x - 6, y - 4, r * 0.6, r * 0.26, '#e9ecef');
  });

  // Flower beds; the leftmost tulip turns violet when altered.
  const flower = (x, y, petal) => {
    stroke(c, x, y, x, y - 22, '#2d6a4f', 4);
    oval(c, x - 8, y - 10, 8, 4, '#40916c');
    for (const dx of [-8, 0, 8]) oval(c, x + dx, y - 30, 7, 12, petal);
    disc(c, x, y - 24, 5, '#ffd23f');
  };
  flower(56, 420, alt ? '#8338ec' : '#ff8fab');
  flower(96, 436, '#ffd23f');
  flower(140, 418, '#ff8fab');
  flower(420, 428, '#ffd23f');
  flower(466, 414, '#ff8fab');
  flower(512, 434, '#e63946');
  for (let i = 0; i < 40; i++) {
    const x = 14 + ((i * 97) % 532);
    const y = 330 + ((i * 53) % 116);
    disc(c, x, y, 3, i % 3 ? '#ffffff' : '#ffd23f');
  }

  // Watering can: blue, or red when altered.
  const can = alt ? '#e63946' : '#3d6e8f';
  rounded(c, 356, 384, 52, 38, 8);
  c.fillStyle = can;
  c.fill();
  shape(c, [[408, 392], [440, 372], [446, 384], [412, 406]], can);
  disc(c, 444, 378, 9, can);
  c.strokeStyle = can;
  c.lineWidth = 6;
  c.beginPath();
  c.arc(382, 384, 18, Math.PI, FULL_TURN);
  c.stroke();

  // Butterfly drifting over the shed.
  const wing = '#8338ec';
  oval(c, 238, 150, 16, 10, wing);
  oval(c, 270, 150, 16, 10, wing);
  oval(c, 242, 166, 12, 8, wing);
  oval(c, 266, 166, 12, 8, wing);
  oval(c, 254, 158, 5, 16, '#333');
  stroke(c, 254, 144, 242, 130, '#333', 3);
  stroke(c, 254, 144, 266, 130, '#333', 3);

  // Hedges and a toadstool.
  oval(c, 60, 340, 66, 30, '#2d6a4f');
  oval(c, 510, 348, 62, 28, '#2d6a4f');
  shape(c, [[196, 420], [222, 420], [214, 392], [204, 392]], '#f1faee');
  c.fillStyle = '#e63946';
  c.beginPath();
  c.arc(209, 394, 24, Math.PI, FULL_TURN);
  c.fill();
  disc(c, 198, 382, 5, '#fff');
  disc(c, 218, 378, 4, '#fff');

  label(c, 'EMBER GARDEN', 280, 24, 14, 'rgba(39,65,86,.75)');
}

/* ============================ Night Market ============================ */
// Bonus scene: a lantern-lit street market after dark. The palette flips
// the other three pictures on their heads — deep indigo sky, warm pools of
// lamplight — so the alterations hide in glow and clutter rather than in
// flat daylight shapes.
function paintNightMarket(c, alt) {
  // Night sky deepening toward the rooftops.
  wash(c, 0, 0, PW, 300, [[0, '#1b2340'], [0.65, '#2c3560'], [1, '#4a4470']]);

  // A scatter of stars; positions are fixed so both panels agree.
  for (let i = 0; i < 42; i++) {
    const x = 14 + ((i * 131) % 532);
    const y = 12 + ((i * 57) % 150);
    disc(c, x, y, i % 4 === 0 ? 2.4 : 1.4, 'rgba(255,248,220,.85)');
  }

  // Moon with a soft halo; it turns mint-green in the altered picture.
  disc(c, 478, 62, 46, 'rgba(255,238,180,.16)');
  disc(c, 478, 62, 32, alt ? '#8ce8c3' : '#f7e8b0');
  disc(c, 466, 52, 6, 'rgba(180,160,110,.35)');
  disc(c, 490, 74, 4, 'rgba(180,160,110,.35)');
  disc(c, 484, 46, 3, 'rgba(180,160,110,.30)');

  // Rooftop silhouettes behind the stalls, chimneys and lit windows.
  c.fillStyle = '#232a4a';
  c.fillRect(0, 168, 150, 92);
  c.fillRect(150, 148, 170, 112);
  c.fillRect(320, 176, 240, 84);
  shape(c, [[-8, 170], [72, 122], [158, 170]], '#1a2040');
  shape(c, [[142, 150], [235, 102], [328, 150]], '#1a2040');
  shape(c, [[312, 178], [438, 130], [568, 178]], '#1a2040');
  c.fillRect(96, 104, 16, 34);
  c.fillRect(408, 112, 16, 32);
  for (const [x, y] of [[38, 196], [88, 214], [196, 182], [262, 200], [368, 204], [500, 196]]) {
    c.fillStyle = '#ffd98a';
    c.fillRect(x, y, 16, 20);
    stroke(c, x + 8, y, x + 8, y + 20, '#8a6a3a', 2);
  }

  // Market sign strung between two poles over the lane.
  stroke(c, 196, 128, 196, 238, '#5b3a29', 6);
  stroke(c, 364, 128, 364, 238, '#5b3a29', 6);
  rounded(c, 204, 116, 152, 40, 10);
  c.fillStyle = '#7a2e35';
  c.fill();
  c.strokeStyle = '#ffd98a';
  c.lineWidth = 3;
  c.stroke();
  label(c, 'NIGHT MARKET', 280, 137, 19, '#ffe9b8');

  // Two swags of string lights sagging across the top of the lane.
  const swag = (x1, y1, x2, y2, sag, bulbs) => {
    c.strokeStyle = 'rgba(20,16,30,.8)';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
    c.stroke();
    for (let i = 1; i < bulbs; i++) {
      const t = i / bulbs;
      const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
      const by = (1 - t) * (1 - t) * y1 +
        2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
      disc(c, bx, by + 7, 9, 'rgba(255,205,110,.22)');
      disc(c, bx, by + 7, 4.5, i % 2 ? '#ffd98a' : '#ffb37a');
    }
  };
  swag(8, 92, 276, 70, 52, 9);
  swag(284, 70, 552, 96, 52, 9);

  // Paper lanterns hanging at different heights; the leftmost is missing
  // in the altered picture.
  const lantern = (x, y, colour) => {
    stroke(c, x, y - 34, x, y - 14, '#2b2135', 2.5);
    oval(c, x, y, 17, 15, colour);
    oval(c, x, y, 10, 15, 'rgba(255,255,255,.18)');
    c.fillStyle = '#8a5a2a';
    c.fillRect(x - 7, y - 17, 14, 5);
    c.fillRect(x - 7, y + 12, 14, 5);
    stroke(c, x, y + 17, x, y + 30, '#e9c46a', 3);
  };
  if (!alt) lantern(128, 96, '#e63946');
  lantern(64, 132, '#f4842b');
  lantern(498, 140, '#e9c46a');

  // A stall: striped awning on poles, counter, and a front cloth. The
  // left stall's awning stripes swap red for blue when altered.
  const stall = (x, stripe, cloth) => {
    stroke(c, x + 8, 238, x + 8, 356, '#5b3a29', 6);
    stroke(c, x + 152, 238, x + 152, 356, '#5b3a29', 6);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? '#fff3d6' : stripe;
      shape(c, [
        [x + i * 20, 206], [x + i * 20 + 20, 206],
        [x + i * 20 + 26, 240], [x + i * 20 - 6, 240],
      ], c.fillStyle);
    }
    c.fillStyle = '#8a5a44';
    c.fillRect(x - 2, 318, 164, 14);
    c.fillStyle = cloth;
    c.fillRect(x + 4, 332, 152, 42);
    c.fillStyle = 'rgba(255,255,255,.16)';
    c.fillRect(x + 4, 332, 152, 8);
  };
  stall(28, alt ? '#4361ee' : '#e63946', '#7a2e35');
  stall(208, '#2a9d8f', '#1d5c54');
  stall(388, '#8338ec', '#4a2a72');

  // Left stall goods: jars of preserves and a stack of bowls.
  for (let i = 0; i < 4; i++) {
    const jx = 52 + i * 34;
    rounded(c, jx, 282, 24, 36, 5);
    c.fillStyle = ['#e9c46a', '#e63946', '#f4842b', '#a7c957'][i];
    c.fill();
    c.fillStyle = '#5b3a29';
    c.fillRect(jx + 3, 276, 18, 8);
    oval(c, jx + 8, 296, 4, 9, 'rgba(255,255,255,.35)');
  }
  for (let i = 0; i < 3; i++) {
    oval(c, 178, 312 - i * 11, 22 - i * 3, 7, ['#3d6e8f', '#e9c46a', '#e63946'][i]);
  }

  // Middle stall goods: bolts of cloth leaning in a row.
  const fabrics = ['#ff8fab', '#ffd23f', '#2a9d8f', '#4361ee', '#f4842b'];
  fabrics.forEach((colour, i) => {
    c.save();
    c.translate(238 + i * 28, 318);
    c.rotate(-0.16 + i * 0.05);
    c.fillStyle = colour;
    c.fillRect(-10, -58, 20, 58);
    c.fillStyle = 'rgba(255,255,255,.28)';
    c.fillRect(-10, -58, 6, 58);
    c.restore();
  });
  label(c, 'SILK', 280, 352, 15, '#ffe9b8');

  // Right stall goods: a pyramid of fruit. The oranges turn into green
  // apples in the altered picture.
  const fruit = alt ? '#7fb069' : '#f4842b';
  const pile = [[420, 306], [448, 306], [476, 306], [504, 306],
    [434, 284], [462, 284], [490, 284], [448, 262], [476, 262], [462, 242]];
  for (const [x, y] of pile) {
    disc(c, x, y, 15, fruit);
    oval(c, x + 5, y - 13, 6, 4, '#40916c');
    oval(c, x - 5, y - 5, 4, 6, 'rgba(255,255,255,.35)');
  }
  shape(c, [[404, 318], [520, 318], [506, 334], [418, 334]], '#8a5a44');

  // Ground: cobbled lane with warm light pooling under each stall.
  wash(c, 0, 374, PW, 86, [[0, '#3a3358'], [1, '#272243']]);
  for (const cx of [108, 288, 468]) {
    oval(c, cx, 392, 96, 20, 'rgba(255,196,110,.16)');
  }
  for (let i = 0; i < 34; i++) {
    const x = 18 + ((i * 89) % 524);
    const y = 384 + ((i * 37) % 66);
    oval(c, x, y, 17, 6, 'rgba(255,255,255,.07)');
  }

  // A puddle catching the lantern light; its reflection shifts from
  // amber to violet when altered.
  oval(c, 280, 424, 74, 15, '#1f2a4d');
  oval(c, 280, 424, 58, 10, alt ? 'rgba(160,120,255,.45)' : 'rgba(255,196,110,.45)');
  oval(c, 252, 421, 18, 4, 'rgba(255,255,255,.35)');

  // Crates at the lane's edge; the fish crate empties when altered.
  c.fillStyle = '#b07d4f';
  c.fillRect(58, 384, 76, 40);
  c.strokeStyle = '#7a4b2a';
  c.lineWidth = 3;
  c.strokeRect(58, 384, 76, 40);
  stroke(c, 58, 404, 134, 404, '#7a4b2a', 3);
  if (!alt) {
    for (const fx of [78, 100, 120]) {
      oval(c, fx, 392, 15, 6, '#a8dadc');
      shape(c, [[fx + 13, 392], [fx + 22, 386], [fx + 22, 398]], '#7fb8c9');
      disc(c, fx - 8, 390, 2, '#274156');
    }
  }

  // A cat threading between the stalls, tail up.
  oval(c, 452, 416, 30, 13, '#2b2135');
  disc(c, 480, 406, 12, '#2b2135');
  shape(c, [[472, 398], [474, 386], [481, 396]], '#2b2135');
  shape(c, [[484, 396], [490, 386], [492, 398]], '#2b2135');
  c.strokeStyle = '#2b2135';
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(424, 412);
  c.quadraticCurveTo(404, 396, 410, 374);
  c.stroke();
  disc(c, 476, 405, 2.2, '#ffd98a');
  disc(c, 486, 405, 2.2, '#ffd98a');

  // Standing lantern by the right stall; its glow turns violet when
  // altered.
  stroke(c, 534, 428, 534, 356, '#3a2a20', 6);
  rounded(c, 518, 322, 32, 38, 7);
  c.fillStyle = alt ? '#b388ff' : '#ffd98a';
  c.fill();
  c.strokeStyle = '#3a2a20';
  c.lineWidth = 3;
  c.stroke();
  shape(c, [[514, 324], [534, 306], [554, 324]], '#3a2a20');
  disc(c, 534, 341, 26, alt ? 'rgba(160,120,255,.20)' : 'rgba(255,205,110,.22)');

  label(c, 'NIGHT MARKET', 96, 446, 14, 'rgba(255,233,184,.8)');
}

// Scene catalogue: painter plus the centre and caption of each difference.
export const SCENES = [
  {
    id: 'harbor',
    name: 'Ember Harbor',
    draw: paintHarbor,
    diffs: [
      [478, 64, 'The sun changed colour'],
      [140, 132, 'A seagull vanished'],
      [139, 231, 'House windows lit up'],
      [477, 169, 'Lighthouse stripes changed'],
      [490, 65, 'The flag changed colour'],
      [176, 265, 'Sail stripe gone'],
      [504, 380, 'The buoy changed colour'],
    ],
  },
  {
    id: 'kitchen',
    name: 'Ember Kitchen',
    draw: paintKitchen,
    diffs: [
      [210, 100, 'Curtains changed colour'],
      [280, 160, 'The flower changed colour'],
      [489, 90, 'The clock tells another time'],
      [92, 190, 'A hanging pan is missing'],
      [492, 264, 'Fridge magnet changed'],
      [94, 246, 'An apple became an orange'],
      [277, 249, 'The mug changed colour'],
    ],
  },
  {
    id: 'garden',
    name: 'Ember Garden',
    draw: paintGarden,
    diffs: [
      [330, 104, 'A small cloud vanished'],
      [443, 268, 'One fence plank is red'],
      [118, 206, 'An apple is missing'],
      [474, 172, 'Birdhouse roof changed'],
      [268, 362, 'A stepping stone is gone'],
      [56, 390, 'Tulips changed colour'],
      [382, 403, 'Watering can changed colour'],
    ],
  },
  {
    id: 'night-market',
    name: 'Night Market',
    draw: paintNightMarket,
    diffs: [
      [478, 62, 'The moon turned mint-green'],
      [128, 96, 'A paper lantern vanished'],
      [108, 223, 'Stall awning stripes changed'],
      [462, 284, 'Oranges became green apples'],
      [96, 392, 'The fish crate is empty'],
      [280, 424, 'Puddle reflection changed colour'],
      [534, 341, 'Standing lantern glow changed'],
    ],
  },
];
