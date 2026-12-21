import {PortfolioFlight,FlightCamera} from './portfolio-flight.mjs?v=6fecc840f5';
import { createAircraftRenderer } from './aircraft.mjs?v=c5aefce802';
import { cockpitHardware, drawGlass, drawHud } from './hud.mjs?v=portfolio20261221';
import { flightAudio } from './audio.mjs?v=46b417194a';
import { createTerrain } from './terrain.mjs?v=260c5eae43';
import { cinematicDuration, drawMovieEffects, flareExposure, movieFrame } from './cinematic.mjs?v=e7e3b14e9d';

const sections = {
  home: {
    jet: 'F-22 RAPTOR', kicker: 'TEXAS A&M ENGINEERING', title: 'Supreet Sudharshana',
    copy: 'First-year engineering student working across aerospace, robotics, and software. I like taking a design into the shop and seeing what changes.',
    action: 'About me', details: [
      ['From robotics to aerospace', 'I got my start designing and machining competition robots in Melissa, Texas. At Texas A&M, I’m building on that experience with REDstone, a student rocket engine design team, where I’ve worked across CAD, avionics, and fluid systems.'],
      ['What I look for in a project', 'I’m drawn to work where the hardware, software, and people using the system all shape the design. That’s what got me interested in developing a precision-agriculture drone around what a grower could afford, repair, and actually use.'],
      ['Away from the shop', 'I am interested in avionics, autonomous systems, guidance/navigation/control, propulsion, CFD, and instrumentation. I am seeking engineering internships and undergraduate research opportunities.']
    ]
  },
  projects: {
    jet: 'MERIDIAN', kicker: 'SELECTED ENGINEERING PROJECTS', title: 'Projects',
    copy: 'Explore my engineering, software, aerospace and hackathon work from the cockpit.',
    action: 'Explore projects', details: [
  [
    "REDstone · Student propulsion",
    "Develop Python sensor visualization interfaces and virtual Teensy interfaces; contribute to pressure-transducer integration, P&IDs, CAD and ignition-stand work.",
    null
  ],
  [
    "AgriScout · Precision agriculture",
    "An in-development drone concept with off-the-shelf components and a serviceable airframe. FarmSense uses Python and OpenCV to explore crop imagery and NDVI analysis.",
    null
  ],
  [
    "BEST Robotics · Competition design",
    "Designed and manufactured custom competition robots using Autodesk Inventor and CNC equipment. Documented design iterations in an award-winning engineering notebook.",
    null
  ],
  [
    "Tilt-wing CAD study · Aerospace",
    "Digital airframe study for exploring geometry and design tradeoffs. Conceptual only; not flight validated.",
    "https://github.com/SupreetS2008/tiltwing-cad-study"
  ],
  [
    "SPADE · Texas A&M",
    "React, TypeScript, Vite and GitHub Actions power the club website, with interactive project models and animated officer cards.",
    "https://spade-tamu.github.io/"
  ],
  [
    "ZeroBit GPS · iOS development",
    "SwiftUI, MapKit, Metal and Python prototype exploring iOS UX design and a local development bridge. In development.",
    null
  ],
  [
    "Frat Flicks · Gesture rhythm game",
    "Team hackathon project using Godot 4, Python, MediaPipe, OpenCV, and UDP communications.",
    "https://github.com/NikhilMuvva/frat-flick"
  ],
  [
    "SnoozeLose · Alarm prototype",
    "Team hackathon prototype exploring interactive alarm dismissal and Pebble, an animated penguin companion, using SwiftUI and Xcode.",
    "https://github.com/Uma210/SnoozeLose"
  ],
  [
    "RedWing Robotics · Website",
    "HTML and CSS website for a robotics organization.",
    "https://github.com/SupreetS2008/Redwing-tech"
  ]
]
  },
  experience: {
    jet: 'KESTREL', kicker: 'LEADERSHIP AND HANDS-ON WORK', title: 'Experience',
    copy: 'From leading a 150+ member robotics organization to repairing school hardware and directing live broadcasts.',
    action: 'View experience', details: [
      ['Robotics President · Melissa High School', 'Led a 150+ member organization, helped raise more than $4,000 in sponsorships, and competed at the state level. My engineering résumé records first place in the robot category and second overall at the state championship.'],
      ['Technology and Operations · Melissa ISD', 'Completed more than 130 Chromebook hardware repairs, supported faculty during state testing, and tracked equipment. In an operations internship, I supported rooftop HVAC upgrades and gained hands-on experience with welding and locksmithing.'],
      ['Technical Direction · HUDL and GameOn', 'Handled technical direction for more than 30 varsity broadcasts and worked on short films that placed at UIL and SkillsUSA state competitions.'],
      ['Recognition', 'ASME INSPIRE Charles W.E. Clarke Scholarship and Zadow Family Scholarship.']
    ]
  },
  contact: {
    jet: 'HALCYON', kicker: 'GET IN TOUCH', title: 'Contact',
    copy: 'I’m interested in engineering internships and opportunities to build and test hardware alongside a team.',
    action: 'Get in touch', details: [
      ['LinkedIn', 'Supreet Sudharshana', 'https://www.linkedin.com/in/supreet-sudharshana/'],
      ['GitHub', 'Explore my repositories and engineering work.', 'https://github.com/SupreetS2008'],
      ['Résumé', 'View my current web résumé.', './resume.html'],
      ['Email', 'Contact me about engineering opportunities.', 'mailto:supreet20@tamu.edu'],
      ['Site credits', 'Aircraft models and Grand Teton photography', './credits.html']
    ]
  }
};

