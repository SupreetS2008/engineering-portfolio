import * as THREE from 'three';
import { GLTFLoader } from './vendor/examples/jsm/loaders/GLTFLoader.js';

const assets = [
  {file:'eagle.glb', engineZ:-8.8, engineY:1.96, engines:[-.64,.64]},
  {file:'carrier-jet-fighter.glb', engineZ:-7.8, engineY:2, engines:[-.63,.63]},
  {file:'multirole-fighter.glb', engineZ:-7.2, engineY:2, engines:[0]},
  {file:'delta-wing-interceptor.glb', engineZ:-7.4, engineY:2, engines:[0]},
  {file:'raptor.glb', orientation:-Math.PI/2, engineZ:-54, engineY:1.8, engines:[-8.8,8.8]}
];

// A small linear-radiance environment keeps the fuselage and canopy reflecting
// the same amber horizon and cool alpine sky as the terrain pass.
function alpineReflections(renderer) {
  const width=256, height=128;
  const radiance=new Float32Array(width*height*4);
  const sun=new THREE.Vector3(-.89,.191,.41).normalize();
  for (let row=0;row<height;row++) {
    const latitude=(row+.5)/height*Math.PI-Math.PI/2;
    const up=Math.sin(latitude), horizontal=Math.cos(latitude);
    for (let col=0;col<width;col++) {
      const longitude=((col+.5)/width-.5)*2*Math.PI;
      const x=horizontal*Math.cos(longitude), z=horizontal*Math.sin(longitude);
      const ridge=.025+.046*Math.sin(longitude*7)+.028*Math.sin(longitude*17);
      const sky=THREE.MathUtils.smoothstep(up,ridge,ridge+.018);
      const horizon=Math.exp(-Math.abs(up)*5.5);
      const facing=Math.max(0,x*sun.x+up*sun.y+z*sun.z);
      const glow=Math.pow(facing,17)*1.7+Math.pow(facing,390)*5;
      const offset=(row*width+col)*4;
      radiance[offset]=.037+sky*(.19+.69*horizon+glow);
      radiance[offset+1]=.049+sky*(.32+.40*horizon+glow*.54);
      radiance[offset+2]=.065+sky*(.51+.20*horizon+glow*.21);
      radiance[offset+3]=1;
    }
  }
  const sky=new THREE.DataTexture(radiance,width,height,THREE.RGBAFormat,THREE.FloatType);
  sky.mapping=THREE.EquirectangularReflectionMapping;
  sky.needsUpdate=true;
  const generator=new THREE.PMREMGenerator(renderer);
  const target=generator.fromEquirectangular(sky);
  generator.dispose();
  sky.dispose();
  return target.texture;
}

function raptorFinish(source) {
  const finishes=new Map();
  source.traverse(node => {
    const original=node.material;
    if (!original || !['F-22-airframe','Glass'].includes(original.name)) return;
    if (!finishes.has(original)) {
      const finish=new THREE.MeshPhysicalMaterial();
      THREE.MeshStandardMaterial.prototype.copy.call(finish,original);
      if (original.name==='Glass') {
        finish.color.set('#ffd24c');
        finish.opacity=.22;
        finish.transparent=true;
        finish.depthWrite=false;
        finish.metalness=.92;
        finish.roughness=.03;
        finish.clearcoat=1;
        finish.clearcoatRoughness=.035;
      } else {
        finish.clearcoat=.25;
        finish.clearcoatRoughness=.18;
        finish.metalness=.88;
        finish.roughness=1;
        finish.onBeforeCompile=shader => {
          shader.fragmentShader=shader.fragmentShader
            .replace('#include <roughnessmap_fragment>',
              '#include <roughnessmap_fragment>\nroughnessFactor=mix(.35,.68,roughnessFactor);')
            .replace('#include <normal_fragment_maps>',
              `#include <normal_fragment_maps>
              float grazing=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.5);
              diffuseColor.rgb*=mix(vec3(.57,.61,.66),vec3(.93,.96,1.),grazing);`);
        };
      }
      finishes.set(original,finish);
    }
    node.material=finishes.get(original);
  });
}

