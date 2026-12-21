const green='#e0f5ff';
const phosphor='#b9e8ff';
const tau=Math.PI*2;
const circle=(ctx,x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);};
const line=(ctx,points)=>{
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.stroke();
};

function hudText(ctx,value,x,y){
  ctx.save();ctx.shadowBlur=0;ctx.strokeStyle='#061624';ctx.lineWidth=3.3;ctx.lineJoin='round';ctx.strokeText(String(value),x,y);ctx.fillText(String(value),x,y);ctx.restore();
}
function tape(ctx,x,value,step,side,label) {
  ctx.strokeRect(x-24,-14,49,28);
  ctx.textAlign='center';
  hudText(ctx,Math.round(value),x,4);
  hudText(ctx,label,x,-126);
  const rail=x+side*34;
  line(ctx,[[rail,-104],[rail,104]]);
  const base=Math.round(value/step)*step;
  for(let i=-5;i<=5;i++){
    const tick=base+i*step;
    const y=-(tick-value)/step*21;
    if(Math.abs(y)>104) continue;
    line(ctx,[[rail,y],[rail-side*(i%2===0?10:5),y]]);
    if(i%2===0 && Math.abs(y)>23) hudText(ctx,tick,x,y+4);
  }
  line(ctx,[[x+side*25,-8],[rail,0],[x+side*25,8]]);
}

export function drawHud(ctx,w,h,state) {
  const {bank,pitch,heading,speed,altitude,time,jet,mode,boost,throttle,position}=state;
  const mobile=w<760;
  const scale=Math.min(w/(mobile?650:910),h/810);
  ctx.save();
  ctx.translate(w*.5,h*(mobile?.39:.385));
  ctx.scale(scale,scale);
  ctx.strokeStyle=phosphor;
  ctx.fillStyle=green;
  ctx.shadowColor='#061725';
  ctx.shadowBlur=3;
  ctx.lineWidth=1.7;
  ctx.font='14px ui-monospace, monospace';
  ctx.textAlign='center';

  const normalized=((Math.round(heading)%360)+360)%360;
  hudText(ctx,jet+'   /   '+mode,0,-192);
  ctx.strokeRect(-24,-163,48,23);
  hudText(ctx,String(normalized).padStart(3,'0'),0,-147);
  for(let i=-9;i<=9;i++){
    if(i===0) continue;
    const x=i*16;
    line(ctx,[[x,-127],[x,-(i%3===0?116:121)]]);
    if(i%3===0) hudText(ctx,String((Math.round(normalized/10)+i+36)%36).padStart(2,'0'),x,-107);
  }

  tape(ctx,-221,speed,10,1,'IAS / KT');
  tape(ctx,221,altitude,100,-1,'ALT / FT');

  ctx.save();
  ctx.rotate(-bank);
  const degrees=pitch*180/Math.PI;
  for(let mark=Math.ceil((degrees-14)/5)*5;mark<=degrees+14;mark+=5){
    const y=(degrees-mark)*6.8;
    ctx.setLineDash(mark<0?[6,5]:[]);
    if(mark===0){line(ctx,[[-153,y],[153,y]]);continue;}
    line(ctx,[[-105,y],[-42,y],[-42,y+(mark>0?7:-7)]]);
    line(ctx,[[105,y],[42,y],[42,y+(mark>0?7:-7)]]);
    hudText(ctx,String(mark),-121,y+4);hudText(ctx,String(mark),121,y+4);
  }
  ctx.restore();
  if(state.mach!=null){
    hudText(ctx,state.gLoad.toFixed(1)+' G',-221,132);
    hudText(ctx,'M '+state.mach.toFixed(2),221,132);
  }
  const x=0,y=0;
  circle(ctx,x,y,10);ctx.stroke();
  line(ctx,[[x-24,y],[x-10,y]]);
  line(ctx,[[x+10,y],[x+24,y]]);
  line(ctx,[[x,y-16],[x,y-10]]);
  line(ctx,[[-65,11],[-35,11],[-25,19],[-13,19]]);
  line(ctx,[[65,11],[35,11],[25,19],[13,19]]);
  ctx.strokeRect(-145,142,290,7);
  ctx.globalAlpha=.72;
  ctx.fillRect(-143,144,Math.min(286,throttle*2.5+boost*110),3);
  ctx.globalAlpha=1;
  hudText(ctx,state.brake?'AIRBRAKE':boost>.12?'AFTERBURNER':'ENGINE THRUST',0,169);

  if(!mobile){
    ctx.save();
    ctx.translate(370,112);
    for(const radius of [21,39,61]){circle(ctx,0,0,radius);ctx.stroke();}
    line(ctx,[[-61,0],[61,0]]);
    line(ctx,[[0,-61],[0,61]]);
    const sweep=time*.9;
    const flare=ctx.createConicGradient(sweep,0,0);
    flare.addColorStop(0,'#79caff30');flare.addColorStop(.17,'#79caff00');flare.addColorStop(1,'#79caff00');
    circle(ctx,0,0,60);ctx.fillStyle=flare;ctx.fill();
    ctx.fillStyle=green;
    const summitX=-position.east*4.4, summitY=-position.south*4.4;
    ctx.strokeRect(summitX-3,summitY-3,6,6);
    circle(ctx,0,0,3);ctx.fill();
    line(ctx,[[0,0],[Math.sin(heading*Math.PI/180)*12,-Math.cos(heading*Math.PI/180)*12]]);
    hudText(ctx,'NAV',0,82);
    ctx.restore();
  }
  ctx.restore();
}