const byId = id => document.getElementById(id);
const canvas = byId('sky');
const sound = flightAudio(byId('sound'));
const ctx = canvas.getContext('2d');
const hudCanvas=byId('hud-canvas');
const hud=hudCanvas.getContext('2d');
const aircraft = createAircraftRenderer(byId('aircraft'));
const terrain = createTerrain(byId('terrain'));
const letterbox = byId('letterbox');
const tetons = new Image();
tetons.src = './assets/teton-golden-hour.jpg';
const raptorDeck = new Image();
raptorDeck.src='./assets/raptor-flight-deck.webp';
const pilot = new Image();
pilot.src = './assets/rialto-pilot.webp';
const flightLoadingStarted = performance.now();
let flightAssetsReady = false;
Promise.allSettled([aircraft?.ready,terrain?.settled]).then(() => { flightAssetsReady = true; });
const projectButtons = [...document.querySelectorAll('[data-project]')];
let selectedProject = 0;
const projectIds = ["redstone","agriscout","best","tiltwing","spade","zerobit","frat-flicks","snoozelose","redwing"];
const projectSummaries = [
  "Rocket engine CAD, avionics, instrumentation and fluid systems at Texas A&M.",
  "Field-serviceable drone concept targeting a $750 build.",
  "Competition robots designed in Inventor and fabricated in the shop.",
  "Conceptual RC tilt-wing airframe geometry and packaging.",
  "Responsive engineering club website with interactive models.",
  "Experimental location-testing app for developer-owned devices.",
  "Webcam-tracked two-finger gestures control a rhythm game.",
  "Gamified iOS alarm with an animated penguin companion.",
  "Website presenting a student robotics organization."
];
const nav = [...document.querySelectorAll('[data-section]')];
const keys = Object.keys(sections);
const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');
const duration = cinematicDuration;
let width = 0;
let height = 0;
let ratio = 1;
let mobile = false;
let paused = prefersReduced.matches;
let active = keys.includes(location.hash.slice(1)) ? location.hash.slice(1) : null;
let exterior=false;
const held=new Set();
const flight=new PortfolioFlight();
flight.restart();
const rig=new FlightCamera();
const ground=(x,z)=>terrain?.getGroundHeight(x,z)??0;
const pressed=new Set();
const has=(...codes)=>codes.some(code=>held.has(code));
const aircraftIds={home:4,projects:1,experience:2,contact:3};
let throttle=64;
const throttleControl=byId('throttle');
const decks=[
  {frame:'#192938',trim:'#738995',display:'#d0f9ff',strut:11},
  {frame:'#112f29',trim:'#5b9c83',display:'#c6ffd7',strut:22},
  {frame:'#372b24',trim:'#a98364',display:'#ffd6a4',strut:32},
  {frame:'#27263d',trim:'#827fa7',display:'#e9e0ff',strut:16}
];
let elapsed = 0, raceTime = 0, boost = 0, distance = 0;
let bank = 0, pitchInput = 0;
let targetBank = 0, targetPitch = 0, touchId = null;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
let lastTime = performance.now();

