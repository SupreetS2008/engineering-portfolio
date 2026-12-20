import * as THREE from 'three';
import { attachAtmosphere } from './atmosphere.mjs?v=29648cf040';
import { setCineCamera } from './cine-camera.mjs?v=fe8e8e07ca';

const assets = './assets/tetons/';
const nearWidth = 24;
const farWidth = 72;
const nearIntervals = 512;
const shoulderIntervals = 96;
const stride = nearIntervals + 2 * shoulderIntervals + 1;
const xz = Float32Array.from({length:stride}, (_, i) => {
  if (i < shoulderIntervals) return -36 + i * .25;
  if (i <= shoulderIntervals + nearIntervals) return -12 + (i - shoulderIntervals) * nearWidth / nearIntervals;
  return 12 + (i - shoulderIntervals - nearIntervals) * .25;
});

function coordinateIndex(km) {
  if (km < -12) return (km + 36) * 4;
  if (km <= 12) return shoulderIntervals + (km + 12) * nearIntervals / nearWidth;
  return shoulderIntervals + nearIntervals + (km - 12) * 4;
}

function elevationGrid(raw) {
  if (raw.byteLength !== stride * stride * 2) throw new Error('Teton elevation grid has an unexpected size');
  const elevations = new Uint16Array(raw);
  const yAt = (i,j) => elevations[j * stride + i] * .00025 - 1.95;
  return {
    yAt,
    ground(x,z) {
      const i=THREE.MathUtils.clamp(coordinateIndex(x),0,stride-1.0001);
      const j=THREE.MathUtils.clamp(coordinateIndex(z),0,stride-1.0001);
      const a=Math.floor(i), b=Math.floor(j);
      return THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(yAt(a,b),yAt(a+1,b),i-a),
        THREE.MathUtils.lerp(yAt(a,b+1),yAt(a+1,b+1),i-a), j-b);
    }
  };
}

async function loadTexture(name, colorSpace, renderer) {
  const tex=await new THREE.TextureLoader().loadAsync(assets+name);
  tex.colorSpace=colorSpace;
  tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  return tex;
}

