'use strict';

// A presentation model, in millimetres here and metres in glTF.
// The two separate poses illustrate a motion concept, not a mechanical solution.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { PI, sin, cos, atan2, abs, hypot, min, max } = Math;
const tau = 2*PI, deg = PI/180;
const rootAngle = 31.5, rootCenter = 23, hingeX = 17.65, lip = 5;
const fraction = 2 * rootAngle / 360;
const range = (n, f) => Array.from({length:n}, (_,i) => f(i));
const sub = (a,b) => a.map((v,i) => v-b[i]);
const cross = ([a,b,c],[x,y,z]) => [b*z-c*y, c*x-a*z, a*y-b*x];
const unit = v => v.map(t => t/hypot(...v));
const polar = (r,a,z) => [r*cos(a),r*sin(a),z];
const smooth = x => (x = max(0,min(1,x)), x*x*(3-2*x));
const identity = p => p;
const flip = ([x,y,z]) => [2*hingeX-x,y,2*lip-z];

// Closed cross sections swept along a ring or a path. Sharing vertices along a
// rounded profile gives continuous highlights. Steep corners use paired bevels.
function part(name, rgb, alpha=1) {
  const points = [], indices = [];
  function sweep(rows, loop=true) {
    const n = rows[0].length, first = points.length;
    for (const row of rows) points.push(...row);
    for (let i=0; i<rows.length-(loop ? 0 : 1); i++) {
      const a = first+i*n, b = first+(i+1)%rows.length*n;
      for (let j=0; j<n; j++) {
        const k = (j+1)%n;
        indices.push(a+j,b+j,b+k, a+j,b+k,a+k);
      }
    }
    if (!loop) {
      for (const end of [0,rows.length-1]) {
        const center = rows[end].reduce((a,p) => a.map((v,i)=>v+p[i]/n),[0,0,0]);
        const id = points.push(center)-1, a = first+end*n;
        for (let j=0; j<n; j++) {
          const pair = [a+j,a+(j+1)%n];
          indices.push(id,...(end ? pair.reverse() : pair));
        }
      }
    }
  }
  function lathe(profile, pose=identity, n=128) {
    sweep(range(n, i => {
      const a = tau*i/n;
      return profile.map(item => {
        const [r,z] = typeof item === 'function' ? item(a) : item;
        return pose(polar(r,a,z));
      });
    }));
  }
  // Each path has its own mesh vertices. Tube diameter is a visual cue only.
  function tube(path, radius) {
    sweep(path.map((p,i) => {
      const t = unit(sub(path[min(i+1,path.length-1)],path[max(i-1,0)]));
      const u = unit(cross(t,[0,0,1])), v = cross(u,t);
      return range(16, j => p.map((c,k) =>
        c + radius*(u[k]*cos(-tau*j/16)-v[k]*sin(-tau*j/16))));
    }),false);
  }
  return {name,rgb,alpha,points,indices,sweep,lathe,tube};
}