function showSection(key, {focus = false, updateHash = true} = {}) {
  active = key;
  resetSteering();
  byId('intro').hidden = true;
  letterbox.hidden=true;
  byId('portfolio').hidden = false;
  byId('replay').hidden = false;
  byId('cockpit').hidden = key !== 'projects';
  applyView();
  document.body.dataset.aircraft=key;
  if (key === 'projects') showProject(selectedProject);
  const section = sections[key];
  byId('section-kicker').textContent = section.kicker;
  byId('section-title').textContent = section.title;
  byId('section-copy').textContent = section.copy;
  byId('detail').textContent = section.action;
  byId('flight-name').textContent = section.jet;
  byId('cockpit-jet').textContent = section.jet;
  nav.forEach(button => {
    if (button.dataset.section === key) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  if (updateHash && location.hash !== '#' + key) history.replaceState(null, '', '#' + key);
  if (focus) byId(key === 'projects' ? 'project-title' : 'section-title').focus({preventScroll: true});
}

function applyView() {
  document.body.classList.toggle('is-cockpit',Boolean(active)&&!exterior);
  byId('view').textContent=exterior?'Cockpit view':'Exterior view';
}

function startRace() {
  active = null;
  resetFlight();
  exterior=false;
  raceTime = 0;
  boost = 0;
  history.replaceState(null, '', location.pathname + location.search);
  document.body.classList.remove('is-cockpit');
  byId('intro').hidden = false;
  letterbox.hidden=false;
  byId('portfolio').hidden = true;
  byId('replay').hidden = true;
  byId('enter').focus();
}

function updateMotion() {
  byId('motion').textContent = paused ? 'Resume motion' : 'Pause motion';
  byId('boost').disabled = paused;
  byId('cockpit-boost').disabled = paused;
  byId('flight-status').textContent = paused ? 'MOTION PAUSED' : 'IN FLIGHT';
  if (paused) {
    held.clear();pressed.clear();
    resetSteering();
  }
}

byId('motion').onclick = () => { paused = !paused; updateMotion(); };
prefersReduced.addEventListener('change', event => { paused = event.matches; updateMotion(); });
byId('enter').onclick = () => showSection('home', {focus: true});
byId('replay').onclick = startRace;
const holdButtons=[...document.querySelectorAll('[data-hold]')];
for(const button of holdButtons){
  const action=button.dataset.hold;
  button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);pressed.add(action);};
  button.onlostpointercapture=()=>pressed.delete(action);
  button.onkeydown=e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();pressed.add(action);}};
  button.onkeyup=button.onblur=()=>pressed.delete(action);
}
function toggleView(){ exterior=!exterior; applyView(); }
function setThrottle(value) {
  throttle=clamp(value,0,100);
  throttleControl.value=String(Math.round(throttle));
  byId('throttle-value').textContent=Math.round(throttle)+'%';
}
function resetFlight() {
  flight.restart();
  rig.lastMode=null;
  setThrottle(64);
  pressed.clear();
  bank=pitchInput=boost=0;
  resetSteering();
  held.clear();
}
byId('view').onclick=toggleView;
throttleControl.oninput=()=>setThrottle(Number(throttleControl.value));
byId('reset-flight').onclick=resetFlight;
document.addEventListener('keyup',event=>held.delete(event.code));
window.addEventListener('blur',()=>{held.clear();pressed.clear();});
nav.forEach(button => button.onclick = () => showSection(button.dataset.section));
window.addEventListener('hashchange', () => {
  const key = location.hash.slice(1);
  if (keys.includes(key)) showSection(key, {updateHash: false});
});
document.addEventListener('keydown', event => {
  if (byId('dossier').open || event.altKey || event.ctrlKey || event.metaKey) return;
  if(!active||event.target.closest('input,textarea,select,[contenteditable]'))return;
  if(event.code==='KeyC'&&!event.repeat)toggleView();
  if(event.code==='KeyR'&&!event.repeat)resetFlight();
  if(event.code==='KeyP'&&!event.repeat){paused=!paused;updateMotion();}
  if(/^Digit[1-4]$/.test(event.code))showSection(keys[Number(event.code.at(-1))-1],{focus:true});
  if(['Enter','Space'].includes(event.code)&&event.target.closest('button,a'))return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight','Space','Minus','Equal','NumpadAdd','NumpadSubtract'].includes(event.code)){
    event.preventDefault();held.add(event.code);
  }
});
function showProject(index) {
  selectedProject = index;
  const [title] = sections.projects.details[index];
  byId('project-title').textContent = title;
  byId('project-copy').textContent = projectSummaries[index];
  byId('full-project').href = './projects/' + projectIds[index] + '.html';
  projectButtons.forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
}
projectButtons.forEach((button,index) => button.onclick = () => showProject(index));
byId('project-title').tabIndex = -1;

