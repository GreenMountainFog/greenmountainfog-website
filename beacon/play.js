'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const overlay=$('overlay'), canvas=$('screen');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const saveKey='gmf.beacon.v1',timeKey=saveKey+'.best';
  const keys=new Set(), stick=$('stick');
  let game=null,modal='',audio,sound=false,joy=null,held=null,aim=null;
  let vx=0,vy=0,roll=false,tap=false,frameTime=0,carry=0,clock=0;
  function read(key){
    try{return JSON.parse(localStorage.getItem(key))}catch{return null}
  }
  function store(key,value){
    try{
      if(value===null)localStorage.removeItem(key);
      else localStorage.setItem(key,JSON.stringify(value));
      return true;
    }catch{return false}
  }
  function time(value){return Math.floor(value/60)+':'+String(Math.floor(value%60)).padStart(2,'0')}
  function load(){
    const d=read(saveKey);
    return d&&Bay.zones[d.zone]&&d.hero&&Object.keys(Bay.hero()).every(k=>Number.isFinite(d.hero[k]))?d:null;
  }
  function title(){
    game=null;close();$('title').hidden=false;$('hud').hidden=$('pad').hidden=$('pause').hidden=true;
    $('message').textContent='';document.body.classList.remove('playing');
    $('start').innerHTML=load()?'Continue <span>▶</span>':'Start adventure <span>▶</span>';
    $('fresh').hidden=!load();
    $('record').textContent=read(timeKey)?'Fastest crossing  ·  '+time(read(timeKey)):'Beacon Bay  /  Action RPG';
  }
  // Short sound effects. Audio is opt-in.
  function effect(kind){
    if(!sound||!audio)return;
    const [start,end,length]=({slash:[430,66,.09],hit:[145,48,.08],hurt:[98,27,.2],level:[260,820,.19],
      clear:[160,990,.39],dash:[190,45,.11],cast:[290,128,.12],heal:[500,730,.12]})[kind];
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    osc.type=kind==='hit'||kind==='hurt'?'sawtooth':'triangle';
    osc.frequency.setValueAtTime(start,t);osc.frequency.exponentialRampToValueAtTime(end,t+length);
    gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+length);
  }
  $('sound').onclick=()=>{
    try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();sound=!sound}
    catch{sound=false;$('sound').disabled=true}
    $('sound').setAttribute('aria-pressed',String(sound));effect('heal');
  };
  function resetInput(){
    keys.clear();vx=vy=0;roll=tap=false;joy=held=aim=null;
    stick.firstElementChild.style.transform='';
  }
  function close(){
    modal='';refresh=true;overlay.hidden=true;resetInput();carry=0;frameTime=0;
    $('title').inert=false;$('pad').inert=false;document.body.classList.remove('modal');
  }
  function show(type,label,heading,html,buttons){
    resetInput();refresh=true;modal=type;overlay.hidden=false;overlay.scrollTop=0;
    $('title').inert=true;$('pad').inert=true;document.body.classList.add('modal');
    $('caption').textContent=label;$('heading').textContent=heading;$('details').innerHTML=html;
    $('options').replaceChildren();
    buttons.forEach(([name,fn,style=''])=>{
      const b=document.createElement('button');b.className=style;b.innerHTML=name;
      b.onclick=fn;$('options').append(b);
    });
    $('options').firstElementChild.focus({preventScroll:true});
  }
  function help(){
    if(modal&&modal!=='pause')return;
    show('help','Field guide','How to play',
      '<p>Move with the stick, arrow keys or WASD. Hold <b>Strike</b> or <b>Space</b> near enemies to swing at the closest one.</p>'+
      '<p>Red trails warn of attacks. Use <b>Dash</b> or <b>Shift</b> to dodge. Green crosses heal you.</p>'+
      '<p>Choose a skill when you level up. Clear two waves on each shore, then walk to the glowing tower. Progress saves at each shore and the boss.</p>',
      [[game?'Resume':'Back',close,'gold']]);
  }
  function begin(g){
    game=g;close();$('title').hidden=true;$('hud').hidden=$('pad').hidden=$('pause').hidden=false;
    document.body.classList.add('playing');
    if(!store(saveKey,g.checkpoint))g.note='Storage off · Progress lasts this visit';
    updateHUD();
  }
  function confirmNew(){
    show('new','New adventure','Start over?','Your current checkpoint will be replaced. Your fastest time stays saved.',
      [['Keep checkpoint',close],['Start over',()=>begin(Bay.start()),'gold']]);
  }
  $('fresh').onclick=confirmNew;
  $('start').onclick=()=>begin(Bay.start(load()));
  $('help').onclick=help;
  function pause(){
    if(modal==='pause'||modal==='help'||modal==='new'){close();return}
    if(!game||modal)return;
    const p=game.p;
    show('pause',Bay.zones[game.zone],'Paused',
      '<p>Level '+p.level+' · '+p.hp+' / '+p.max+' HP · '+game.kills+' defeated</p><p>Returning to the title keeps your last checkpoint.</p>',
      [['Resume',close,'gold'],['How to play',help],['Back to title',title]]);
  }
  $('pause').onclick=pause;
  function transition(){
    const g=game,p=g.p;
    if(g.mode==='level'){
      show('level','Level '+(p.level+1),'Choose a skill','Every upgrade also restores 20 health.',
        Bay.choices(g).map(i=>['<b>'+Bay.skills[i][0]+'</b><span>'+Bay.skills[i][1]+'</span>',()=>{
          Bay.improve(g,i);
          if(g.boss){g.checkpoint=Bay.bossSave(g);store(saveKey,g.checkpoint)}
          updateHUD();close();
        },'skill']));
    }else if(g.mode==='clear'){
      const next=Bay.next(g);
      store(saveKey,next.checkpoint);
      show('clear','Beacon '+(g.zone+1)+' of 3','The light returns',
        g.zone===0?'A second lantern flickers beyond the pines. Follow the old trail north.':'One light remains. The Hollow King waits at the end of the breakwater.',
        [['Enter '+Bay.zones[next.zone],()=>begin(next),'gold'],['Back to title',title]]);
    }else if(g.mode==='dead'){
      show('dead',g.boss?'The Hollow King':Bay.zones[g.zone],'Lost in the fog',
        'Watch for a red trail, then dash sideways. Hold Strike to keep swinging.',
        [['Retry checkpoint',()=>begin(Bay.start(g.checkpoint)),'gold'],['Back to title',title]]);
    }else if(g.mode==='win'){
      const best=read(timeKey),record=!best||g.seconds<best;
      if(record)store(timeKey,g.seconds);
      store(saveKey,null);
      show('win','All three beacons lit','Bay restored',
        '<p>The last ship finds its way home. The people of Beacon Bay light candles in their windows for their keeper.</p><p>'+g.kills+' defeated · Level '+p.level+' · '+time(g.seconds)+(record?' · Personal best':'')+'</p>',
        [['Play again',()=>begin(Bay.start()),'gold'],['Back to title',title]]);
    }
  }
  function updateHUD(){
    const g=game,p=g.p;
    $('hp').firstElementChild.style.width=p.hp/p.max*100+'%';
    $('xp').firstElementChild.style.width=p.xp/p.need*100+'%';
    const level='Lv '+p.level;
    if($('level').textContent!==level)$('level').textContent=level;
    const task=!g.mobs.length?'Reach the beacon':g.boss?'Hollow King':'Wave '+g.wave+'/2 · '+g.mobs.length+' left';
    if($('task').textContent!==task)$('task').textContent=task;
    $('dash').classList.toggle('cool',p.roll>0);
    const message=g.noteTime>0&&g.mode==='play'?g.note:'';
    if($('message').textContent!==message)$('message').textContent=message;
  }
  const playing=()=>game&&!modal&&game.mode==='play';
  window.addEventListener('keydown',e=>{
    if(modal&&e.key==='Tab'){
      const options=[...$('options').children];
      const index=options.indexOf(document.activeElement);
      e.preventDefault();
      options[(index+(e.shiftKey?-1:1)+options.length)%options.length].focus();
      return;
    }
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.code==='Escape'||e.code==='KeyP'){
      if(!e.repeat)pause();
      return;
    }
    if(!playing()||!['KeyA','KeyS','KeyD','KeyW','ArrowLeft','ArrowUp','ArrowRight','ArrowDown','Space','ShiftLeft','ShiftRight','KeyX'].includes(e.code))return;
    e.preventDefault();keys.add(e.code);
    if(!e.repeat&&e.code.startsWith('Shift'))roll=true;
    if(!e.repeat&&e.code==='Space')tap=true;
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  function blur(){resetInput();if(playing())pause()}
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
  function steer(e){
    if(e.pointerId!==joy)return;
    const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
    const mag=Math.max(28,Math.hypot(dx,dy));
    vx=dx/mag;vy=dy/mag;
    stick.firstElementChild.style.transform='translate('+vx*27+'px,'+vy*27+'px)';
  }
  function action(el,fn){
    el.oncontextmenu=e=>e.preventDefault();
    el.onpointerdown=e=>{
      if(!playing())return;
      e.preventDefault();el.setPointerCapture(e.pointerId);fn(e);
    };
  }
  action(stick,e=>{joy=e.pointerId;steer(e)});stick.onpointermove=steer;
  action($('strike'),e=>{held=e.pointerId;tap=true});
  action($('dash'),()=>roll=true);
  function mouse(e){
    const b=canvas.getBoundingClientRect();
    aim={id:e.pointerId,x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height};
  }
  action(canvas,e=>{mouse(e);tap=true});
  canvas.onpointermove=e=>{if(aim?.id===e.pointerId)mouse(e)};
  function release(e){
    if(e.pointerId===joy){joy=null;vx=vy=0;stick.firstElementChild.style.transform=''}
    if(e.pointerId===held)held=null;
    if(e.pointerId===aim?.id)aim=null;
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,release);
  function input(){
    const down=(a,b)=>Number(keys.has(a)||keys.has(b));
    let x=vx+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),y=vy+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
    if(aim&&!x&&!y){
      const p=game.p,w=canvas.width,h=canvas.height;
      const dx=aim.x*w+Bay.clamp(p.x-w/2,0,480-w)-p.x;
      const dy=aim.y*h+(h>=320?(320-h)/2:Bay.clamp(p.y-h*.56,0,320-h))-p.y;
      if(Math.hypot(dx,dy)>5){x=dx;y=dy}
    }
    const result={x,y,dash:roll,attack:tap||held!==null||!!aim||keys.has('Space')||keys.has('KeyX')};
    tap=roll=false;
    return result;
  }
  let lastDraw=-1000, refresh=true;
  new ResizeObserver(()=>refresh=true).observe(canvas);
  function frame(now){
    const elapsed=frameTime?Math.min(.1,(now-frameTime)/1000):0;
    frameTime=now;
    if(!modal)clock+=elapsed;
    if(playing()){
      carry+=elapsed;
      while(carry>=1/60&&playing()){
        const prev=game.boss;
        Bay.tick(game,input(),1/60);
        if(!prev&&game.boss&&game.mode!=='level'){
          game.checkpoint=Bay.bossSave(game);store(saveKey,game.checkpoint);
        }
        carry-=1/60;
      }
      for(const event of new Set(game.events))effect(event);
      game.events.length=0;updateHUD();
      if(game.mode!=='play')transition();
    }
    if(refresh||playing()||(!modal&&!game&&!reduced.matches&&now-lastDraw>40)){
      Art(game,clock,reduced.matches);
      refresh=false;lastDraw=now;
    }
    requestAnimationFrame(frame);
  }
  title();requestAnimationFrame(frame);
})();
