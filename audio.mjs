export function flightAudio(button) {
  let context, master, engine, wind, filter, pan, nextBeat=0, beat=0;
  let enabled=false;
  let lastShot=-1;
  const gain = (value,target) => {
    const node=context.createGain();
    node.gain.value=value;
    node.connect(target);
    return node;
  };

  function start() {
    context=new AudioContext();
    master=gain(0,context.destination);
    const buffer=context.createBuffer(1,context.sampleRate*3,context.sampleRate);
    const data=buffer.getChannelData(0);
    let low=0;
    for (let i=0;i<data.length;i++) {
      const white=Math.random()*2-1;
      low=.982*low+.018*white;
      data[i]=low*3.5+white*.16;
    }
    const source=context.createBufferSource();
    source.buffer=buffer;
    source.loop=true;
    filter=context.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=280;
    source.connect(filter);
    engine=gain(.25,master);
    pan=context.createStereoPanner();
    filter.connect(pan).connect(engine);
    const air=context.createBiquadFilter();
    air.type='bandpass';
    air.frequency.value=780;
    air.Q.value=.55;
    source.connect(air);
    wind=gain(.07,master);
    air.connect(wind);
    source.start();
  }
  button.onclick=async () => {
    try {
      if (!context) start();
      await context.resume();
      enabled=!enabled;
      button.setAttribute('aria-pressed',String(enabled));
      button.textContent=enabled?'Mute sound':'Enable sound';
      if (enabled) nextBeat=context.currentTime;
      else master.gain.setTargetAtTime(0,context.currentTime,.08);
    } catch {
      button.textContent='Sound unavailable';
    }
  };
  const notes=[48,55,60,63,46,53,58,62,43,50,55,58,46,53,58,65];
  return ({paused,boost,bank,intro,movie,sonic}) => {
    if (!enabled) return;
    const now=context.currentTime;
    master.gain.setTargetAtTime(paused||document.hidden?0:.54,now,.1);
    if (paused||document.hidden) {
      nextBeat=now;
      return;
    }
    engine.gain.setTargetAtTime(.17+boost*.31,now,.16);
    wind.gain.setTargetAtTime(.038+Math.abs(bank)*.07+boost*.055,now,.18);
    filter.frequency.setTargetAtTime(220+boost*790+Math.abs(bank)*160,now,.14);
    pan.pan.setTargetAtTime(bank*.55,now,.15);
    if(sonic){
      const hit=context.createOscillator(), voice=gain(.18,master);
      hit.frequency.setValueAtTime(88,now);hit.frequency.exponentialRampToValueAtTime(26,now+.45);
      hit.connect(voice);voice.gain.exponentialRampToValueAtTime(.001,now+.5);
      hit.start(now);hit.stop(now+.52);hit.onended=()=>voice.disconnect();
    }
    if(!movie) lastShot=-1;
    else if(movie.index!==lastShot){
      lastShot=movie.index;
      if(movie.cue){
        const alert=movie.cue==='alert';
        const hit=context.createOscillator();
        const voice=gain(0,master);
        hit.type=alert?'sine':'triangle';
        hit.frequency.setValueAtTime(alert?850:112,now);
        hit.frequency.exponentialRampToValueAtTime(alert?740:37,now+.38);
        hit.connect(voice);
        voice.gain.linearRampToValueAtTime(alert?.085:.18,now+.035);
        voice.gain.exponentialRampToValueAtTime(.0004,now+.64);
        hit.start(now);
        hit.stop(now+.67);
        hit.onended=()=>voice.disconnect();
      }
    }
    if (now<nextBeat) return;
    nextBeat=now+(intro?.39:.60);
    const note=notes[beat++%notes.length];
    for (const [offset,level,type] of [[0,.065,'triangle'],[-12,.025,'sine']]) {
      const oscillator=context.createOscillator();
      oscillator.type=type;
      oscillator.frequency.value=440*2**((note+offset-69)/12);
      const voice=gain(0,master);
      oscillator.connect(voice);
      voice.gain.linearRampToValueAtTime(level,now+.16);
      voice.gain.exponentialRampToValueAtTime(.0004,now+1.4);
      oscillator.start(now);
      oscillator.stop(now+1.45);
      oscillator.onended=()=>voice.disconnect();
    }
  };
}
