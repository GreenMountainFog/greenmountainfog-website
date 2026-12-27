'use strict';
const Art = (canvas=>{
  const ctx=canvas.getContext('2d',{alpha:false});
  const {clamp,angle,beacon}=Bay;
  let c=ctx,seed=5,cache,key;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
  function oval(x,y,w,h,col){
    for(let i=-h;i<=h;i++){
      const r=Math.round(w*Math.sqrt(1-i*i/(h*h)));
      box(x-r,y+i,2*r+1,1,col);
    }
  }
  function glow(x,y,r,col){
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
    box(x-r,y-r,r*2,r*2,grad);
  }
  function fade(y,h,colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    box(0,y,canvas.width,h,g);
  }
  function sprite(rows,palette,x,y,s=1,face=1){
    const mid=Math.floor(rows[0].length/2);
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        const color=palette[row[i]];
        if(color)box(x+(i-mid)*s*face,y+(j-rows.length)*s,s,s,color);
      }
    });
  }
  function pine(x,y,h,shade,snow){
    const colors=[['#0a182a','#112d40','#20465b','#48718a'],['#12253c','#1d4053','#306479','#89b9c6'],['#203652','#2d516a','#49728c','#8cb0c5']][shade];
    box(x-2,y-h*.65,4,h*.65,colors[0]);
    for(let j=0;j<5;j++){
      const top=y-h*(.47+j*.13),height=Math.round(h*(.32-j*.018));
      const w=h*(.25-j*.032);
      for(let k=0;k<height;k+=2){
        const t=k/height,r=Math.max(1,Math.round(w*t+rand()*1.5));
        box(x-r,top+k,2*r+1,3,colors[0]);
        if(k<height-3)box(x-r+1,top+k,r*1.45+1,2,colors[1]);
        if(k<height-4&&k>1)box(x-r+1,top+k,r*.65+1,2,colors[2]);
        if(snow&&k<height*.74&&k>1)box(x-r,top+k,1+r*.7,2,colors[3]);
      }
    }
  }
  const keeper=[
    '......kkk.......','....kkyyykk.....','...kyyyrrrkk....','..kyrroorrrk....',
    '..krrokkkkrrk...','.krroknnnnkrok..','.krrokngngkrok..','.krroknnnnkrok..',
    '..kooorrrrrok...','...krrrrrrkk....','..krkbttbbkgk...','..kgkbtgbbkak...',
    '..kakbbbbbkkk...','...kkyyyygk.....','...kbbkkbbk.....','..kkkk..kkkk....'
  ];
  const palette={k:'#101831',y:'#ffe382',r:'#d44841',o:'#913349',n:'#232540',g:'#fff5b2',b:'#246486',t:'#42b8bb',a:'#bc7355'};
  function hero(x,y,face,step,s,t){
    const bounce=Math.round(Math.sin(step)*1.5);
    oval(x,y,9*s,3*s,'#08153175');
    for(let i=0;i<12;i++)box(x-(i+4)*face*s,y+(-8+bounce+Math.round(1.6*Math.sin(i*.36+t*4)))*s,s,3*s,i<6?'#e4433a':'#ac3940');
    sprite(keeper,palette,x,y+bounce*s,s,face);
    // Guard, bright edge and pommel.
    for(let i=0;i<9;i++){
      box(x+(8+i*.55)*face*s,y+(-6-i+bounce)*s,2*s,2*s,'#113353');
      box(x+(8+i*.55)*face*s,y+(-7-i+bounce)*s,s,2*s,'#eafff6');
    }
    box(x+(face>0?6:-10)*s,y+(-7+bounce)*s,5*s,s,'#ffd374');
  }
  function tower(x,y,s,lit){
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);
    const ink='#18223c';
    box(-17,-5,34,6,ink);
    for(let j=0;j<54;j++){
      const r=10+Math.floor(j/10);
      const red=j>15&&j<29;
      box(-r,-56+j,r*2,1,ink);
      box(-r+2,-56+j,r*2-4,1,red?'#b53b45':'#93b5cf');
      box(-r+2,-56+j,r+1,1,red?'#f2614d':'#fff1ce');
    }
    box(-4,-15,8,14,ink);box(-3,-13,5,11,'#723848');box(-4,-37,4,7,ink);
    box(-3,-36,2,5,lit?'#ffdf70':'#49607b');
    box(-15,-59,30,4,ink);box(-10,-74,20,15,ink);
    box(-8,-72,16,11,lit?'#ffaf44':'#42637c');
    box(-6,-71,10,8,lit?'#fffaca':'#5a8492');
    for(let i=-15;i<=15;i+=5)box(i,-64,1,6,ink);
    box(-15,-64,31,1,ink);box(-13,-76,26,3,ink);
    for(let i=0;i<9;i++){box(-12+i,-77-i,24-i*2,1,'#8f3144');box(-12+i,-77-i,11-i,1,'#ec5c43')}
    box(-1,-93,2,9,ink);box(-1,-92,10,4,'#f65c4f');
    c.restore();
    if(lit)glow(x,y-67*s,39*s,'#ffc35aab');
  }
  function cabin(x,y){
    box(x-20,y-22,40,23,'#14223a');box(x-18,y-20,36,19,'#8d5752');
    for(let i=0;i<18;i+=4)box(x-18,y-i-2,36,1,'#603951');
    box(x+8,y-37,6,14,'#50344a');
    for(let i=0;i<16;i++){
      box(x-23+i,y-21-i,46-i*2,2,i<3?'#122137':'#733146');
      box(x-23+i,y-24-i,46-i*2,2,'#cce0df');
    }
    for(let j of [-13,7]){
      box(x+j-1,y-15,9,10,'#351f36');box(x+j,y-14,7,8,'#ffd073');
      box(x+j+3,y-14,1,8,'#653548');box(x+j,y-11,7,1,'#653548');
      glow(x+j+3,y-11,18,'#ff9c4b80');
    }
    box(x-4,y-14,8,14,'#341f35');
  }
  function landscape(w,h){
    seed=877;const mobile=w/h<1.12, horizon=Math.floor(h*(mobile?.59:.58));
    const mx=Math.floor(w*(mobile?.76:.69)),my=Math.floor(h*(mobile?.24:.23));
    fade(0,horizon,['#0a193e','#233d74','#695b99','#cb7298','#ffb174']);
    for(let i=0;i<190;i++){
      const x=rand()*w,y=rand()*horizon*.8;
      box(x,y,1,1,i%3?'#e2e9fb9c':'#fffbc9');
      if(i%13===0){box(x-1,y,3,1,'#fff8cb');box(x,y-2,1,5,'#fff8cb')}
    }
    glow(mx,my,90,'#ffd78199');
    oval(mx,my,25,25,'#fff6c5');
    oval(mx-7,my+5,4,3,'#ffe8ad');oval(mx+8,my-11,5,4,'#ffebb3');
    for(let i=0;i<24;i++){
      const x=rand()*w,y=horizon*(.48+rand()*.44);
      for(let j=0;j<4;j++)box(x+rand()*34,y+rand()*6,rand()*54+4,2,'#ffb8a33a');
    }
    for(let layer=0;layer<3;layer++){
      let jitter=0;
      for(let x=0;x<w;x+=2){
        jitter=clamp(jitter+rand()*3-1.5,-5,5);
        const m=Math.abs(Math.sin(x*.015+layer*2))*.6+Math.abs(Math.cos(x*.039+layer))*.24;
        const y=horizon-(.37-layer*.095)*horizon*m-jitter-5;
        box(x,y,2,horizon-y,['#795589','#414879','#203966'][layer]);
        if(layer===2&&rand()<.48)box(x,y-rand()*5,2,6,'#203966');
      }
    }
    fade(horizon,h-horizon,['#57799d','#25456c','#122946','#091830']);
    for(let i=0;i<750;i++){
      const y=rand()*(h-horizon),x=rand()*w;
      box(x,horizon+y,rand()*13+1,1,Math.abs(x-mx)<rand()*(35+y*.45)?'#ffcf8fbb':i%2?'#95c4e338':'#14274955');
    }
    const tx=Math.floor(w*(mobile?.81:.84)),ty=horizon+19;
    oval(tx,ty+3,Math.round(w*.18),10,'#122138');
    for(let i=0;i<19;i++)pine(tx+13+rand()*w*.18,ty,rand()*42+11,0,false);
    tower(tx,ty-3,mobile?.85:1.1,true);
    for(let i=0;i<28;i++)pine(rand()*w*.32,horizon+33,rand()*65+18,0,false);
    const fx=Math.floor(w*.65),fy=Math.floor(h*.88);
    for(let x=0;x<w;x+=2){
      const y=fy-6+Math.sin(x*.045)*4+rand()*3+Math.max(0,x-fx)*.21;
      box(x,y,2,h-y,'#0b172b');box(x,y,2,3,'#5b8f9f');
      if(rand()<.6)box(x,y+3,2,rand()*7,'#24405a');
    }
    if(mobile){
      // A rocky overlook keeps the keeper clear of the phone's title controls.
      const ledge=Math.round(h*.61);
      for(let x=0;x<Math.floor(w*.46);x+=2){
        const y=ledge+Math.round(Math.sin(x*.07)*2);
        box(x,y,2,4+Math.max(0,w*.46-x)*.22,'#112338');
        box(x,y,2,2,'#7ab4ba');
      }
    }
    for(let i=0;i<11;i++)pine(w-rand()*w*.14,h,rand()*h*.22+h*.14,0,false);
    for(let i=0;i<13;i++)pine(rand()*w*.24,h,rand()*h*.31+h*.2,0,false);
  }
  function terrain(zone){
    seed=315+zone;
    const ground=['#597e8b','#356766','#535579'][zone];
    box(0,0,480,320,'#193453');
    for(let i=0;i<900;i++)box(rand()*480,rand()*320,rand()*11+2,1,i%2?'#486994':'#294c6a');
    for(let x=20;x<460;x+=4){
      const y=297+Math.sin(x*.12)*2+rand()*4;
      box(x,42,4,y-29,'#16273e');box(x,y,4,rand()*11,'#2d3b56');
      box(x,42,4,y-42,ground);box(x,y-2,4,2,'#9fc7cc');
    }
    for(let i=0;i<600;i++){
      const x=rand()*439+20,y=rand()*249+45;
      box(x,y,rand()*14+1,rand()*5+1,i%2?'#07173517':'#c0fcff13');
    }
    for(let i=0;i<400;i++){
      const x=rand()*426+26,y=rand()*235+52;
      box(x,y,3,1,'#1d3a5355');
      if(i%3===0){box(x,y-2,1,2,'#b4e8db88');box(x+2,y-3,1,3,'#172e4988')}
    }
    for(let i=0;i<145;i++){
      const y=rand()*201+78,x=233+Math.sin(y*.034)*8+(rand()-.5)*35;
      box(x,y,9,6,'#29395460');box(x,y,8,4,'#9bafb975');
    }
    for(let y=0;y<4;y++)for(let x=0;x<36;x++)pine(x*14+rand()*6,14+y*12,rand()*46+25,y<2?2:1,zone===0);
    for(let i=0;i<10;i++){
      for(const x of [8,472])pine(x+rand()*10-5,53+i*27,rand()*29+40,0,zone===0);
    }
    for(const x of [30,450,78,402])pine(x,338,44+rand()*22,0,true);
    if(zone===0){cabin(119,56);cabin(365,49)}
    if(zone===1){for(const x of [68,101,142,352,412])pine(x,58,72,0,true)}
    if(zone===2){for(const x of [82,120,360,398]){
      box(x,18,14,41,'#20223e');box(x+1,19,6,38,'#665b81');box(x-2,18,18,6,'#373653');box(x+5,28,3,15,'#f67bcf');glow(x+6,36,16,'#e942a586')
    }}
    for(const x of [46,434])for(const y of [112,259]){
      box(x-2,y-12,5,13,'#192338');box(x-4,y-14,9,5,'#664135');box(x-2,y-18,5,6,'#ffba55');
      box(x-1,y-16,3,4,'#fff2aa');glow(x,y-15,25,'#ffa842ad');
    }
    oval(240,76,23,7,'#1a3345');oval(240,73,22,6,'#88a4a7');
    tower(240,74,.72,false);
  }
  const imp=[
    '.k.........k.','.kk..kkk..kk.','.kpkpppppkpk.','..kpvvvvvpk..',
    '.kpvkkvkkvpk.','.kvkgykygkvk.','.kvkkkkkkkvk.','kpkvvrrrvvkkk',
    'kkkpvvvvvpkkk','..kkkkkkkkk..','..kk.....kk..'
  ];
  const shade=[
    '.....kkk.....','....kggvk....','...kgvvvpk...','..kcvvvvppk..',
    '.kcvkkkkkvpk.','.kvkyykyykvk.','..kkkkkkkkk..','..kcvvyvvpk..',
    '.kcpvkykvvpk.','kcprkvgvkrvpk','kkkpkvvvkppkk','..kppvvvppk..',
    '.kpvpkvkpvpk.','.kkk..k..kkk.'
  ];
  const king=[
    '.g.............g.','.yg..g.....g..gy.','..yg.g..y..g.gy..',
    '...yyy.gyg.yyy...','....kyyyyyyyk....','...krryyyyyrrk...',
    '..krvvrrrrrvvrk..','..kvkkkkkkkkkvk..','...kkggkkkggkk...',
    '.kkkkyykkkyykkkk.','krrvkkkkkkkkkvrrk','krvppvvryrvvppvrk',
    'kkkpppvygyvpppkkk','kgkpkpvygyvpkpkgk','kkkpkppvyvppkpkkk',
    '..kpkppvvvppkpk..','.krvppvpppvppvrk.','krrpkkpkkkpkkprrk'
  ];
  const monsters={imp,shade,king};
  const colors={k:'#130f2d',v:'#5f3b91',p:'#352351',y:'#ffad56',g:'#fffdb0',r:'#da436a',c:'#ca8fff'};
  function monster(m,t){
    const x=Math.round(m.x),y=Math.round(m.y),big=m.kind==='king',s=big?2:1.5;
    const bop=Math.round(Math.sin(t*5+m.phase)*2);
    oval(x,y,m.r,4,'#10153372');
    if(m.wind>0){
      const len=big?96:m.kind==='shade'?133:43;
      for(let i=0;i<len;i+=5)box(x+i*Math.cos(m.dir),y+i*Math.sin(m.dir),4,2,'#ff7891');
      glow(x,y-10,22,'#ff5e44da');
    }
    sprite(monsters[m.kind],m.hit>0?{...colors,p:'#f3909b',v:'#fff1c5',r:'#ffffdc'}:colors,x,y+bop,s);
    if(m.hp<m.max&&!big){
      box(x-10,y-27,20,3,'#0c1530');box(x-9,y-26,18*m.hp/m.max,1,'#ff8d88');
    }
    if(big&&m.salvo<.5)glow(x,y-18,24,'#ff579597');
  }
  function pointer(p,target,cam,w,h,color){
    const a=angle(p,target),x=clamp(target.x,cam.x+14,cam.x+w-14),y=clamp(target.y,cam.y+38,cam.y+h-23);
    if(x===target.x&&y===target.y)return;
    c.save();c.translate(x,y);c.rotate(a);c.fillStyle=color;
    c.beginPath();c.moveTo(6,0);c.lineTo(-4,-5);c.lineTo(-2,0);c.lineTo(-4,5);c.fill();c.restore();
  }
  function paint(g,t,reduced){
    const intro=!g;
    const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    const w=intro?Math.round(clamp(320*ratio,248,720)):Math.round(clamp(320*ratio,260,480));
    const h=Math.round(w/ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;ctx.imageSmoothingEnabled=false}
    const id=intro?'title'+w+'x'+h:'zone'+g.zone;
    if(key!==id){
      key=id;cache=document.createElement('canvas');
      cache.width=intro?w:480;cache.height=intro?h:320;
      c=cache.getContext('2d');
      if(intro)landscape(w,h);else terrain(g.zone);
      c=ctx;
    }
    if(intro){
      c.drawImage(cache,0,0);
      const mobile=ratio<1.12;
      const fx=Math.floor(w*(mobile?.34:.65)),fy=mobile?Math.round(h*.61):Math.floor(h*.88)-7;
      hero(fx,fy,1,0,2,reduced?0:t);
      glow(fx-15,fy-20,27,'#ffc54e50');
    }else{
      const p=g.p;
      const cam={x:Math.round(clamp(p.x-w/2,0,Math.max(0,480-w))),y:h>=320?Math.round((320-h)/2):Math.round(clamp(p.y-h*.56,0,320-h))};
      box(0,0,w,h,'#183451');
      c.save();c.translate(-cam.x,-cam.y);
      if(!reduced&&g.shake>0)c.translate(Math.round(Math.sin(t*120)*2),0);
      c.drawImage(cache,0,0);
      if(!g.mobs.length){
        tower(240,74,.72,true);glow(240,77,40,'#ffdd76ab');
        c.strokeStyle='#ffed97';c.lineWidth=2;c.beginPath();c.ellipse(240,75,27+Math.sin(t*5)*2,11,0,0,7);c.stroke();
        pointer(p,beacon,cam,w,h,'#ffe573');
      }
      for(const d of g.drops){
        glow(d.x,d.y,14,'#5ef9abbb');box(d.x-5,d.y-6,11,4,'#b3ffd6');box(d.x-2,d.y-10,5,12,'#b3ffd6');
      }
      for(const m of g.mobs){monster(m,t);pointer(p,m,cam,w,h,'#ffc4c6')}
      for(const s of g.shots){
        glow(s.x,s.y-6,11,s.friendly?'#65edffee':'#fe3ea5ff');
        oval(s.x,s.y-6,4,4,s.friendly?'#6cfff1':'#ef4a92');box(s.x-2,s.y-8,4,4,'#fff6cb');
      }
      const x=Math.round(p.x),y=Math.round(p.y);
      glow(x,y-8,24,'#ffe19254');
      if(p.inv>0&&!reduced)c.globalAlpha=.72+.25*Math.sin(t*32);
      hero(x,y,p.face,p.step,1.6,t);c.globalAlpha=1;
      if(p.swing>0){
        const f=1-p.swing/.19;
        c.save();c.translate(x,y-7);c.rotate(p.aim);
        c.strokeStyle='#ffdc68ac';c.lineWidth=8;
        c.beginPath();c.arc(0,0,p.reach-5,-1.75+f*.9,-.25+f*2.05);c.stroke();
        c.strokeStyle='#fff6d1';c.lineWidth=3;
        c.beginPath();c.arc(0,0,p.reach,-1.75+f*.9,-.25+f*2.05);c.stroke();
        c.restore();
      }
      if(p.roll>0){box(x-9,y+4,18,2,'#182841');box(x-9,y+4,18*(1-p.roll/1.1),2,'#9af4ec')}
      for(const q of g.particles)box(q.x,q.y,2,2,q.color);
      c.restore();
      const boss=g.mobs.find(m=>m.kind==='king');
      if(boss){
        const bx=Math.round(w/2)-68,by=h-16;
        box(bx-2,by-2,140,9,'#17152b');box(bx,by,136,5,'#532e57');box(bx,by,136*boss.hp/boss.max,5,'#ff7599');
      }
    }
    if(!reduced){
      for(let i=1;i<65;i++){
        const x=(i*89+Math.sin(t+i)*5+w)%w,y=(i*49+t*(5+i%7))%h;
        box(x,y,i%6?1:2,1,'#f5fbff99');
      }
    }
  }
  return paint;
})(document.getElementById('screen'));