function openDossier(title,details) {
  byId('dossier-title').textContent = title;
  byId('dossier-copy').replaceChildren(...details.map(([title, body, href]) => {
    const entry = document.createElement('article');
    entry.className = 'entry';
    const heading = document.createElement('h3');
    heading.textContent = title;
    const copy = document.createElement('p');
    if (href) {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = /github\.com/.test(href) ? 'View repository ↗' : 'Open link ↗';
      copy.append(document.createTextNode(body + ' '), link);
    } else copy.textContent = body;
    entry.append(heading, copy);
    return entry;
  }));
  held.clear();pressed.clear();resetSteering();
  byId('dossier').showModal();
}
byId('detail').onclick = () => {
  const section = sections[active];
  openDossier(active === 'home' ? 'About Supreet' : section.title,section.details);
};
byId('project-detail').onclick = () => {
  const project = sections.projects.details[selectedProject];
  openDossier('Project briefing',[project]);
};

function resetSteering() {
  targetBank = 0;
  targetPitch = 0;
}

function aimCamera(event) {
  if (paused || byId('dossier').open || !event.isPrimary) return;
  if (event.pointerType === 'touch' && event.pointerId !== touchId) return;
  if(event.target.closest?.('button,a,input,dialog,.brief,.instrument,.flight-tools,.stations,.top')){resetSteering();return;}
  targetBank = clamp(event.clientX / width * 2 - 1, -1, 1);
  targetPitch = clamp(event.clientY / height * 2 - 1, -1, 1);
}

window.addEventListener('pointermove', aimCamera, {passive: true});
canvas.addEventListener('pointerdown', event => {
  if (paused || event.pointerType !== 'touch' || !event.isPrimary) return;
  touchId = event.pointerId;
  canvas.setPointerCapture(touchId);
  aimCamera(event);
});
canvas.addEventListener('lostpointercapture', () => {
  touchId = null;
  resetSteering();
});
document.documentElement.addEventListener('pointerleave', resetSteering);
window.addEventListener('blur', resetSteering);
byId('dossier').addEventListener('close', resetSteering);
byId('steering-hint').textContent = matchMedia('(pointer: coarse)').matches ? 'Drag the windshield to fly' : 'WASD / arrows to fly · Q/E yaw · Shift boost · Space brake';

function resize() {
  width = innerWidth;
  height = innerHeight;
  ratio = Math.min(devicePixelRatio || 1, 1.8);
  mobile = width <= 720;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  hudCanvas.width=canvas.width;
  hudCanvas.height=canvas.height;
  hud.setTransform(ratio,0,0,ratio,0,0);
  aircraft?.resize(width,height,ratio);
  terrain?.resize(width,height);
}

