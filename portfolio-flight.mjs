import * as THREE from 'three';
import {ArcadeFlight} from './arcade-flight.mjs?v=1ca2e3d85a';

const datum=1950;
const startYaw=Math.PI*.53;
export class PortfolioFlight extends ArcadeFlight {
  restart(){
    this.reset({position:[8400,3970,2700],speed:216,throttle:.64});
    this.orientation=[0,Math.sin(startYaw/2),0,Math.cos(startYaw/2)];
    this.velocity=[-216*Math.sin(startYaw),0,-216*Math.cos(startYaw)];
    this.updateInstruments();
  }
  get east(){return this.position[0]/1000;}
  get south(){return this.position[2]/1000;}
  get altitude(){return (this.position[1]-datum)/1000;}
  fly(dt,controls,ground){
    this.advance(dt,controls);
    const floor=datum+1000*ground(this.east,this.south)+35;
    const ahead=datum+1000*ground(this.east+this.velocity[0]*.0007,this.south+this.velocity[2]*.0007)+35;
    const contact=this.position[1]<floor;
    if(contact || this.position[1]<ahead){
      this.position[1]=Math.max(floor,this.position[1]);
      this.velocity[1]=Math.max(this.velocity[1],0,(ahead-this.position[1])/.7);
      this.recoverAttitude(dt);
    }
    // Bank back toward the surveyed area if a flight reaches its outer rim.
    for(const axis of [0,2]){
      if(Math.abs(this.position[axis])>31000 && this.position[axis]*this.velocity[axis]>0){
        this.position[axis]=Math.sign(this.position[axis])*31000;
        this.velocity[axis]*=-1;
        this.recoverAttitude(1);
      }
    }
    this.updateInstruments();
  }
  recoverAttitude(dt){
    const [x,y,z]=this.velocity;
    const yaw=Math.atan2(-x,-z), pitch=Math.atan2(y,Math.hypot(x,z));
    const level=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));
    const recovery=1-Math.exp(-5*dt);
    this.orientation=new THREE.Quaternion().fromArray(this.orientation).slerp(level,recovery).toArray();
    this.rates=this.rates.map(rate=>rate*(1-recovery));
  }
}
export class FlightCamera {
  constructor(){
    this.camera=new THREE.PerspectiveCamera(57,1,.001,140);
    this.offset=new THREE.Vector3();this.velocity=new THREE.Vector3();
    this.up=new THREE.Vector3(0,1,0);this.lastMode=null;
  }
  update(flight,exterior,dt,aspect,ground){
    const camera=this.camera, body=new THREE.Quaternion().fromArray(flight.orientation);
    const center=new THREE.Vector3(flight.east,flight.altitude,flight.south);
    const ownUp=new THREE.Vector3(0,1,0).applyQuaternion(body);
    if(!exterior){
      camera.position.copy(center);camera.quaternion.copy(body);
    }else{
      const target=new THREE.Vector3(0,.006,(.029+.006*flight.afterburner)/Math.min(1,aspect)).applyQuaternion(body);
      if(this.lastMode!==true){
        this.offset.copy(target);this.velocity.set(0,0,0);this.up.copy(ownUp);
      }
      // Exact critically damped spring in aircraft-relative position.
      const decay=Math.exp(-9*dt), delta=this.offset.clone().sub(target);
      const rate=this.velocity.clone().addScaledVector(delta,9);
      this.offset.copy(target).addScaledVector(delta,decay).addScaledVector(rate,dt*decay);
      this.velocity.addScaledVector(rate,-9*dt).multiplyScalar(decay);
      camera.position.copy(center).add(this.offset);
      camera.position.y=Math.max(camera.position.y,ground(camera.position.x,camera.position.z)+.007);
      this.up.lerp(ownUp,1-Math.exp(-5*dt)).normalize();
      camera.up.copy(this.up);
      camera.lookAt(center.clone().add(new THREE.Vector3(0,.001,-.010).applyQuaternion(body)));
    }
    this.lastMode=exterior;camera.aspect=aspect;
    camera.fov=(exterior?57:54)+flight.afterburner*13;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
}
