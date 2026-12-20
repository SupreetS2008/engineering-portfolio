// East, south and altitude use kilometres. Altitude zero is 1,950 m MSL.
// World rigs follow the suite's camera anchors. Mounted rigs follow a scenic
// route because the package contains no baked aircraft transform tracks.
const rigs = [
  // lens, east, south, altitude MSL, yaw (clockwise from north), tilt, roll
  [24, 1.2, .35, 4.877, -95, -8, 6],
  [12, 4.7, .1, 3.72, 96, -7, 2],
  [50, .95, -.42, 4.420, -135, -5, 0],
  [15, 3.3, -2.6, 3.34, -71, -12, 12],
  [75, 3.85, -1.89, 2.24, -145, 4, -8],
  [14, 2.7, -.4, 3.45, -110, -6, 0],
  [300, -3.40784, -5.7008, 2.757, -42, 14, 0],
  [85, 4.2, -2.1, 3.32, -92, -3, 0],
  [35, 5.65, -2.38, 2.5908, -60, 2, 0],
  [24, 5.81866, -2.5268, 3.048, 0, -90, 0],
  [28, 6.1, -2.2, 3.13, 145, -5, 0],
  [35, 6.4, -2.1, 3.2, -135, 8, 8]
];
const mounted = new Set([1,3,5,7,10]);
const rad = Math.PI/180;
export function setCineCamera(camera,shot,time,groundHeight) {
  const i=shot.index, t=shot.local, u=shot.progress;
  const [lens,x,z,altitude,yaw,tilt,roll]=rigs[i];
  const fixed=i===6;
  const attached=mounted.has(i);
  const response=attached||fixed?t:Math.max(0,t-.15*(1-Math.exp(-t/.15)));
  const sweep=fixed?0:Math.sin(Math.PI*u);
  const travel=(fixed?0:attached?.26:.14)*t;
  const east=x+Math.sin(yaw*rad)*travel;
  const south=z-Math.cos(yaw*rad)*travel;
  const lift=i===11?u*u*.83:i===3?-u*.62:0;
  const y=Math.max(altitude-1.95+lift,groundHeight(east,south)+.055);
  camera.position.set(east,y,south);
  const vibration=fixed?0:attached?.0018*Math.sin(t*76):.0028*Math.sin(response*3.1);
  const heading=yaw*rad+vibration+(i===2?.13:i===8?-.21:.018)*Math.sin(response*.78);
  const elevation=(tilt+(i===11?20*u:i===3?-15*sweep:0))*rad+vibration*.7;
  camera.rotation.order='YXZ';
  camera.rotation.set(elevation,-heading,-roll*rad+(i===3?.68:i===4?-.10:.025)*sweep+vibration,'YXZ');
  // Match the visible 36.2 x 15.15 mm gate even when the film is letterboxed.
  const gateAspect=36.2/15.15;
  const scopeAspect=Math.min(camera.aspect,gateAspect);
  camera.fov=2*Math.atan(36.2/(2*lens*scopeAspect))/rad;
}
