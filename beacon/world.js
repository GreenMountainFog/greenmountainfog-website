'use strict';
// Combat runs at 60 ticks/second, independent of display refresh rate.
const Bay = (() => {
  const zones = ['Frostwake Landing','Whisper Pines','Beacon Head'];
  const bounds = {left:34,right:446,top:60,bottom:290};
  const beacon = {x:240,y:74};
  const skills = [
    ['Ember blade','Deal 8 more damage per strike.'],
    ['North wind','Swing 20% faster and extend your reach.'],
    ['Ironheart','Add 35 maximum health and heal fully.'],
    ['Starfire','Fire a bolt with every sword swing.'],
    ['Lifebloom','Heal 6 per kill and 2 per hit on the king.']
  ];
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
  const advance=(p,a,d)=>{p.x+=Math.cos(a)*d;p.y+=Math.sin(a)*d};
  function contain(p){
    p.x=clamp(p.x,bounds.left,bounds.right);
    p.y=clamp(p.y,bounds.top,bounds.bottom);
  }
  const hero=()=>({hp:100,max:100,power:18,delay:.39,reach:43,level:1,xp:0,need:4,drain:0,bolt:0});
  function summon(kind,x,y,index,zone){
    const boss=kind==='king', witch=kind==='shade';
    const hp=boss?725:witch?40+zone*8:32+zone*10;
    return {kind,x,y,hp,max:hp,r:boss?18:10,hit:0,dir:0,wind:0,rush:0,
      cool:.9+index*.28,wait:boss?0:.4+index*.4,phase:index*.9,salvo:boss?2:0};
  }
  function start(data){
    const zone=data?.zone??0;
    const p={...(data?.hero||hero()),x:240,y:246,dir:-Math.PI/2,face:1,inv:0,dash:0,roll:0,attack:0,swing:0,step:0};
    const checkpoint={zone,hero:{},boss:!!data?.boss,kills:data?.kills||0,seconds:data?.seconds||0};
    for(const k of Object.keys(hero()))checkpoint.hero[k]=p[k];
    const places=[[148,168],[328,145],[95,87],[400,199],[66,234],[360,72],[200,106],[419,100],[140,268]];
    const mobs=places.slice(0,[6,8,9][zone]).map(([x,y],i)=>summon(i===3||(zone>0&&i===2)||(zone===2&&i===7)?'shade':'imp',x,y,i,zone));
    if(data?.boss){
      mobs.splice(0,mobs.length,summon('king',240,107,0,2));
      p.inv=1.4;
    }
    return {zone,p,mobs,checkpoint,particles:[],drops:[],shots:[],events:[],mode:'play',
      kills:checkpoint.kills,seconds:checkpoint.seconds,time:0,wave:data?.boss?2:1,boss:!!data?.boss,
      note:data?.boss?"The Hollow King":zones[zone],noteTime:2.1,shake:0};
  }
  function notify(g,str){g.note=str;g.noteTime=2.2}
  function burst(g,p,color,count=8){
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2,v=15+Math.random()*50;
      g.particles.push({x:p.x,y:p.y-7,vx:Math.cos(a)*v,vy:Math.sin(a)*v-15,life:.14+Math.random()*.31,color});
    }
  }
  function shoot(g,p,a,speed,friendly=0){
    g.shots.push({x:p.x,y:p.y,a,speed,friendly,life:3.8});
  }
  function hurt(g,n,from){
    const p=g.p;
    if(p.inv>0)return;
    p.hp=Math.max(0,p.hp-n);
    p.inv=.82;g.shake=.16;
    g.events.push('hurt');burst(g,p,'#ff716e');
    advance(p,angle(from,p),8);contain(p);
    if(p.hp===0)g.mode='dead';
  }
  function hit(g,m,n,a){
    if(m.hp<=0)return;
    m.hp-=n;m.hit=.115;
    advance(m,a,m.kind==='king'?1:7);contain(m);
    burst(g,m,'#ffdc81',4);
    g.events.push('hit');
    if(m.kind==='king'&&g.p.drain)g.p.hp=Math.min(g.p.max,g.p.hp+g.p.drain/3);
    if(m.hp<=0){
      g.kills++;
      const p=g.p;
      p.hp=Math.min(p.max,p.hp+p.drain);
      if(m.kind!=='king')p.xp++;
      if(g.kills%3===0)g.drops.push({x:m.x,y:m.y});
      burst(g,m,'#8fffea',16);
    }
  }
  function choices(g){
    const wishlist=[[0,1,2],[3,4,0],[1,2,3],[0,4,1],[3,2,0]];
    return wishlist[(g.p.level-1)%wishlist.length];
  }
  function improve(g,i){
    if(g.mode!=='level'||!choices(g).includes(i))return;
    const p=g.p;
    p.xp-=p.need;p.level++;p.need=[4,8,9,12,13,20][p.level-1]||8;
    if(i===0)p.power+=8;
    if(i===1){p.delay*=.8;p.reach+=6}
    if(i===2){p.max+=35;p.hp=p.max}
    if(i===3)p.bolt+=14;
    if(i===4)p.drain+=6;
    p.hp=Math.min(p.max,p.hp+20);p.inv=1.1;
    g.mode='play';notify(g,skills[i][0]+'  ·  Level '+p.level);
  }
  function nearest(g){
    let target=null;
    for(const m of g.mobs)if(m.hp>0&&(!target||dist(m,g.p)<dist(target,g.p)))target=m;
    return target;
  }
  function tick(g,input,dt){
    if(g.mode!=='play')return;
    const p=g.p;
    g.time+=dt;g.seconds+=dt;g.noteTime-=dt;g.shake-=dt;
    for(const k of ['attack','inv','dash','roll','swing'])p[k]-=dt;
    const moving=Math.hypot(input.x,input.y)>.12;
    if(moving&&p.dash<=0){
      p.dir=Math.atan2(input.y,input.x);
      if(Math.abs(input.x)>.1)p.face=Math.sign(input.x);
    }
    if(input.dash&&p.roll<=0){
      p.roll=1.1;p.inv=Math.max(p.inv,.31);p.dash=.16;g.events.push('dash');
    }
    if(p.dash>0){advance(p,p.dir,dt*340);burst(g,p,'#83fff6',2)}
    else if(moving){advance(p,p.dir,dt*95);p.step+=dt*15}
    else p.step=0;
    contain(p);
    if(input.attack&&p.attack<=0&&p.dash<=0){
      p.attack=p.delay;p.swing=.19;
      const target=nearest(g);
      p.aim=target?angle(p,target):p.dir;
      p.face=Math.cos(p.aim)>=0?1:-1;
      g.events.push('slash');
      for(const m of g.mobs){
        const a=angle(p,m);
        if(dist(p,m)<p.reach+m.r&&(Math.cos(a-p.aim)>-.2||dist(p,m)<20))hit(g,m,p.power,a);
      }
      if(p.bolt)shoot(g,p,p.aim,240,p.bolt);
    }
    for(const m of g.mobs){
      if(m.hp<=0)continue;
      m.hit-=dt;m.wait-=dt;m.cool-=dt;
      if(m.wait>0)continue;
      const d=dist(p,m),to=angle(m,p);
      const king=m.kind==='king',shade=m.kind==='shade',frenzy=king&&m.hp<m.max*.48;
      if(king){
        m.salvo-=dt;
        if(m.salvo<=0){
          const count=frenzy?14:10;
          for(let i=0;i<count;i++)shoot(g,m,to+Math.PI*2*i/count,77);
          m.salvo=frenzy?1.65:2.35;g.events.push('cast');
        }
      }
      if(m.wind>0){
        m.wind-=dt;
        if(m.wind<=0){
          if(shade){
            shoot(g,m,m.dir,89+g.zone*6);g.events.push('cast');
            m.cool=2.3;
          }else{
            m.rush=king?.36:.22;m.cool=king?1.8:1.45;
          }
        }
      }else if(m.rush>0){
        m.rush-=dt;advance(m,m.dir,dt*(king?275:195));
      }else if(m.cool<=0&&d<(king?124:shade?172:62)){
        m.dir=to;m.wind=king?.61:.44;
      }else if(d>(shade?105:17)){
        advance(m,to,dt*(king?(frenzy?57:40):shade?29:30+g.zone*5));
      }else if(shade&&d<65)advance(m,to,-dt*18);
      for(const other of g.mobs){
        if(m===other||other.hp<=0)continue;
        const gap=m.r+other.r-dist(m,other);
        if(gap>0&&!king)advance(m,angle(other,m),gap*.35);
      }
      contain(m);
      if(dist(p,m)<m.r+7)hurt(g,king?21:11+g.zone,m);
    }
    for(const shot of g.shots){
      shot.life-=dt;advance(shot,shot.a,dt*shot.speed);
      if(shot.friendly){
        const target=g.mobs.find(m=>m.hp>0&&dist(m,shot)<m.r+5);
        if(target){hit(g,target,shot.friendly,shot.a);shot.life=0}
      }else if(dist(p,shot)<12){hurt(g,13,shot);shot.life=0}
    }
    g.shots=g.shots.filter(s=>s.life>0&&s.x>0&&s.x<480&&s.y>0&&s.y<320);
    g.mobs=g.mobs.filter(m=>m.hp>0);
    g.particles=g.particles.filter(f=>{
      f.x+=dt*f.vx;f.y+=dt*f.vy;f.vy+=dt*75;f.life-=dt;return f.life>0;
    });
    if(g.mode==='dead')return;
    g.drops=g.drops.filter(d=>{
      if(dist(p,d)>20||p.hp===p.max)return true;
      p.hp=Math.min(p.max,p.hp+25);g.events.push('heal');burst(g,p,'#90ffd3');return false;
    });
    if(!g.mobs.length&&g.wave===1){
      g.shots=[];g.wave++;p.hp=Math.min(p.max,p.hp+30);p.inv=1.8;
      const edge=[[58,80],[423,268],[80,258],[400,66],[246,96],[251,273],[47,157],[438,166],[126,100],[351,225]];
      const spawn=edge.sort(([x,y],[u,v])=>dist({x:u,y:v},p)-dist({x,y},p));
      for(const [i,[x,y]] of spawn.slice(0,[6,8,9][g.zone]).entries()){
        const foe=summon(i%4===1?'shade':'imp',x,y,i,g.zone);
        foe.hp=foe.max+=10;
        g.mobs.push(foe);
      }
      notify(g,'Second wave  ·  +30 health');
    }
    if(!g.mobs.length&&g.zone===2&&!g.boss){
      g.boss=true;g.shots=[];p.hp=p.max;p.inv=1.4;
      g.mobs.push(summon('king',240,p.y<150?233:107,0,2));
      notify(g,'The Hollow King  ·  Health restored');
    }
    if(!g.mobs.length)g.shots=[];
    if(p.xp>=p.need){g.mode='level';g.events.push('level');return}
    if(!g.mobs.length&&dist(p,beacon)<34){
      g.mode=g.zone===2?'win':'clear';g.events.push('clear');
    }
  }
  function bossSave(g){
    const stats={};
    for(const k of Object.keys(hero()))stats[k]=g.p[k];
    stats.hp=stats.max;
    return {hero:stats,zone:2,boss:true,kills:g.kills,seconds:g.seconds};
  }
  function next(g){
    if(g.mode!=='clear')return g;
    const stats={};
    for(const k of Object.keys(hero()))stats[k]=g.p[k];
    stats.hp=stats.max;
    return start({zone:g.zone+1,hero:stats,kills:g.kills,seconds:g.seconds});
  }
  return {start,tick,bossSave,nearest,skills,improve,choices,next,beacon,bounds,zones,hero,clamp,dist,angle};
})();
if(typeof module!=='undefined')module.exports=Bay;