export function drawGlass(ctx,w,h,time,bank) {
  const vignette=ctx.createRadialGradient(w*.52,h*.39,h*.09,w*.52,h*.46,Math.hypot(w,h)*.55);
  vignette.addColorStop(0,'#0c160600');
  vignette.addColorStop(.57,'#07100613');
  vignette.addColorStop(1,'#010302ba');
  ctx.fillStyle=vignette;
  ctx.fillRect(0,0,w,h);
  ctx.save();
  ctx.globalCompositeOperation='screen';
  for (let i=0;i<5;i++){
    const x=w*(.54+i*.066+bank*.034);
    const y=h*(.105+i*.037)+Math.sin(time*.55+i)*h*.016;
    const radius=Math.max(12,h*(.026+i*.009));
    const flare=ctx.createRadialGradient(x,y,1,x,y,radius);
    flare.addColorStop(0,['#e6ffb75f','#ffad5555','#90e5ec64','#ffdf995d','#c997ff33'][i]);
    flare.addColorStop(.15,'#b7ca622f');
    flare.addColorStop(1,'#aabe4000');
    circle(ctx,x,y,radius);ctx.fillStyle=flare;ctx.fill();
    if(i%2===0){
      ctx.strokeStyle=['#baff8f21','#ffc8921c','#9ec9ff21'][i/2];
      ctx.lineWidth=1.3;
      circle(ctx,x,y,radius*.64);ctx.stroke();
    }
  }
  ctx.restore();
}

export function cockpitHardware(ctx,trim,time,bank,width,height) {
  const emboss=ctx.createLinearGradient(0,490,0,686);
  emboss.addColorStop(0,'#263127');emboss.addColorStop(.15,'#101b15');emboss.addColorStop(1,'#020705');
  for (const mirror of [false,true]) {
    ctx.save();
    if(mirror){ctx.translate(1000,0);ctx.scale(-1,1);}
    ctx.fillStyle=emboss;
    ctx.strokeStyle='#57665d';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.roundRect(37,520,157,121,10);
    ctx.fill();ctx.stroke();
    for(let j=0;j<3;j++) for(let i=0;i<4;i++){
      const x=50+i*34,y=534+j*32;
      ctx.fillStyle=(i===1&&j===0)||(i===3&&j===2)?'#8dd4ff':'#253229';
      ctx.shadowColor=green;
      ctx.shadowBlur=ctx.fillStyle==='#8dd4ff'?9:0;
      ctx.fillRect(x,y,24,4);
      ctx.shadowBlur=0;
      ctx.strokeStyle='#303b32';
      ctx.strokeRect(x,y+8,25,16);
    }
    ctx.restore();
  }
  for(const [x,y,r,phase] of [[205,587,45,0],[795,587,45,1],[290,626,31,2],[710,626,31,3]]){
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(Math.min(1,height/width*1.65),1);
    const metal=ctx.createLinearGradient(0,-r,0,r);
    metal.addColorStop(0,'#616d64');metal.addColorStop(.2,'#18221d');metal.addColorStop(1,'#070d0a');
    circle(ctx,0,0,r);ctx.fillStyle=metal;ctx.fill();
    circle(ctx,0,0,r-6);ctx.fillStyle='#050c08';ctx.fill();
    ctx.strokeStyle='#82957f';ctx.lineWidth=1;
    for(let i=0;i<22;i++){
      const a=i/21*Math.PI*1.6+Math.PI*.7;
      const inner=r-(i%3?13:17);
      line(ctx,[[Math.cos(a)*inner,Math.sin(a)*inner],[Math.cos(a)*(r-8),Math.sin(a)*(r-8)]]);
    }
    const q=-1.8+phase*.85+bank*.8+Math.sin(time*.8+phase)*.16;
    ctx.lineWidth=2.3;
    ctx.strokeStyle=trim;
    line(ctx,[[0,0],[Math.cos(q)*(r-11),Math.sin(q)*(r-11)]]);
    circle(ctx,0,0,4);ctx.fillStyle='#737f73';ctx.fill();
    ctx.restore();
  }
}
