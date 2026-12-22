import { BrowserWindow, ipcMain, Menu, screen } from 'electron';
import path from 'node:path';

type Track = { title: string; artist: string; playing: boolean; shuffle: boolean; repeat: number; loaded: boolean };
type Pose = 'walk'|'run'|'sit'|'look'|'sleep'|'vibe'|'held'|'fall'|'land';
const size = 128;
const clamp = (v:number, min:number, max:number) => Math.max(min, Math.min(v,max));

export function startPet(player: BrowserWindow) {
  let pet: ReturnType<typeof createPet> | undefined;
  function sync(event: Electron.IpcMainEvent, data: Track & { enabled: boolean }) {
    if (event.sender !== player.webContents || typeof data?.enabled !== 'boolean') return;
    if (!data.enabled) {
      pet?.destroy();
      pet = undefined;
      return;
    }
    if (typeof data.title !== 'string' || typeof data.artist !== 'string') return;
    if (!pet || pet.window.isDestroyed()) pet = createPet(player);
    pet.update(data);
  }
  ipcMain.on('pet:state', sync);
  player.once('closed', () => {
    ipcMain.off('pet:state', sync);
    pet?.destroy();
  });
}

function createPet(player: BrowserWindow) {
  const pet = new BrowserWindow({
    width:size, height:size, frame:false, transparent:true, resizable:false,
    show:false, skipTaskbar:true, focusable:false, alwaysOnTop:true, hasShadow:false,
    webPreferences: { preload:path.join(__dirname,'petPreload.js'), sandbox:true,
      contextIsolation:true, nodeIntegration:false, backgroundThrottling:false }
  });
  pet.setIgnoreMouseEvents(true);
  let ignored = true;
  let track:Track = {title:'', artist:'', playing:false, shuffle:false, repeat:0, loaded:false};
  let display = screen.getDisplayMatching(player.getBounds());
  let area = display.workArea;
  let x = area.x + area.width * .6, y = area.y + area.height - size;
  let speedY = 0, facing = 1, pose:Pose = 'walk', until = 0;
  let grip:Electron.Point|null = null, menuOpen = false, ready = false;
  let lastCursor = screen.getCursorScreenPoint(), nextLook = 0;
  let lastTime = performance.now(), lastFrame = '', lastPosition = '';
  function enter(action:Pose, duration:number) {
    pose = action;
    until = performance.now() + duration;
  }
  function choose() {
    const roll = Math.random();
    if (roll < .03 && !track.playing) enter('sleep',12000+Math.random()*12000);
    else if (roll < .12) enter('run',900+Math.random()*1600);
    else if (roll < .25) enter('look',2200);
    else if (roll < .42) enter('sit',3000+Math.random()*3500);
    else if (track.playing && roll < .68) enter('vibe',3800+Math.random()*2400);
    else enter('walk',3500+Math.random()*6000);
  }
  function updateDisplay() {
    display = screen.getAllDisplays().find(d=>d.id===display.id) || screen.getPrimaryDisplay();
    area = display.workArea;
    if (!grip && pose !== 'fall') y = area.y + area.height - size;
    lastPosition = '';
  }
  function tick() {
    if (!ready || menuOpen || pet.isDestroyed()) return;
    const now = performance.now(), dt = Math.min(.06,(now-lastTime)/1000);
    lastTime = now;
    const cursor = screen.getCursorScreenPoint();
    const motion = Math.hypot(cursor.x-lastCursor.x,cursor.y-lastCursor.y);
    lastCursor = cursor;
    if (grip) {
      display = screen.getDisplayNearestPoint(cursor);
      area = display.workArea;
      x = cursor.x-grip.x;
      y = cursor.y-grip.y;
    }
    const floor = area.y+area.height-size, right = area.x+area.width-size;
    if (pose === 'fall') {
      speedY += 2400*dt;
      y += speedY*dt;
      if (y>=floor) enter('land',330);
    } else if (!grip) {
      const dx = cursor.x-x-size/2;
      if (pose!=='land' && motion>1 && Math.hypot(dx,cursor.y-y-82)<190 && now>nextLook) {
        enter('look',1500);
        nextLook = now + 3800;
      }
      if (pose==='look' && Math.abs(dx)>12) facing = Math.sign(dx);
      if (now>=until) choose();
      if (pose==='walk'||pose==='run') {
        x += facing*(pose==='run'?235:65)*dt;
        if (x<=area.x || x>=right) facing = x<=area.x?1:-1;
      }
    }
    x = clamp(x,area.x,right);
    y = clamp(y,area.y,floor);
    const px = Math.round(x), py = Math.round(y);
    const position = px+','+py;
    if (position!==lastPosition) {
      pet.setPosition(px,py,false);
      lastPosition = position;
    }
    const frame = pose+facing+track.playing;
    if (frame!==lastFrame) {
      pet.webContents.send('pet:pose',pose,facing,track.playing);
      lastFrame = frame;
    }
    const outside = !grip && (cursor.x<px+5 || cursor.x>px+123 || cursor.y<py+26 || cursor.y>py+127);
    if (outside!==ignored) {
      ignored = outside;
      pet.setIgnoreMouseEvents(ignored);
    }
  }
  function update(data: Track) {
    if (!grip && pose!=='fall' && pose!=='land') {
      if (data.playing && (!track.playing || data.title!==track.title)) enter('vibe',4200);
      if (!data.playing && pose==='vibe') enter('sit',1800);
    }
    track = data;
  }
  function input(e:Electron.IpcMainEvent, action:string, offset:Electron.Point) {
    if (e.sender!==pet.webContents) return;
    if (action==='ready') {
      ready=true;
      lastFrame='';
      tick();
      pet.showInactive();
    } else if (action==='grab' && !menuOpen) {
      grip=offset;
      enter('held',Infinity);
    } else if (action==='drop' && grip) {
      tick();
      grip=null;
      speedY=0;
      enter('fall',Infinity);
    } else if (action==='menu' && !menuOpen && !grip) {
      menuOpen=true;
      const button = (label:string, command:string, enabled=track.loaded) => ({
        label, enabled, click:()=> {
          if (!player.isDestroyed()) player.webContents.send('lumi:taskbar-control',command);
        }
      });
      const clean = (s:string) => s.slice(0,75).replace(/[\r\n\t]/g,' ').replace(/&/g,'&&');
      Menu.buildFromTemplate([
        {label:clean(track.title)||'No song selected',enabled:false},
        {label:clean(track.artist)||'Unknown artist',enabled:false},
        {type:'separator'},
        button('Shuffle '+(track.shuffle?'ON':'OFF'),'shuffle',true),
        button('Previous song','previous'),
        button(track.playing?'Pause':'Play','playPause'),
        button('Next song','next'),
        button('Repeat '+(['OFF','ONE','ALL'][track.repeat]||'OFF'),'repeat',true),
      ]).popup({window:pet,callback:()=>{menuOpen=false;}});
    }
  }
  ipcMain.on('pet:input',input);
  screen.on('display-metrics-changed',updateDisplay);
  screen.on('display-removed',updateDisplay);
  const timer = setInterval(tick, 1000/50);
  pet.once('closed',()=>{
    clearInterval(timer);
    ipcMain.off('pet:input',input);
    screen.off('display-metrics-changed',updateDisplay);
    screen.off('display-removed',updateDisplay);
  });
  const folder = process.env.VITE_DEV_SERVER_URL ? 'public' : 'dist';
  void pet.loadFile(path.join(__dirname,'..',folder,'pet','index.html')).catch(error => {
    if (!pet.isDestroyed()) console.error('Could not load Lumi Pet', error);
  });
  return { window: pet, update, destroy: () => { if (!pet.isDestroyed()) pet.destroy(); } };
}