const fragment = /* glsl */ `
  uniform sampler2D nearSurface, farSurface, nearLight, farLight, mineral, cliffAtlas;
  uniform float seconds, flare;
  varying vec3 location, faceNormal;
  void main(){
    vec2 nearUv=vec2(location.x,-location.z)/24.+.5;
    vec2 farUv=vec2(location.x,-location.z)/72.+.5;
    float outer=smoothstep(11.4,12.,max(abs(location.x),abs(location.z)));
    vec3 ground=mix(texture2D(nearSurface,nearUv).rgb,texture2D(farSurface,farUv).rgb,outer);
    // Individually registered one-metre aerial surveys retain rock fissures in the long lenses.
    vec2 centre=vec2(0.);
    vec2 quadrant=vec2(.5,0.);
    float patchWidth=2.10;
    if(location.z < -5.5){centre=vec2(-4.20,-6.58);quadrant=vec2(.5,.5);patchWidth=1.65;}
    else if(location.x > 2.8 && location.z < -2.625){centre=vec2(3.76,-3.47);quadrant=vec2(0.);patchWidth=1.65;}
    else if(location.x > 2.8){centre=vec2(3.77,-1.78);quadrant=vec2(0.,.5);patchWidth=1.65;}
    vec2 patchUv=(location.xz-centre)*vec2(1.,-1.)/patchWidth;
    float detailWeight=1.-smoothstep(.43,.49,max(abs(patchUv.x),abs(patchUv.y)));
    if(detailWeight>0.){
      vec3 detailGround=texture2D(cliffAtlas,quadrant+(patchUv+.5)*.5).rgb;
      ground=mix(ground,detailGround,detailWeight);
    }
    vec3 data=mix(texture2D(nearLight,nearUv).rgb,texture2D(farLight,farUv).rgb,outer);
    vec3 n=normalize(faceNormal);
    vec3 w=pow(abs(n),vec3(3.));
    w/=max(.001,w.x+w.y+w.z);
    vec3 s=location*vec3(19.,25.,19.);
    float mineralDetail=dot(w,vec3(texture2D(mineral,s.zy).r,texture2D(mineral,s.xz).r,texture2D(mineral,s.xy).r))-.5;
    float cliff=1.-smoothstep(.45,.89,n.y);
    ground*=1.+mineralDetail*(.30+cliff*.76);
    float snow=smoothstep(.12,.92,data.g+mineralDetail*.27);
    ground=mix(ground,vec3(.73,.80,.85)*(1.+mineralDetail*.11),snow*.85);
    vec3 sunDir=normalize(vec3(-.8897,.1908,.4149));
    vec3 viewRay=normalize(location-cameraPosition);
    vec3 irradiance=mix(vec3(.47,.59,.79),vec3(.67,.78,.96),n.y)
                   +vec3(1.89,1.20,.69)*data.r;
    float flareDimming=exp(-length(location-cameraPosition)*.36);
    vec3 land=ground*(irradiance+vec3(1.,.82,.65)*flare*.58*flareDimming);
    // Animate wind ripples only inside the elevation- and colour-derived lake masks.
    vec2 lake=location.xz;
    float wave=sin(dot(lake,vec2(47.,30.))+seconds*1.3)*.47
              +sin(dot(lake,vec2(104.,-26.))+seconds*1.8)*.21;
    float fresnel=pow(1.-clamp(-viewRay.y,0.,1.),3.);
    float glint=pow(max(0.,dot(reflect(viewRay,normalize(vec3(wave*.035,1.,wave*.060))),sunDir)),38.);
    vec3 water=mix(ground*vec3(.6,.81,.98),vec3(.17,.26,.34),.05+fresnel*.47)
              +vec3(1.,.59,.26)*glint*(.52+.2*wave);
    land=mix(land,water,data.b);
    float distanceKm=max(0.,length(location-cameraPosition)-.35);
    float lowAir=exp(-max(location.y,0.)*.78);
    float mist=1.-exp(-distanceKm*(.018+.038*lowAir));
    vec3 haze=mix(vec3(.38,.49,.61),vec3(.78,.58,.40),pow(max(0.,dot(viewRay,sunDir)),5.)*.68);
    float distanceFromCentre=max(abs(location.x),abs(location.z));
    float horizonOpacity=1.-smoothstep(27.,35.95,distanceFromCentre);
    gl_FragColor=vec4(mix(land,haze,mist),horizonOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function terrainChunks(grid, material, mobile) {
  const group=new THREE.Group();
  const horizonMaterial=material.clone();
  horizonMaterial.uniforms=material.uniforms;
  horizonMaterial.transparent=true;
  // Each independently culled patch avoids sending the whole 72 km grid to the GPU.
  const cell=64, step=mobile?2:1;
  for(let z0=0;z0<stride-1;z0+=cell){
    for(let x0=0;x0<stride-1;x0+=cell){
      const geometry=new THREE.PlaneGeometry(1,1,cell/step,cell/step);
      const position=geometry.attributes.position, normal=geometry.attributes.normal;
      let index=0;
      for(let j=z0;j<=z0+cell;j+=step){
        for(let i=x0;i<=x0+cell;i+=step){
          position.setXYZ(index,xz[i],grid.yAt(i,j),xz[j]);
          const left=Math.max(i-1,0), right=Math.min(i+1,stride-1);
          const north=Math.max(j-1,0), south=Math.min(j+1,stride-1);
          const dx=(grid.yAt(right,j)-grid.yAt(left,j))/(xz[right]-xz[left]);
          const dz=(grid.yAt(i,south)-grid.yAt(i,north))/(xz[south]-xz[north]);
          const length=Math.hypot(dx,1,dz);
          normal.setXYZ(index++,-dx/length,1/length,-dz/length);
        }
      }
      geometry.deleteAttribute('uv');
      geometry.computeBoundingSphere();
      const edge=Math.max(Math.abs(xz[x0]),Math.abs(xz[x0+cell]),Math.abs(xz[z0]),Math.abs(xz[z0+cell]));
      group.add(new THREE.Mesh(geometry,edge>27?horizonMaterial:material));
    }
  }
  return group;
}

function forestPatches(scene,grid,mask,sprite,mobile) {
  const c=document.createElement('canvas'); c.width=mask.width; c.height=mask.height;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(mask,0,0);
  const data=ctx.getImageData(0,0,c.width,c.height).data;
  const material=new THREE.MeshBasicMaterial({map:sprite,alphaTest:.33,side:THREE.DoubleSide,fog:true});
  // Crossed branch sprites retain their profile overhead and from any direction.
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute([
    -.25,0,0,.25,0,0,.25,1,0,-.25,1,0,0,0,-.25,0,0,.25,0,1,.25,0,1,-.25
  ],3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));
  geometry.setIndex([0,1,2,0,2,3,4,5,6,4,6,7]);
  let seed=94802;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const transform=new THREE.Object3D(), tint=new THREE.Color();
  for(let iz=0;iz<6;iz++) for(let ix=0;ix<6;ix++){
    const trees=[];
    for(let i=0;i<(mobile?1450:3400);i++){
      const x=-12+(ix+random())*4, z=-12+(iz+random())*4;
      const p=(Math.round((z/24+.5)*(c.height-1))*c.width+Math.round((x/24+.5)*(c.width-1)))*4;
      if(random()>data[p]/255)continue;
      trees.push([x,z,.015+random()*.007,data[p+1]/255,random()]);
    }
    if(!trees.length)continue;
    const inst=new THREE.InstancedMesh(geometry,material,trees.length);
    trees.forEach(([x,z,h,light,r],i)=>{
      transform.position.set(x,grid.ground(x,z)-.0006,z);
      transform.rotation.y=r*Math.PI;transform.scale.setScalar(h);transform.updateMatrix();
      inst.setMatrixAt(i,transform.matrix);
      tint.setRGB(.24+light*.21,.34+light*.17,.36+light*.06).multiplyScalar(.82+r*.32);
      inst.setColorAt(i,tint);
    });
    inst.computeBoundingSphere();
    scene.add(inst);
  }
}

export function createTerrain(canvas) {
  let renderer;
  try {renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});} catch {return null;}
  renderer.setClearColor(0,0);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.02;
  const scene=new THREE.Scene();
  scene.fog=new THREE.FogExp2(0xa4b1bb,.040);
  attachAtmosphere(scene,renderer);
  const camera=new THREE.PerspectiveCamera(51,1,.014,130);
  const mobile=matchMedia('(max-width: 760px)').matches;
  let grid=null, loaded=false, terrainMaterial;
  const settled=(async()=>{
    const [buffer,nearSurface,farSurface,nearLight,farLight,mineral,cliffAtlas,sprite,mask]=await Promise.all([
      fetch(assets+'relief.bin').then(r=>{if(!r.ok)throw new Error('Teton elevation unavailable');return r.arrayBuffer();}),
      loadTexture('near-surface.jpg',THREE.SRGBColorSpace,renderer),loadTexture('far-surface.jpg',THREE.SRGBColorSpace,renderer),
      loadTexture('near-light.png',THREE.NoColorSpace,renderer),loadTexture('far-light.png',THREE.NoColorSpace,renderer),
      loadTexture('gneiss.png',THREE.NoColorSpace,renderer),loadTexture('cliff-atlas.jpg',THREE.SRGBColorSpace,renderer),
      loadTexture('spruce.png',THREE.SRGBColorSpace,renderer),
      new THREE.ImageLoader().loadAsync(assets+'forest.png')
    ]);
    grid=elevationGrid(buffer);
    mineral.wrapS=mineral.wrapT=THREE.RepeatWrapping;
    terrainMaterial=new THREE.ShaderMaterial({
      uniforms:Object.fromEntries(Object.entries({nearSurface,farSurface,nearLight,farLight,mineral,cliffAtlas,seconds:0,flare:0}).map(([k,value])=>[k,{value}])),
      vertexShader:`varying vec3 location,faceNormal;
        void main(){location=position;faceNormal=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:fragment
    });
    scene.add(terrainChunks(grid,terrainMaterial,mobile));
    forestPatches(scene,grid,mask,sprite,mobile);
    loaded=true;
    canvas.classList.add('ready');
  })().catch(error=>console.warn('Terrain unavailable:',error.message));
  return {
    settled,
    getGroundHeight(x,z){ return grid?.ground(x,z)??0; },
    resize(width,height){
      camera.aspect=width/height;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));
      renderer.setSize(width,height,false); camera.updateProjectionMatrix();
    },
    render({time,bank,pitch,shot,flight,flare=0}){
      if(!loaded)return false;
      if(shot && !flight) {
        setCineCamera(camera,shot,time,grid.ground);
      } else if(flight) {
        camera.copy(flight);

      }
      terrainMaterial.uniforms.seconds.value=time;
      terrainMaterial.uniforms.flare.value=flare;
      camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      return true;
    }
  };
}