function makeParts(open) {
  const pose = open ? flip : identity;
  const cap = part('Eight-lobe cap',[.96,.92,.88]);
  const ring = part('Retained collar',[.80,.77,.77]);
  const straps = part('Two integral flexible straps',[.82,.16,.26]);
  const stop = part('Parking stop and catch study',[.98,.43,.065]);
  const neck = part('Bottle neck for context',[.38,.67,.75],.43);

  // Section through a hollow neck, with an undercut bead above the collar.
  neck.lathe([
    [16,-10],[16.2,-9.9],[16.2,-9.45],[12.3,-3.2],[12.2,-2.9],
    [12.2,-1.65],[15.3,-1.4],[15.4,-1.25],[15.4,-.65],[15.25,-.45],
    [12.2,-.4],[12.2,4.15],[13.27,4.22],[13.36,4.37],[13.3,4.5],
    [12.2,5.65],[12.2,16.9],[12.12,17.05],[11.95,17.12],[11,17.12],
    [10.85,17.02],[10.8,16.9],[10.8,-3.3],[10.9,-3.6],[14.95,-10]
  ]);
  // Interrupted thread-like forms illustrate location only.
  for (let i=0; i<3; i++) {
    const line = range(110, j => {
      const a = j/109*1.33*tau;
      return a+i*tau/3;
    });
    neck.tube(line.map((a,j) => polar(12.31,a,6.85+8.36*j/109)),.56);
    cap.tube(line.map((a,j) => pose(polar(13.53,a,7.9+8.36*j/109))),.44);
  }
  ring.lathe([
    [13,-.05],[14.85,-.05],[15.04,.12],[15.04,.48],[14.92,.65],
    [14.85,3.7],[14.68,3.95],[13,3.95],[12.78,3.8],[12.78,.15]
  ]);

  // Geometry follows the 15 mm radius, 1.56 mm lobes and 0.24 mm ribs
  // of the original tactile study. Inside dimensions are illustrative.
  function skirt(z, padWeight, ribWeight) {
    return a => {
      const pad = (1+cos(8*a))/2;
      const u = atan2(sin(8*a),cos(8*a))/8;
      const ribs = [-.095,0,.095].reduce((s,c)=>s+.24*smooth(1-abs((u-c)/.028)),0);
      return [15 + padWeight*1.56*pad + ribWeight*ribs, lip+z];
    };
  }
  cap.lathe([
    [13.74,lip],[14.82,lip],skirt(.18,0,0),skirt(.4,0,0),
    skirt(.9,.16,0),skirt(1.5,.67,0),skirt(2.2,1,.2),skirt(2.5,1,1),
    skirt(11.6,1,1),skirt(12.1,1,.45),skirt(12.5,1,0),skirt(12.75,.97,0),
    a=>[14.8+1.35*(1+cos(8*a))/2,18.32],a=>[14.35+.8*(1+cos(8*a))/2,18.77],
    [13.64,18.99],[13.3,19],[12.35,19],[12.18,18.86],[12.0,18.77],
    [.01,18.77],[.01,17.52],[13.06,17.52],[13.4,17.42],[13.53,17.25],
    [13.53,lip+.28],[13.61,lip+.1]
  ],pose,720);
  // Overlap the centre seam of the swept shell with a small solid disc.
  cap.tube([pose([-.02,0,18.13]),pose([.02,0,18.13])],.63);
  cap.tube(range(85,i=>pose(polar(7.35,-.23+PI*i/84,18.8))),.43);
  for (const [x,y] of [[-9.58,4.82],[-3.48,3.43]]) {
    cap.tube([pose([-7.15,1.65,18.8]),pose([x,y,18.8])],.43);
  }

  // Each root spans 31.5 degrees, with a separate central 14.5 degree gap.
  // The two paths are illustrative profiles rather than a strain simulation.
  for (const sign of [-1,1]) {
    function point(t,u,h) {
      const a = (sign*rootCenter + u*rootAngle/2)*deg;
      const r = 14.45, x = r*cos(a), y = r*sin(a);
      if (!open) return polar(r+.8*sin(PI*t)+h,a,3.48+2.06*t);
      const length = 2*(hingeX-x);
      const dx = length, dz = .98+3.5*PI*cos(PI*t), mag = hypot(dx,dz);
      return [x+length*t-h*dz/mag, y, 3.48+.98*t+3.5*sin(PI*t)+h*dx/mag];
    }
    // Rounded rectangular section with flat faces and softened side edges.
    const section = [
      [-1,-.3],[-.98,-.47],[-.94,-.53],[.94,-.53],[.98,-.47],[1,-.3],
      [1,.3],[.98,.47],[.94,.53],[-.94,.53],[-.98,.47],[-1,.3]
    ];
    straps.sweep(range(41,i=> (open ? section.slice().reverse() : section).map(([u,h])=>point(i/40,u,h))),false);
  }
  // Marker for the proposed parked stop, centred between the two straps.
  // Its dimensions and the catch interference must be resolved in tooling.
  stop.tube([[14.35,0,2.2],[17.13,0,2.2]],.92);
  stop.tube([[17.05,-1.42,2.2],[17.05,1.42,2.2]],.96);
  stop.tube([[14.4,0,7.74],[16.94,0,7.74]].map(pose),.71);
  stop.tube([[16.94,0,7.74],[17.52,0,6.76]].map(pose),.55);
  return [cap,ring,straps,stop,neck];
}