const fract = x => x - Math.floor(x);
function landscape(cameraBank,cameraPitch) {
  const sky = ctx.createLinearGradient(0,0,0,height);
  sky.addColorStop(0,'#153c60');
  sky.addColorStop(1,'#a8c8d4');
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,width,height);
  if (!tetons.naturalWidth) return;

  const cosine = Math.abs(Math.cos(cameraBank));
  const sine = Math.abs(Math.sin(cameraBank));
  const horizontal = width*cosine + height*sine + width*.07;
  const vertical = height*cosine + width*sine + height*Math.abs(cameraPitch)*2;
  const scale = Math.max(horizontal/tetons.naturalWidth,vertical/tetons.naturalHeight)*1.06;
  const w = tetons.naturalWidth*scale;
  const h = tetons.naturalHeight*scale;
  const drift = Math.sin(distance*.006)*width*.035;
  ctx.save();
  ctx.translate(width*.5,height*.5);
  ctx.rotate(cameraBank);
  ctx.drawImage(tetons,-w/2+drift,-h/2+height*cameraPitch,w,h);
  ctx.restore();
}

const visor = new Path2D('M0 0H1000V700H0Z M50 138Q95 38 500 40Q905 38 950 138L863 489Q816 542 500 552Q184 542 137 489Z');
const dash = new Path2D('M0 700V598L119 522L190 480Q218 468 277 473L334 477L376 425Q500 394 624 425L666 477L723 473Q782 468 810 480L881 522L1000 598V700Z');
const coaming = new Path2D('M114 530L193 487Q217 473 277 477L334 484L384 430Q500 402 616 430L666 484L723 477Q783 473 807 487L886 530');
function drawCockpit(deck=decks[0]) {
  if (deck===decks[0] && raptorDeck.naturalWidth) {
    // Fit the panel to the bottom of the active cinema gate in mounted shots.
    const gate=active?height:Math.min(height,width/2.39);
    const frameWidth=Math.max(width,gate*1.35);
    const frameHeight=active?height:gate;
    ctx.drawImage(raptorDeck,(width-frameWidth)/2,(height-frameHeight)/2,frameWidth,frameHeight);
    return;
  }
  ctx.save();
  ctx.scale(width/1000,height/700);
  const tint=ctx.createLinearGradient(0,0,0,700);
  tint.addColorStop(0,'#030604f5');
  tint.addColorStop(.45,'#030605ed');
  tint.addColorStop(1,'#02090fee');
  ctx.fillStyle=tint;
  ctx.fill(visor,'evenodd');
  ctx.lineWidth=13;
  ctx.strokeStyle='#151c18';
  ctx.stroke(visor);
  ctx.lineWidth=4;
  ctx.strokeStyle='#68736aaf';
  ctx.stroke(visor);
  for (const side of [0,1]) {
    ctx.save();
    if (side) { ctx.translate(1000,0); ctx.scale(-1,1); }
    ctx.beginPath();
    ctx.moveTo(118,94);
    ctx.lineTo(277,546);
    ctx.strokeStyle='#0e1a24';
    ctx.lineWidth=deck.strut;
    ctx.stroke();
    ctx.strokeStyle=deck.trim;
    ctx.lineWidth=3;
    ctx.stroke();
    ctx.restore();
  }
  const shell=ctx.createLinearGradient(0,418,0,700);
  shell.addColorStop(0,'#29322e');
  shell.addColorStop(.27,deck.frame);
  shell.addColorStop(.8,'#050906');
  ctx.fillStyle=shell;
  ctx.fill(dash);
  ctx.lineWidth=5;
  ctx.strokeStyle=deck.trim;
  ctx.stroke(coaming);
  cockpitHardware(ctx,deck.display,elapsed,bank,width,height);
  ctx.restore();
}

