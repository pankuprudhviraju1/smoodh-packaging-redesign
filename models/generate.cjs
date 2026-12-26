'use strict';

// Exterior study in illustrative millimetres. These solid shapes cannot seal a bottle.
const { writeFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const { crc32, deflateSync } = require('node:zlib');
const { sin, cos, PI, abs, min, max, round, hypot, atan2 } = Math;
const TAU = 2 * PI;
const clamp = x => min(1, max(0, x));
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = ([a, b, c], [x, y, z]) => [b*z-c*y, c*x-a*z, a*y-b*x];
const dot = ([a, b, c], [x, y, z]) => a*x + b*y + c*z;
function norm(v) {
  const length = hypot(...v) || 1;
  return v.map(t => t / length);
}

// Height field of the raised anticlockwise opening arrow.
function arrow(r, a) {
  const x = r*cos(a), y = r*sin(a);
  function segment(x1, y1, x2, y2) {
    const dx = x2-x1, dy = y2-y1;
    const t = clamp(((x-x1)*dx + (y-y1)*dy) / (dx*dx + dy*dy));
    return hypot(x-x1-t*dx, y-y1-t*dy);
  }
  const b = max(-0.23, min(a, PI-0.23));
  const dist = min(hypot(x-7.35*cos(b), y-7.35*sin(b)),
                   segment(-7.15, 1.65, -9.58, 4.82),
                   segment(-7.15, 1.65, -3.48, 3.43));
  return 0.46 * smooth((0.88-dist)/0.5);
}

// Reference radius 15 mm. The lobes add 1.56 mm and the ribs add 0.24 mm.
function profile(a, grip) {
  if (!grip) return [0, -0.112 + 0.112*cos(a*120)];
  const pad = (1+cos(8*a))/2;
  const u = atan2(sin(8*a), cos(8*a))/8;
  const ribs = [-0.095, 0, 0.095].reduce(
    (s, c) => s + 0.24*smooth(1-abs((u-c)/0.028)), 0);
  return [1.56*pad, ribs];
}

// Sweep rings from the base inward to the top centre. The fourth coordinate
// provides ambient shading for previews and never enters the STL triangles.
function geometry(grip, preview = false) {
  const count = preview ? 1440 : (grip ? 432 : 720);
  const rows = [];
  function ring(sample) {
    const row = [];
    for (let j=0; j<count; j++) {
      const a = j/count*TAU;
      const [r, z, shade=1] = sample(a);
      row.push([r*cos(a), r*sin(a), z, shade]);
    }
    rows.push(row);
  }
  function circles(list) {
    for (const point of list) ring(() => point);
  }
  // The tamper band is visual context only. Omit it for the tactile samples.
  if (preview) {
    circles([
      [12.9,-3.93,.56], [14.94,-3.93,.8], [15.11,-3.86,.92], [15.16,-3.74,.97],
      [15.16,-3.1,.99], [15.12,-2.98,.99], [15.02,-2.87,.98], [14.8,-2.56,.91],
      [14.78,-1.52,.84], [14.78,-.46,.69], [14.74,-.35,.65], [14.62,-.31,.6]
    ]);
    for (const z of [-.30,-.03]) {
      ring(a => [14.1+.55*smooth((cos(a*24)-.35)*10), z, .48+.20*max(0,cos(24*a))]);
    }
    circles([[14.6,-.025,.58]]);
  }
  circles([[14.76,0,.78], [14.88,.06,.9], [14.97,.16,.97], [15,.28,.98]]);
  const samples = [
    .36,.49,.65,.79,.94,1.14,1.34,1.54,1.74,1.87,1.99,2.12,2.22,2.28,2.38,
    2.53,3,6,10,11,11.6,11.72,11.84,11.97,12.08,12.2,12.28,12.4,12.55,12.7
  ];
  for (const z of samples) {
    const w = smooth((z-.38)/1.86);
    const t = grip ? smooth((z-1.9)/.55)*smooth((12.38-z)/.65)
                   : smooth((z-.56)/.35)*smooth((13.4-z)/1.05);
    ring(a => {
      const [pad, rib] = profile(a, grip);
      const shadow = grip ? .09*(1-pad/1.56)*w + .065*(1-rib/.24)*t*pad/1.56
                          : .1*(-rib/.224)*t;
      return [15+pad*w+rib*t, z, 1-shadow];
    });
  }
  // Soften the rim above the gripping surface.
  const steps = preview ? 24 : 9;
  for (let i=1; i<=steps; i++) {
    const t = i*PI/2/steps;
    const z = 12.7+1.3*sin(t);
    ring(a => {
      const [pad, rib] = profile(a, grip);
      const r = 13.7+1.3*cos(t)+pad*(.21+.79*cos(t)) + (grip ? 0 : rib*smooth((13.4-z)/1.05));
      return [r, z, 1-.1*(1-pad/1.56)*cos(t)];
    });
  }
  circles([[13.12,14]]);
  if (grip) {
    circles([
      [12.85,14,1], [12.68,13.99,.99], [12.55,13.92,.98], [12.40,13.76,.91],
      [12.25,13.71,.86], [12.04,13.70,.96], [11.66,13.70,1]
    ]);
    for (let r=11.6; r>=2.69; r-=(preview ? .064 : .132)) {
      ring(a => {
        const h = arrow(r, a);
        return [r, 13.7+h, 1-.18*(h>0 && h<.28)];
      });
    }
    circles([[2,13.7]]);
  }
  circles([[1,grip ? 13.7 : 14]]);
  return rows;
}

function binarySTL(grip) {
  const rows = geometry(grip);
  const count = rows[0].length;
  const faces = 2*count*rows.length;
  const bytes = Buffer.alloc(84+faces*50);
  bytes.write('TACTILE SHAPE ONLY | Illustrative mm | SMOODH study | ' +
              (grip ? 'B grip' : 'A reference'));
  bytes.writeUInt32LE(faces, 80);
  let offset = 84;
  function triangle(a, b, c) {
    const normal = cross(sub(b,a), sub(c,a));
    if (!(hypot(...normal)>0)) throw new Error('Degenerate facet');
    for (const v of [norm(normal),a,b,c]) {
      for (let k=0; k<3; k++) offset = bytes.writeFloatLE(v[k], offset);
    }
    offset += 2;
  }
  for (const [i, row] of rows.entries()) {
    const next = rows[i+1];
    for (let j=0; j<count; j++) {
      const k = (j+1)%count, p = row[j], q = row[k];
      if (i === 0) triangle(q,p,[0,0,0]);
      if (next) {
        triangle(p,q,next[k]);
        triangle(p,next[k],next[j]);
      } else {
        triangle(p,q,[0,0,p[2]]);
      }
    }
  }
  if (offset !== bytes.length) throw new Error('Facet count mismatch');
  return bytes;
}

const reference = [
  ['A-round.stl', '48d2a5f6ac0d028c8dfb75b7bdfc2a790353089b65a396f81e9b43dad7f46b06'],
  ['B-eight-grips.stl', '63242e603f113e2b324015a71545c5aaad00bff2bb671b5ba1ddd7e484e5e1dd']
];
const mode = process.argv[2];
if (process.argv.length > 3 || ![undefined,'--render','--check'].includes(mode)) {
  console.error('Usage: node generate.cjs [--render | --check]');
  process.exit(1);
}
for (const [i, [name, expected]] of reference.entries()) {
  const bytes = binarySTL(i === 1);
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (mode === '--check') {
    if (hash !== expected) throw new Error('Unexpected STL digest for ' + name);
  } else {
    writeFileSync(name, bytes);
  }
  console.log(hash, name);
}
if (mode === '--render') {
  if (!crc32) throw new Error('Use Node.js 22.2 or newer for PNG previews.');
  render(false,33,-10,'round.png');
  render(true,33,-10,'grip.png');
  render(true,89.98,0,'top.png');
}

// Orthographic software preview. The final PNG averages four samples per pixel.
function render(grip, elevation, azimuth, filename) {
  const rows = geometry(grip, true);
  const count = rows[0].length;
  const w = 3240, h = 3060, scale = w/38;
  const rgba = Buffer.alloc(w*h*4), depth = new Float32Array(w*h).fill(-Infinity);
  const angle = elevation/180*PI, dir = azimuth/180*PI;
  const se = sin(angle), ce = cos(angle), sa = sin(dir), ca = cos(dir);
  const rotate = ([x,y,z]) => [ca*x+sa*y, -sa*x+ca*y, z];
  function project(p) {
    let [x,y,z] = rotate(p);
    z -= 5.1;
    return [w/2+x*scale, h/2-(y*se+z*ce)*scale, -y*ce+z*se];
  }
  const view = [0,-ce,se];
  const key = norm([-.86,-.65,1.2]), rim = norm([.55,.78,.85]), fill = norm([.18,-1,.23]);
  const half = l => norm(l.map((t,i) => t+view[i]));
  const lights = [key, rim, fill, norm([1,-.1,.38])].map(half);

  function vertex(p, i, j) {
    const row = rows[i];
    const tangent = sub(row[(j+1)%count], row[(j+count-1)%count]);
    const above = rows[i+1] ? norm(sub(rows[i+1][j],p)) : [0,0,0];
    const below = i ? norm(sub(p,rows[i-1][j])) : [0,0,0];
    const normal = rotate(norm(cross(tangent, above.map((v,k) => v+below[k]))));
    const lit = light => max(0, dot(normal,light));
    const diffuse = .52*lit(key)+.21*lit(rim)+.16*lit(fill)+.06*normal[2]-.045*normal[0];
    const specular = .23*lit(lights[0])**60 + .24*lit(lights[1])**55 +
                     .105*lit(lights[2])**45 + .07*lit(lights[3])**32;
    const shine = (1-lit(view))**4;
    const tint = p[2] < 0 ? .06 : 0;
    const power = (.225+diffuse*1.04+specular+.105*shine-tint)*p[3]**1.4;
    const s = clamp(power)**.62*255, dark = clamp((255-s)/140);
    return [...project(p), min(255,s+4+8*dark), s+1-4*dark, min(255,s+1+4*dark)];
  }

  // Barycentric interpolation and a depth buffer handle the scalloped outline.
  function triangle(a,b,c) {
    const [x,y,z] = a, x0 = b[0]-x, y0 = b[1]-y, x1 = c[0]-x, y1 = c[1]-y;
    const area = x0*y1-x1*y0;
    if (area >= -1e-8) return;
    const left = max(0,Math.ceil(min(x,b[0],c[0])));
    const right = min(w-1,Math.floor(max(x,b[0],c[0])));
    const top = max(0,Math.ceil(min(y,b[1],c[1])));
    const bottom = min(h-1,Math.floor(max(y,b[1],c[1])));
    for (let v=top; v<=bottom; v++) {
      for (let u=left; u<=right; u++) {
        const dx = u-x, dy = v-y;
        const B = (dx*y1-dy*x1)/area, C = (dy*x0-dx*y0)/area, A = 1-B-C;
        if (min(A,B,C)<-1e-7) continue;
        const d = A*z+B*b[2]+C*c[2], index = u+w*v;
        if (d <= depth[index]) continue;
        depth[index] = d;
        for (let k=0; k<3; k++) {
          rgba[index*4+k] = min(255,max(0,round(A*a[k+3]+B*b[k+3]+C*c[k+3])));
        }
        rgba[index*4+3] = 255;
      }
    }
  }
  let previous;
  for (const [i, ring] of rows.entries()) {
    const row = ring.map((p,j) => vertex(p,i,j));
    for (let j=0; j<count; j++) {
      const k = (j+1)%count;
      if (previous) {
        triangle(previous[j],previous[k],row[k]);
        triangle(previous[j],row[k],row[j]);
      }
      if (i === rows.length-1) {
        triangle(row[j],row[k],[...project([0,0,ring[0][2]]),...row[j].slice(3)]);
      }
    }
    previous = row;
  }
  writeFileSync(filename, encodePNG(rgba,w,h));
  console.log('Rendered', filename);
}

// Write 8-bit RGBA PNG chunks with an unfiltered scanline for each output row.
function encodePNG(rgba,w,h) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w/2,0);
  header.writeUInt32BE(h/2,4);
  header[8] = 8;
  header[9] = 6;
  const data = Buffer.alloc((w*2+1)*h/2);
  const stride = w*4;
  let dest = 0;
  for (let y=0; y<h; y+=2) {
    dest++;
    for (let x=0; x<w; x+=2) {
      const p = y*stride+x*4;
      const sum = i => rgba[i]+rgba[i+4]+rgba[i+stride]+rgba[i+stride+4];
      const count = sum(p+3)/255;
      for (let k=0; k<3; k++) data[dest++] = count ? round(sum(p+k)/count) : 0;
      data[dest++] = round(count*255/4);
    }
  }
  function chunk(type, body) {
    const bytes = Buffer.alloc(12+body.length);
    bytes.writeUInt32BE(body.length,0);
    bytes.write(type,4);
    body.copy(bytes,8);
    bytes.writeUInt32BE(crc32(bytes.subarray(4,-4)),bytes.length-4);
    return bytes;
  }
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a','hex'), chunk('IHDR',header),
    chunk('IDAT',deflateSync(data)), chunk('IEND',Buffer.alloc(0))
  ]);
}