// Minimal GLB 2.0 with one indexed mesh per colour. Vertex normals are
// area-weighted. Convert Z-up millimetres to right-handed Y-up metres.
function glb(open) {
  const doc = {
    asset:{version:'2.0',generator:'Smoodh cap concept C'},
    scene:0, scenes:[{nodes:[],name:open ? 'Parked 180 degrees' : 'Closed'}],
    extras:{rootArcDegrees:rootAngle, combinedArcFraction:fraction, poseDegrees:open?180:0},
    nodes:[],meshes:[],materials:[],accessors:[],bufferViews:[],buffers:[]
  };
  const chunks = [];
  let offset = 0;
  function add(array, type, bounds=false) {
    const indices = type==='SCALAR';
    const data = Buffer.from(array.buffer);
    const view = {buffer:0,byteOffset:offset,byteLength:data.length,target:indices?34963:34962};
    const info = {bufferView:doc.bufferViews.push(view)-1,componentType:indices?5125:5126,
                  type,count:array.length/(indices?1:3)};
    if (bounds) {
      info.min = [Infinity,Infinity,Infinity];
      info.max = [-Infinity,-Infinity,-Infinity];
      for (const [i,v] of array.entries()) {
        info.min[i%3] = min(info.min[i%3],v);
        info.max[i%3] = max(info.max[i%3],v);
      }
    }
    offset += data.length;
    chunks.push(data);
    return doc.accessors.push(info)-1;
  }
  for (const {name,rgb,alpha,points,indices} of makeParts(open)) {
    const normals = points.map(()=>[0,0,0]);
    for (let i=0; i<indices.length; i+=3) {
      const a = indices[i], b = indices[i+1], c = indices[i+2];
      const n = cross(sub(points[b],points[a]),sub(points[c],points[a]));
      assert(hypot(...n)>1e-10,'Degenerate triangle in '+name);
      for (const k of [a,b,c]) for (let j=0; j<3; j++) normals[k][j] += n[j];
    }
    const xyz = (data,scale) => Float32Array.from(data.flatMap(([x,y,z])=>[x*scale,z*scale,-y*scale]));
    const attributes = {POSITION:add(xyz(points,.001),'VEC3',true), NORMAL:add(xyz(normals.map(unit),1),'VEC3')};
    const material = doc.materials.push({
      name,alphaMode:alpha===1?'OPAQUE':'BLEND',doubleSided:true,
      pbrMetallicRoughness:{baseColorFactor:[...rgb,alpha],metallicFactor:0,roughnessFactor:.46}
    })-1;
    const primitive = {attributes,indices:add(Uint32Array.from(indices),'SCALAR'),material};
    const mesh = doc.meshes.push({name,primitives:[primitive]})-1;
    doc.scenes[0].nodes.push(doc.nodes.push({name,mesh})-1);
  }
  doc.buffers.push({byteLength:offset});
  const json = Buffer.from(JSON.stringify(doc));
  const padded = Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
  const words = (...values) => Buffer.from(Uint32Array.from(values).buffer);
  return Buffer.concat([
    words(0x46546c67,2,28+padded.length+offset,padded.length,0x4e4f534a),padded,
    words(offset,0x004e4942),...chunks
  ]);
}

function check(bytes) {
  const n = at => bytes.readUInt32LE(at);
  assert(n(0)===0x46546c67 && n(4)===2 && n(8)===bytes.length && n(16)===0x4e4f534a);
  const start = 20+n(12), doc = JSON.parse(bytes.subarray(20,start));
  assert(n(start+4)===0x004e4942 && start+8+n(start)===bytes.length);
  assert(doc.meshes.length===5 && doc.extras.combinedArcFraction===.175);
  function array(i) {
    const a = doc.accessors[i], v = doc.bufferViews[a.bufferView];
    const Type = a.type==='SCALAR' ? Uint32Array : Float32Array;
    const entry = new Type(bytes.buffer,bytes.byteOffset+start+8+v.byteOffset,v.byteLength/4);
    assert(entry.length===a.count*(a.type==='SCALAR'?1:3));
    assert(entry.every(Number.isFinite));
    return entry;
  }
  for (const mesh of doc.meshes) {
    const p = mesh.primitives[0], pos = array(p.attributes.POSITION);
    const normals = array(p.attributes.NORMAL), indices = array(p.indices);
    assert(pos.length===normals.length && indices.length%3===0);
    assert(indices.every(i=>i<pos.length/3));
    for (let i=0; i<normals.length; i+=3) {
      assert(abs(hypot(normals[i],normals[i+1],normals[i+2])-1)<1e-5);
    }
  }
}
const checkOnly = process.argv[2]==='--check';
assert(process.argv.length===(checkOnly?3:2),'Usage: node generate-tether.cjs [--check]');
for (const open of [false,true]) {
  const name = open ? 'C-parked.glb':'C-closed.glb';
  const data = checkOnly ? fs.readFileSync(name) : glb(open);
  check(data);
  if (!checkOnly) fs.writeFileSync(name,data);
  console.log(checkOnly?'Checked':'Wrote',name,data.length,'bytes');
}