export function createAircraftRenderer(canvas) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  } catch {
    return null;
  }
  renderer.setClearColor(0,0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45,1,.1,100);
  camera.position.z = 12;
  scene.environment=alpineReflections(renderer);
  scene.add(new THREE.HemisphereLight(0xb9d6ff,0x394039,1.15));
  const sun = new THREE.DirectionalLight(0xffbc81,3.4);
  sun.position.set(-.89,.191,.41);
  scene.add(sun);

  const flareBounce=new THREE.DirectionalLight(0xffe7c9,0);
  flareBounce.position.set(-.3,-1,.4);
  scene.add(flareBounce);

  const loader = new GLTFLoader();
  // Particles advect down the exhaust axis, spread and cool as they age.
  const particles = new THREE.BufferGeometry();
  const seeds = [];
  for (let i=0;i<75;i++) seeds.push(i/75,(i*.618034)%1,(i*.381966)%1);
  particles.setAttribute('position',new THREE.Float32BufferAttribute(seeds,3));
  const plume = new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{time:{value:0},boost:{value:0},density:{value:1}},
    vertexShader:`
      uniform float time, boost, density;
      varying float age, heat, flicker;
      void main() {
        vec3 seed=position;
        age=fract(seed.x+time*(1.25+boost*.64)+seed.z*.1);
        float angle=seed.y*6.28319;
        float spread=(.09+age*age*.64)*(.40+seed.z*.6);
        float oscillation=sin(time*27.+seed.y*41.+age*9.);
        vec3 delta=vec3(cos(angle)*spread+oscillation*age*.09,
                        sin(angle)*spread+age*age*.12,
                        -age*(1.8+boost*3.55)*(1.08+seed.z*.18));
        vec4 eye=modelViewMatrix*vec4(delta,1.);
        float modelScale=length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp((5.2+age*7.+boost*6.)*density*modelScale*39./(-eye.z),1.,52.);
        heat=1.-age;
        flicker=.66+.34*sin(seed.z*23.+time*33.);
      }
    `,
    fragmentShader:`
      varying float age,heat,flicker;
      void main() {
        float r=distance(gl_PointCoord,vec2(.5))*2.;
        float soft=1.-smoothstep(.05,1.,r);
        vec3 ember=mix(vec3(1.,.17,.018),vec3(1.,.98,.76),pow(heat,3.2));
        gl_FragColor=vec4(ember,soft*pow(heat,.83)*(.31+.42*flicker));
      }
    `
  });
  // An open, tapered volume supplies a continuous luminous core under the
  // advected particles. Axial bands contract as the visible jet cools.
  const jetGeometry=new THREE.CylinderGeometry(.39,.065,1,20,10,true);
  jetGeometry.rotateX(Math.PI/2);
  jetGeometry.translate(0,0,-.5);
  const core=new THREE.ShaderMaterial({
    uniforms:plume.uniforms, transparent:true, depthWrite:false,
    blending:THREE.AdditiveBlending,
    vertexShader:`
      uniform float time,boost;
      varying vec2 jetUV;
      void main() {
        jetUV=uv;
        vec3 p=position;
        float age=1.-uv.y;
        float pulse=sin(age*40.-time*9.);
        p.xy*=1.+age*.10*pulse;
        p.z*=.75+boost*4.4;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float time,boost;
      varying vec2 jetUV;
      void main() {
        float age=1.-jetUV.y;
        float wave=.5+.5*cos(34.*age+8.*age*age);
        float band=pow(wave,4.);
        float flicker=.92+.08*sin(time*27.+age*24.+cos(jetUV.x*25.13));
        vec3 color=mix(vec3(.52,.43,1.),vec3(1.,.48,.16),smoothstep(.05,.53,age));
        color+=band*vec3(.96,.69,.36);
        gl_FragColor=vec4(color,(.16+.54*boost)*pow(1.-age,1.5)*flicker);
      }`
  });
  const slots = assets.map(() => ({instances:[],used:0}));
  const ready = Promise.allSettled(assets.map(async (asset,index) => {
    const {scene: source} = await loader.loadAsync('./assets/' + asset.file);
    if (asset.file==='raptor.glb') raptorFinish(source);
    source.traverse(node => {
      if (/wheel|tire|landing.gear|landingOn/i.test(node.name)) node.visible = false;
    });
    const airframe=new THREE.Group();
    source.rotation.y=asset.orientation??0;
    airframe.add(source);
    airframe.updateMatrixWorld(true);
    const primary=source.getObjectByName('F-22-airframe_0')??source;
    const bounds = new THREE.Box3().setFromObject(primary);
    const center = bounds.getCenter(new THREE.Vector3());
    const length = bounds.getSize(new THREE.Vector3()).z;
    if (!(length > 0)) throw new Error('Invalid aircraft dimensions');
    const carrier = new THREE.Group();
    airframe.position.sub(center);
    carrier.add(airframe);
    for (const x of asset.engines) {
      const exhaust = new THREE.Points(particles,plume);
      exhaust.frustumCulled=false;
      const nozzleScale=length/19;
      exhaust.position.set(x-center.x,asset.engineY-center.y,asset.engineZ-center.z-.70*nozzleScale);
      exhaust.scale.setScalar(nozzleScale);
      carrier.add(exhaust);
      const beam=new THREE.Mesh(jetGeometry,core);
      beam.position.copy(exhaust.position);
      beam.scale.copy(exhaust.scale);
      beam.frustumCulled=false;
      carrier.add(beam);
    }
    const normalized = new THREE.Group();
    carrier.scale.setScalar(5.7/length);
    normalized.add(carrier);
    slots[index].template = normalized;
  }));
  let worldCamera=null;
  function acquire(index){
      const slot=slots[index];
      if (!slot.template) return;
      let model=slot.instances[slot.used];
      if (!model) {
        model=slot.template.clone(true);
        slot.instances.push(model);
        scene.add(model);
      }
      slot.used++;
      model.visible=true;
      return model;
  }
  let pixelsPerUnit = 1, width = 1, height = 1;

  return {
    ready,
    resize(w,h,ratio) {
      width=w;
      height=h;
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
      pixelsPerUnit=h/(24*Math.tan(THREE.MathUtils.degToRad(22.5)));
      renderer.setPixelRatio(Math.min(ratio,1.5));
      plume.uniforms.density.value = Math.min(ratio,1.5);
      renderer.setSize(w,h,false);
    },
    drawWorld(index,flight,view) {
      const model=acquire(index);
      if(!model)return;
      model.position.set(flight.east,flight.altitude,flight.south);
      model.scale.setScalar(.019/5.7);
      model.quaternion.fromArray(flight.orientation);
      model.rotateY(Math.PI);
      worldCamera=view;
    },
    draw(index,x,y,size,yaw,pitch,roll) {
      const model=acquire(index);
      if(!model)return;
      model.position.set((x-width/2)/pixelsPerUnit,(height/2-y)/pixelsPerUnit,0);
      model.scale.setScalar(size/pixelsPerUnit);
      model.rotation.set(pitch,yaw,roll,'YXZ');
    },
    render(time,boost,flare=0) {
      flareBounce.intensity=flare*2.6;
      plume.uniforms.time.value = time;
      plume.uniforms.boost.value = boost;
      for (const slot of slots) {
        for (let i=slot.used;i<slot.instances.length;i++) slot.instances[i].visible=false;
        slot.used=0;
      }
      renderer.render(scene,worldCamera??camera);
      worldCamera=null;
    }
  };
}
