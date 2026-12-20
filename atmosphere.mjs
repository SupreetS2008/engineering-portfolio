import * as THREE from 'three';

// Camera-relative directions keep the physical sky at optical infinity.
// Distances in the cloud projection are dimensionless, independent of DEM scale.
export function attachAtmosphere(scene, renderer) {
  const elevation = THREE.MathUtils.degToRad(11);
  const azimuth = THREE.MathUtils.degToRad(245);
  const sun = new THREE.Vector3(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    -Math.cos(azimuth) * Math.cos(elevation)
  );
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { sunDirection: { value: sun } },
    vertexShader: `
      varying vec3 skyDirection;
      void main() {
        skyDirection = position;
        vec4 clip = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position = clip.xyww;
      }`,
    fragmentShader: `
      varying vec3 skyDirection;
      uniform vec3 sunDirection;

      float hash21(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * vec3(.1031,.1030,.0973));
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }

      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
                   mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
      }

      float wisps(vec2 p) {
        mat2 twist = mat2(.93,-.37,.37,.93);
        float value = 0.;
        float amplitude = .52;
        for(int i=0;i<5;i++) {
          value += amplitude * noise2(p);
          p = twist * p * 2.08 + vec2(13.1, 7.3);
          amplitude *= .48;
        }
        return value;
      }

      void main() {
        vec3 ray = normalize(skyDirection);
        float h = max(0.,ray.y);
        float cosine = clamp(dot(ray,sunDirection),-1.,1.);
        // Henyey–Greenstein phase. A secondary halo captures broader aerosol glow.
        float g = .82;
        float mie = (1.-g*g)/pow(1.+g*g-2.*g*cosine,1.5);
        float westernGlow = pow(max(cosine,0.),3.);
        vec3 dusk = mix(vec3(.54,.64,.76),vec3(1.04,.68,.38),westernGlow);
        vec3 blue = vec3(.072,.18,.34) * (.83 + .17*cosine*cosine);
        vec3 sky = mix(dusk,blue,1.-exp(-3.4*h));
        sky += vec3(1.,.66,.31) * (.014*mie + .07*pow(max(cosine,0.),12.));

        if(ray.y > .008) {
          // Perspective projection of a high cirrus sheet. Shearing the noise
          // produces directional filaments instead of tiled cotton-like blobs.
          vec2 plane = ray.xz / (h + .065);
          vec2 wind = mat2(.88,.475,-.475,.88) * plane;
          vec2 flow = vec2(wind.x*.68,wind.y*2.35);
          flow.y += 1.25*noise2(wind*.7+4.7) + .42*sin(wind.x*1.05);
          float highCloud = wisps(flow*2.1 + vec2(4.3,-2.7));
          float coverage = smoothstep(.44,.74,highCloud) * smoothstep(.008,.10,h);
          vec3 cloud = mix(vec3(.55,.63,.70),vec3(1.20,.87,.61), .30+.70*westernGlow);
          sky = mix(sky,cloud,.58*coverage);
          // Smooth the solar disc at sub-pixel diameters, also on narrow lenses.
          float angle = length(ray - sunDirection);
          float edge = max(.00012, fwidth(angle));
          float disc = 1.-smoothstep(.00467-edge,.00467+edge,angle);
          sky += vec3(8.,6.4,3.8) * disc * (1.-.65*coverage);
        }

        gl_FragColor = vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1,32,16),material);
  dome.frustumCulled = false;
  dome.renderOrder = 1000;
  scene.add(dome);
  return dome;
}