function targetBrackets(x,y,size,opacity) {
  ctx.save();
  ctx.globalAlpha=opacity;
  ctx.strokeStyle='#ffb69a';
  ctx.lineWidth=1.2;
  for (const dx of [-1,1]) {
    for (const dy of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(x + dx*size*.55,y + dy*size);
      ctx.lineTo(x + dx*size,y + dy*size);
      ctx.lineTo(x + dx*size,y + dy*size*.55);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function renderLandscape(cameraBank,cameraPitch,shot) {
  ctx.clearRect(0,0,width,height);
  if (!terrain?.render({time:elapsed,bank:cameraBank,pitch:cameraPitch,speed:distance,shot,flare:flareExposure(shot),flight:active?rig.camera:null})) {
    landscape(cameraBank,cameraPitch);
  }
}

function playCutscene() {
  const cut=movieFrame(raceTime);
  const local=cut.local;
  const progress=cut.progress;
  const turn=Math.sin(progress*Math.PI);
  const ease=progress*progress*(3-2*progress);
  const scopeHeight=Math.min(height,width/2.39);
  const scopeY=y=>height*.5+(y-.5)*scopeHeight;
  const bankAngle=(cut.motion==='dive'?-.58:cut.motion==='carve'?-.43:cut.motion==='cross'?.24:cut.motion==='reversal'?-.2:.1)*turn-.06;
  const cameraPitch=(cut.motion==='dive'?.075*turn:Math.cos(local*1.35)*.015);
  const fade=Math.min(1, local/.17);
  const intro=byId('intro');
  intro.dataset.shot=String(cut.index);
  document.body.style.setProperty('--cut-shadow',String((1-fade)*.55));
  renderLandscape(bankAngle,cameraPitch,cut);
  const size=Math.min(width*(mobile?.159:.119),scopeHeight*.24);
  const draw=(model,pose,shift,drift) => {
    const [x,y,zoom,yaw,pitch,roll]=pose;
    const crossing=cut.motion==='cross'||cut.motion==='overhead';
    const driftX=crossing?(ease-.5)*(shift?-.66:.65):0;
    const rise=cut.motion==='egress'&&!shift?ease*.59:0;
    const px=width*(x+Math.sin(local*.82+shift)*drift+driftX);
    const py=scopeY(y+Math.cos(local*1.06+shift)*.033-rise);
    const rotation=cut.motion==='roll'?ease*Math.PI*2:
      cut.motion==='dive'?turn*2.75:cut.motion==='carve'?turn*1.22:
      cut.motion==='egress'?ease*Math.PI*2:0;
    const pitchSweep=cut.motion==='reversal'&&!shift?turn*1.09:
      cut.motion==='egress'?-ease*.58:0;
    aircraft?.draw(model,px,py,size*zoom*(1+(crossing?turn*.19:0)),
      yaw+Math.sin(local*.88+shift)*.16,pitch-pitchSweep,roll+rotation);
    return [px,py];
  };
  if (cut.jet) draw(4,cut.jet,0,cut.motion==='cross'?.25:.06);
  const rival=cut.rival?draw(1,cut.rival,1.6,cut.motion==='cross'?.19:.06):null;
  if (cut.index===2) draw(2,[.74,.54,.29,4.13,-.22,.15],2.5,.025);
  if (cut.index===1 && pilot.naturalWidth) {
    const h=scopeHeight*(1.14+.035*ease);
    const w=h*pilot.naturalWidth/pilot.naturalHeight;
    ctx.save();
    ctx.translate(width*.53+Math.sin(local*2.1)*h*.007,(height+scopeHeight)*.5);
    ctx.rotate(Math.sin(local*4.1)*.009);
    ctx.drawImage(pilot,-w/2,-h+h*.09,w,h);
    ctx.restore();
  } else if (cut.cockpit) drawCockpit(decks[0]);
  ctx.save();
  ctx.translate(0,(height-scopeHeight)/2);
  drawMovieEffects(ctx,cut,width,scopeHeight);
  ctx.restore();
  if (rival && cut.effect==='signal') targetBrackets(...rival,size*.31,.67);
  byId('race-label').textContent=cut.label;
}

function chaseScene(dt) {
  if (!active) {
    playCutscene();
    return;
  }
  rig.update(flight,exterior,dt,width/height,ground);
  const cameraBank=-flight.roll;
  renderLandscape(cameraBank,pitchInput*.064);
  if (!exterior) {
    drawCockpit(decks[keys.indexOf(active)]);
    return;
  }
  aircraft?.drawWorld(aircraftIds[active],flight,rig.camera);
}

document.addEventListener('visibilitychange',()=>{ lastTime=performance.now(); });

function frame(now) {
  const wallTime = Math.max(0,(now-lastTime)/1000);
  const dt = Math.min(.12,wallTime);
  lastTime = now;
  if (!paused && !document.hidden) {
    elapsed += dt;
    if (active && !byId('dossier').open) {
      const digitalRoll=Number(has('KeyD','ArrowRight'))-Number(has('KeyA','ArrowLeft'));
      const digitalPitch=Number(has('KeyS','ArrowDown'))-Number(has('KeyW','ArrowUp'));
      const throttleStep=Number(has('Equal','NumpadAdd'))-Number(has('Minus','NumpadSubtract'));
      if(throttleStep)setThrottle(throttle+throttleStep*dt*36);
      flight.fly(dt,{
        pitch:digitalPitch||targetPitch,roll:digitalRoll||targetBank,
        yaw:Number(has('KeyE')||pressed.has('right'))-Number(has('KeyQ')||pressed.has('left')),
        throttle:throttle/100,boost:has('ShiftLeft','ShiftRight')||pressed.has('boost'),
        airbrake:Number(has('Space')||pressed.has('brake'))
      },ground);
      boost=flight.afterburner;bank=flight.roll;pitchInput=flight.pitch;
      distance+=flight.speed*dt*.1;
    }
    if (!active && (flightAssetsReady || now-flightLoadingStarted > 5000)) {
      raceTime += wallTime;
      if (raceTime >= duration) showSection('home');
    }
  }
  sound({paused,boost:active?boost:.37+Math.sin(raceTime*2)**2*.46,bank:Math.sin(bank),sonic:active&&!paused&&!byId('dossier').open&&flight.sonicCrossing,intro:!active,movie:active?null:movieFrame(raceTime)});
  if (ctx) chaseScene(paused||byId('dossier').open?0:dt);
  hud.clearRect(0,0,width,height);
  if (active || movieFrame(raceTime).index===5) {
    const speed=Math.round(flight.knots);
    const altitude=Math.round(flight.feet);
    if (!exterior) drawGlass(hud,width,height,elapsed,bank);
    drawHud(hud,width,height,{bank,pitch:pitchInput,heading:flight.heading,
      speed,altitude,time:elapsed,jet:active?sections[active].jet:'F-22 RAPTOR',
      mach:active?flight.mach:null,gLoad:flight.gLoad,brake:has('Space')||pressed.has('brake'),mode:exterior?'CHASE CAM':active?'FLIGHT':'SEQUENCE',boost,throttle,position:flight});
  }
  const film=active?null:movieFrame(raceTime);
  aircraft?.render(elapsed,active?boost:(film.boost??(.28+Math.sin(raceTime*2)**2*.63)),flareExposure(film));
  if (active) {
    for(const button of holdButtons){
      const a=button.dataset.hold;
      button.setAttribute('aria-pressed',String(pressed.has(a)||(a==='boost'&&has('ShiftLeft','ShiftRight'))||(a==='brake'&&has('Space'))));
    }
    const speed=Math.round(flight.knots);
    byId('speed').textContent=String(speed);
    byId('cockpit-speed').textContent=speed+' KTS';
    byId('cockpit-altitude').textContent=Math.round(flight.feet).toLocaleString('en-US')+' FT';
    byId('heading').textContent = Math.round(flight.heading) + '°';
    byId('flight-status').textContent = paused ? 'MOTION PAUSED' : boost>.12 ? 'BOOST ACTIVE' : 'IN FLIGHT';
  } else {
    byId('progress').style.width = (raceTime/duration*100) + '%';
  }
  requestAnimationFrame(frame);
}

if (!active && prefersReduced.matches) active='home';
if (active) showSection(active, {updateHash:false});
updateMotion();
if (ctx) {
  resize();
  addEventListener('resize',resize);
}
requestAnimationFrame(frame);
