export const trailerRate=24;
const cuts = [
  {frame:0, label:'Jackson Hole · Ingress', jet:[.54,.50,.51,2.25,-.19,.09]},
  {frame:96, label:'Cockpit · Signal spike', cockpit:true, effect:'signal', cue:'alert'},
  {frame:168, label:'Teewinot · Crossing pass', motion:'cross', cue:'flyby', jet:[.38,.54,.62,1.42,-.19,-.15], rival:[.72,.43,.40,4.28,-.22,.2]},
  {frame:240, label:'Cascade Canyon · Descent', motion:'dive', cue:'flyby', jet:[.55,.48,.94,2.83,-.13,.08], boost:1},
  {frame:336, label:'Cascade Canyon · Wall carve', motion:'carve', effect:'vapor', jet:[.54,.49,.82,.21,-.21,-.11], rival:[.72,.44,.21,.33,-.25,.51]},
  {frame:432, label:'Cockpit · Middle Teton', cockpit:true, effect:'signal', cue:'alert'},
  {frame:504, label:'Lake Solitude · Flare bloom', motion:'roll', effect:'flares', cue:'spark', jet:[.53,.44,.65,2.95,-.33,.1]},
  {frame:600, label:'Tail camera · Afterburners', motion:'nozzle', cue:'rumble', jet:[.51,.28,1.46,3.12,-.22,0], boost:1},
  {frame:648, label:'Jenny Lake · Reversal', motion:'reversal', effect:'vapor', jet:[.51,.49,.76,1.65,-.16,.03], rival:[.77,.43,.31,1.65,-.12,.05]},
  {frame:768, label:'Overhead · Overshoot', motion:'overhead', cue:'flyby', jet:[.48,.48,.67,.4,-1.34,.04], rival:[.71,.53,.42,4.75,-1.35,.1]},
  {frame:840, label:'Port wing · Ignition', motion:'wing', effect:'ignition', cue:'spark', jet:[.32,.48,1.15,1.25,-.13,-.04]},
  {frame:912, label:'Snake River · Vertical egress', motion:'egress', effect:'flash', cue:'rumble', jet:[.59,.58,.84,2.38,-.36,.12], boost:1}
];
export const cinematicDuration=1056/trailerRate;

export function movieFrame(time) {
  const frame=Math.max(0,Math.min(1055,Math.floor(time*trailerRate+1e-7)));
  const index=cuts.findLastIndex(cut=>frame>=cut.frame);
  const cut=cuts[index];
  const end=cuts[index+1]?.frame??1056;
  return {...cut,index,local:(frame-cut.frame)/trailerRate,progress:(frame-cut.frame)/(end-cut.frame)};
}

// A single exposure envelope lights the airframe and nearby rock on the same beat.
export function flareExposure(cut) {
  if(cut?.effect!=='flares') return 0;
  const t=cut.local;
  return Math.max(0,Math.min(1,(t-.27)*4))*Math.exp(-Math.max(0,t-1.65)*1.8)
    *(.84+.16*Math.cos(t*19));
}

function glow(ctx,x,y,radius,color) {
  const falloff=ctx.createRadialGradient(x,y,0,x,y,radius);
  falloff.addColorStop(0,'#fff6c6');
  falloff.addColorStop(.20,color);
  falloff.addColorStop(1,'#ff9f4800');
  ctx.fillStyle=falloff;
  ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
}

export function drawMovieEffects(ctx,cut,width,height) {
  const unit=Math.min(width,height);
  ctx.save();
  ctx.globalCompositeOperation='screen';
  if(cut.effect==='flares'){
    for(let i=0;i<24;i++){
      const age=cut.local*.63-.18-i*.045;
      if(age<=0||age>1.7) continue;
      const direction=i%2?1:-1;
      const x=width*.51+direction*unit*age*(.095+(i%7)*.018);
      const y=height*.53+unit*(.09*age+.067*age*age)+(i%3)*5;
      ctx.globalAlpha=Math.min(1,(1.7-age)*.94);
      ctx.strokeStyle='#dbbba877';
      ctx.lineWidth=1.2;
      ctx.beginPath();
      ctx.moveTo(x-direction*unit*.063,y-unit*.035);
      ctx.quadraticCurveTo(x-direction*unit*.024,y-unit*.041,x,y);
      ctx.stroke();
      glow(ctx,x,y,unit*(.012+.017*(1.7-age)),'#ff783dae');
    }
  }
  if(cut.effect==='vapor'){
    const opacity=Math.sin(Math.PI*cut.progress)*.42;
    ctx.globalAlpha=opacity;
    for(const side of [-1,1]){
      const x=width*.52+side*unit*.10,y=height*.5;
      const cloud=ctx.createLinearGradient(x,y,x+side*unit*.16,y+unit*.12);
      cloud.addColorStop(0,'#e8f1f9a4');
      cloud.addColorStop(1,'#e8f1f900');
      ctx.fillStyle=cloud;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+side*unit*.11,y+unit*.015,x+side*unit*.21,y+unit*.16);
      ctx.quadraticCurveTo(x+side*unit*.15,y+unit*.11,x,y);
      ctx.fill();
    }
  }
  if(cut.effect==='ignition'){
    const t=cut.local-.8;
    if(t>0&&t<.92){
      ctx.globalAlpha=(1-t/.92)**2;
      glow(ctx,width*(.48+t*.27),height*(.51-t*.115),unit*(.035+t*.03),'#ffc378cf');
    }
  }
  if(cut.effect==='flash'){
    const t=Math.max(0,cut.local-.3);
    if(t>0&&t<1.4){
      ctx.globalAlpha=(1-t/1.4)**2;
      glow(ctx,width*.76,height*.37,unit*(.06+t*.1),'#f99859b0');
    }
  }
  if(cut.effect==='signal'){
    ctx.font='600 14px ui-monospace,monospace';
    ctx.textAlign='center';ctx.fillStyle='#ffce91';
    ctx.globalAlpha=.63+.22*Math.sin(cut.local*9);
    ctx.fillText('CONTACT',width*.5,height*.25);
  }
  ctx.restore();
}
