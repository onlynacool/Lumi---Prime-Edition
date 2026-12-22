import { ipcRenderer } from 'electron';

// Paths use the pet's existing 128px coordinate system. Positive x faces forward.
const wind = new Path2D(
  'M 38 79 C 14 54 -5 80 -27 69 C -50 58 -38 38 -25 45 C -15 50 -24 62 -30 56 ' +
  'M 9 80 C -17 92 -31 67 -59 77 M 12 60 C -6 53 -7 37 -25 34'
);
const halo = new Path2D(
  'M -43 19 C -43 -2 -22 -5 -24 -19 C -26 -34 -43 -28 -39 -19 C -36 -13 -30 -17 -32 -21 ' +
  'M -37 26 C -17 31 24 39 31 6 C 40 -32 1 -49 -19 -25 C -35 -6 -12 17 2 0 ' +
  'M -14 -31 C 6 -48 33 -36 37 -15'
);
const paints = ['#2152a0', '#318dc7', '#63d4f9', '#b4f7f2', '#ffda78'];
const dashes = [[22, 4], [15, 3], [9, 2, 17, 4], [4, 6, 11, 14], [2, 14, 5, 32]];

function drawNightSky(ctx: CanvasRenderingContext2D, frame: number, time: number, top: number) {
  const moving = frame < 8;
  const running = frame >= 4 && moving;
  const flow = time / (running ? 9 : moving ? 16 : 35);
  const sway = Math.sin(time / 530);
  const path = moving ? wind : halo;
  ctx.save();
  if (moving) {
    ctx.translate(0, top - 55 + sway * 2);
    ctx.scale(1, running ? 1 : .9);
  } else {
    ctx.translate(frame === 8 ? 13 : 0, top + 24);
    ctx.rotate(sway * .12);
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Broad cobalt underpainting, then broken strands of light at different speeds.
  for (let i = 0; i < paints.length; i++) {
    ctx.save();
    if (moving) ctx.translate(0, (i - 2) * 1.7 + Math.sin(time / 320 + i) * .85);
    else ctx.scale(.89 + i * .06, .89 + i * .06);
    ctx.strokeStyle = paints[i];
    ctx.globalAlpha = .48 + i * .12;
    ctx.lineWidth = i === 0 ? 5 : i === 1 ? 3 : 1.3;
    ctx.setLineDash(dashes[i]);
    ctx.lineDashOffset = -flow * (.65 + i * .12);
    ctx.stroke(path);
    ctx.restore();
  }
  for (let i = 0; i < 3; i++) {
    const x = moving ? -27 + i * 17 : [-34, 6, 35][i];
    const y = moving ? [51, 60, 45][i] : [-21, -34, 11][i];
    const radius = 1.8 + Math.sin(time / 300 + i * 2) * .8;
    ctx.fillStyle = '#ffe389';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9da';
    ctx.fillRect(x - .45, y - radius * 2, .9, radius * 4);
    ctx.fillRect(x - radius * 2, y - .45, radius * 4, .9);
  }
  ctx.restore();
}

window.addEventListener('DOMContentLoaded', async () => {
  const canvas = document.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const sheet = new Image();
  sheet.src = './lumi.png';
  await sheet.decode();
  const atlas = document.createElement('canvas');
  atlas.width = sheet.width;
  atlas.height = sheet.height;
  const source = atlas.getContext('2d')!;
  source.drawImage(sheet,0,0);
  // Suppress faint alpha noise between poses and align each pose to its paws.
  const pixels = source.getImageData(0,0,atlas.width,atlas.height);
  const frames = Array.from({length:16},()=>({left:atlas.width,top:atlas.height,right:0,bottom:0}));
  for (let y=0;y<atlas.height;y++) for (let x=0;x<atlas.width;x++) {
    const a = 4*(y*atlas.width+x)+3;
    const opacity = pixels.data[a];
    pixels.data[a] = (opacity-65)*1.5;
    if (opacity<140) continue;
    const box = frames[Math.floor(y*4/atlas.height)*4+Math.floor(x*4/atlas.width)];
    box.left=Math.min(box.left,x);
    box.top=Math.min(box.top,y);
    box.right=Math.max(box.right,x);
    box.bottom=Math.max(box.bottom,y);
  }
  source.putImageData(pixels,0,0);
  let pose='sit', facing=1, playing=false, start=0;
  ipcRenderer.on('pet:pose',(_,action:string,dir:number,music:boolean)=>{
    if (pose!==action) start=performance.now();
    pose=action;
    facing=dir;
    playing=music;
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function draw() {
    const now = performance.now();
    const t = now-start;
    const beat = Math.sin(t*Math.PI/260);
    const indices:Record<string,number> = {
      walk:Math.floor(t/126)%4, run:4+Math.floor(t/78)%4,
      sit:8, look:t%1450<820?9:8, vibe:beat>0?10:11,
      sleep:12, held:13, fall:14, land:15,
    };
    const i = indices[pose];
    const box = frames[i];
    const w = box.right-box.left+3, h=box.bottom-box.top+3;
    const scale = Math.min(.43,120/w,118/h);
    const bob = pose==='sleep'?Math.sin(t/600)*1.6:playing && i>=8 && i<12?beat*2:0;
    const lift = pose==='run' && i%2===0?7:0;
    ctx.setTransform(2*facing,0,0,2,128,0);
    ctx.clearRect(-64,0,128,128);
    const top = 128-h*scale-lift-bob;
    if (playing && i<12) drawNightSky(ctx, i, reducedMotion.matches ? 0 : now, top);
    ctx.drawImage(atlas,box.left-1,box.top-1,w,h,-w*scale/2,top,w*scale,h*scale+bob);
  }
  let pointer:number|null=null;
  canvas.onpointerdown=e=>{
    if (e.button!==0 || pointer!==null) return;
    canvas.setPointerCapture(e.pointerId);
    pointer=e.pointerId;
    ipcRenderer.send('pet:input','grab',{x:e.clientX,y:e.clientY});
  };
  function drop(e:PointerEvent) {
    if (pointer!==e.pointerId) return;
    pointer=null;
    ipcRenderer.send('pet:input','drop');
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=drop;
  canvas.oncontextmenu=e=>{
    e.preventDefault();
    ipcRenderer.send('pet:input','menu');
  };
  draw();
  setInterval(draw,40);
  ipcRenderer.send('pet:input','ready');
});
