// Fictional, still-air arcade model. Local axes: +X right, +Y up, -Z forward.
// Positions are metres, velocities m/s, body rates rad/s. Quaternion order x,y,z,w.
// Call advance(dt, controls) once per frame. Positive pitch raises the nose,
// positive roll lowers the right wing, and positive yaw turns right.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const mul=(a,n)=>a.map(v=>v*n);
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/(Math.hypot(...a)||1));
function rotate(q,v){
  const t=mul(cross(q,v),2);
  return add(v,add(mul(t,q[3]),cross(q,t)));
}
function integrateAttitude(q,rates,h){
  const xyz=q.slice(0,3);
  const derivative=add(mul(rates,q[3]),cross(xyz,rates));
  return unit([...add(xyz,mul(derivative,h*.5)),q[3]-.5*h*dot(xyz,rates)]);
}
const finite=(v,fallback=0)=>Number.isFinite(v)?v:fallback;
const G=9.80665, step=1/120;
export class ArcadeFlight {
  constructor(start) { this.reset(start); }
  reset({position=[0,1400,1500],speed=185,throttle=.55}={}) {
    this.position=position.slice();this.velocity=[0,0,-speed];
    this.orientation=[0,0,0,1];this.rates=[0,0,0];this.accumulator=0;
    this.throttle=clamp(throttle,0,1);this.afterburner=0;this.nozzleAngle=0;
    this.aoa=0;this.gLoad=1;this.sonicCrossing=false;this.sonicArmed=true;
    this.updateInstruments();
    return this;
  }
  advance(seconds,input={}) {
    this.sonicCrossing=false;
    this.accumulator+=clamp(finite(seconds),0,.2);
    while(this.accumulator+1e-10>=step){
      this.integrate(step,input);
      this.accumulator=Math.max(0,this.accumulator-step);
    }
    this.updateInstruments();
    return this;
  }
  integrate(h,c) {
    const pitch=clamp(finite(c.pitch),-1,1), roll=clamp(finite(c.roll),-1,1);
    const yaw=clamp(finite(c.yaw),-1,1),brake=clamp(finite(c.airbrake),0,1);
    this.throttle=clamp(finite(c.throttle,this.throttle),0,1);
    this.afterburner+=((c.boost?1:0)-this.afterburner)*(1-Math.exp(-4*h));
    this.nozzleAngle+=(pitch*Math.PI/9-this.nozzleAngle)*(1-Math.exp(-7*h));
    const q=this.orientation, body=rotate([-q[0],-q[1],-q[2],q[3]],this.velocity);
    const speed=Math.max(.01,Math.hypot(...body)), flow=mul(body,1/speed);
    const alpha=Math.atan2(-body[1],-body[2]);
    const beta=Math.asin(clamp(flow[0],-1,1));
    this.aoa=alpha;
    // Fictional broad lift peak followed by separated flow. The bounded
    // low-speed control term keeps the aircraft steerable across the stall.
    const attached=Math.exp(-Math.pow(Math.abs(alpha)/.46,4));
    const liftCoefficient=(.10+3.7*alpha)*attached+.83*Math.sin(2*alpha)*(1-attached);
    const dynamic=speed*speed*.00275;
    const lift=dynamic*liftCoefficient, drag=dynamic*(.051+.12*liftCoefficient**2
      +.72*(1-attached)*Math.sin(alpha)**2+.30*brake+.16*flow[0]**2);
    const liftAxis=unit(cross([1,0,0],flow));
    const thrust=1.3+this.throttle*12+this.afterburner*18;
    const bodyForce=add(add(mul(liftAxis,lift),mul(flow,-drag)),
      [-dynamic*.23*flow[0],-thrust*Math.sin(this.nozzleAngle),-thrust*Math.cos(this.nozzleAngle)]);
    const acceleration=add(rotate(q,bodyForce),[0,-G,0]);
    this.velocity=add(this.velocity,mul(acceleration,h));
    this.position=add(this.position,mul(this.velocity,h));
    this.gLoad+=(bodyForce[1]/G-this.gLoad)*(1-Math.exp(-7*h));

    // Principal-axis rigid body with tuned control moments and angular damping.
    const authority=clamp(speed/155,.17,1.35);
    const desired=[pitch*(.90*authority+.62*(1-attached)),-yaw*.65*authority,-roll*2.20*authority];
    const inertia=[1.4,1.85,.64], damping=[3.1,2.7,4.2];
    const momentum=this.rates.map((w,i)=>w*inertia[i]);
    const gyro=cross(this.rates,momentum);
    const moment=desired.map((w,i)=>(w-this.rates[i])*damping[i]*inertia[i]);
    moment[0]+=-Math.sin(alpha)*1.85*authority+Math.sin(this.nozzleAngle)*.95;
    moment[1]+=-Math.sin(beta)*1.75*authority;
    this.rates=this.rates.map((w,i)=>w+h*(moment[i]-gyro[i])/inertia[i]);
    this.orientation=integrateAttitude(q,this.rates,h);
    if(speed<327)this.sonicArmed=true;
    if(speed>=343 && this.sonicArmed){this.sonicCrossing=true;this.sonicArmed=false;}
  }
  updateInstruments() {
    this.speed=Math.hypot(...this.velocity);this.mach=this.speed/343;
    this.knots=this.speed*1.94384449;this.feet=this.position[1]*3.2808399;
    const forward=rotate(this.orientation,[0,0,-1]),right=rotate(this.orientation,[1,0,0]);
    const up=rotate(this.orientation,[0,1,0]);
    this.pitch=Math.asin(clamp(forward[1],-1,1));this.roll=Math.atan2(-right[1],up[1]);
    this.heading=(Math.atan2(forward[0],-forward[2])*180/Math.PI+360)%360;
    this.pitchRate=this.rates[0];
  }
}
