/* ===== GreenMountainFog - The Journey =====
   SNES 16-bit style JRPG built with Phaser 3
   All graphics generated programmatically - Dragon Quest / DBZ Butouden quality */

const lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
let lean=false;
const TILE = 16;
const MAP_W = 30, MAP_H = 30;
const GAME_W = 384, GAME_H = 256;
const SPEED = 90;
const CHAR_W = 16, CHAR_H = 24; // Character sprite size (taller than tile)

// SNES Color Palette - richer with multiple shading tones
const C = {
  // Grass
  grass1: 0x79ac68, grass2: 0x73a564, grass3: 0x92bc70, grassDk: 0x578e58,
  // Path
  path1: 0xdab077, path2: 0xd0a36b, pathDk: 0xb68d64, pathLt: 0xe9c48c,
  // Trees
  trunk1: 0x6b4020, trunk2: 0x583018, trunkLt: 0x7d5030,
  leaf1: 0x247052, leaf2: 0x38865a, leaf3: 0x185046, leafLt: 0x73b463,
  // Houses
  wall1: 0xa06030, wall2: 0x8b5028, wallLt: 0xb87040, wallLine: 0x704020,
  roof1: 0xc84030, roof2: 0xa83028, roofLt: 0xe05848, roofLine: 0x882020,
  door1: 0x704020, door2: 0x583010, doorKnob: 0xe0c040,
  window1: 0x50a0e0, window2: 0x3888c8, windowFrame: 0x806030,
  // Water
  water1: 0x3090d0, water2: 0x2878b8, waterLt: 0x58b0e8, waterDk: 0x2068a0,
  // Rock
  rock1: 0x909898, rock2: 0x787878, rockLt: 0xa8b0b0, rockDk: 0x606868,
  // Character - elf hero
  skin1: 0xf0c088, skin2: 0xe0a868, skinLt: 0xf8d8a8,
  tunic1: 0x30a058, tunic2: 0x208848, tunicLt: 0x48c070, tunicDk: 0x187038,
  hair1: 0xd0a040, hair2: 0xb88830, hairLt: 0xe0b850,
  hat1: 0x208848, hat2: 0x187038, hatLt: 0x30a058,
  boot1: 0x704828, boot2: 0x583818,
  belt: 0x906828,
  // Items
  swordBlade: 0xd0d8e0, swordEdge: 0xa0a8b0, swordGuard: 0xe0c040, swordHilt: 0x704020,
  shieldFace: 0x3870b0, shieldRim: 0xe0c040, shieldEmb: 0xf0e060,
  mapPaper: 0xf0e0c0, mapInk: 0x884020,
  // Professor
  profRobe1: 0x6050a8, profRobe2: 0x484090, profRobeLt: 0x7868c0,
  profHair: 0xd0d0d8, profSkin: 0xf0c888,
  // Enemy
  enemy1: 0x609028, enemy2: 0x507820, enemyLt: 0x78a840, enemyDk: 0x406018,
  enemyEye: 0xe02020, enemyBelly: 0xb0a060,
  // UI
  black: 0x000000, white: 0xffffff,
  textBg: 0x101038, textBg2: 0x181850, uiBorder: 0xb0b0c0, uiBorderLt: 0xd8d8e0,
  hpRed: 0xe03030, hpGreen: 0x30c050, mpBlue: 0x3060e0,
  gold: 0xe0c040,
};

function fr(g, x, y, w, h, color, a) {
  g.fillStyle(color, a !== undefined ? a : 1);
  g.fillRect(x, y, w, h);
}

// ===== TEXTURE GENERATION - SNES 16-bit Quality =====
function genTextures(scene) {

  // -- Grass tiles (detailed with multiple shades) --
  for (let v = 0; v < 2; v++) {
    const g = scene.make.graphics({add:false});
    const base = v === 0 ? C.grass1 : C.grass2;
    fr(g, 0, 0, TILE, TILE, base);
    // Dithered shading pattern
    for (let py = 0; py < TILE; py++) {
      for (let px = 0; px < TILE; px++) {
        const r = Math.random();
        if (r < 0.08) fr(g, px, py, 1, 1, C.grassDk);
        else if (r < 0.15) fr(g, px, py, 1, 1, v === 0 ? C.grass3 : C.grass1);
        else if (r < 0.18) fr(g, px, py, 1, 1, C.leafLt); // tiny flower
      }
    }
    // Grass tufts
    if (v === 0) {
      fr(g, 3, 10, 1, 3, C.leaf1); fr(g, 4, 9, 1, 2, C.leaf2);
      fr(g, 11, 5, 1, 3, C.leaf1); fr(g, 12, 4, 1, 2, C.leaf2);
    }
    g.generateTexture('grass'+v, TILE, TILE);
    g.destroy();
  }

  // -- Path tile (detailed cobblestone) --
  let g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.path1);
  // Stone pattern
  fr(g, 1, 1, 6, 5, C.pathLt); fr(g, 8, 1, 7, 5, C.path2);
  fr(g, 0, 7, 5, 5, C.path2); fr(g, 6, 7, 6, 6, C.pathLt);
  fr(g, 13, 8, 3, 5, C.path2);
  // Gaps between stones
  fr(g, 0, 6, TILE, 1, C.pathDk); fr(g, 7, 0, 1, 6, C.pathDk);
  fr(g, 5, 7, 1, 6, C.pathDk); fr(g, 12, 7, 1, 6, C.pathDk);
  // Scattered detail
  for (let i = 0; i < 4; i++) {
    fr(g, Math.floor(Math.random()*14)+1, Math.floor(Math.random()*14)+1, 1, 1, C.pathDk);
  }
  g.generateTexture('path', TILE, TILE);
  g.destroy();

  // -- Tree (rich SNES style with layered canopy) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.grass1);
  // Trunk with bark texture
  fr(g, 6, 9, 4, 7, C.trunk1);
  fr(g, 7, 10, 1, 5, C.trunkLt); // bark highlight
  fr(g, 9, 11, 1, 3, C.trunk2); // bark shadow
  // Canopy - layered circles for depth
  fr(g, 1, 1, 14, 10, C.leaf1);
  fr(g, 2, 0, 12, 4, C.leaf2);
  fr(g, 0, 3, 16, 5, C.leaf1);
  // Highlights
  fr(g, 3, 2, 5, 3, C.leaf2); fr(g, 4, 1, 3, 2, C.leafLt);
  fr(g, 9, 3, 4, 3, C.leafLt);
  // Shadow on bottom
  fr(g, 2, 8, 12, 2, C.leaf3);
  // Detail pixels
  fr(g, 5, 4, 1, 1, C.leafLt); fr(g, 11, 2, 1, 1, C.leafLt);
  fr(g, 2, 6, 1, 1, C.leaf3); fr(g, 13, 5, 1, 1, C.leaf3);
  g.generateTexture('tree', TILE, TILE);
  g.destroy();

  // -- Special tree (map item - golden shimmer in canopy) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.grass1);
  fr(g, 6, 9, 4, 7, C.trunk1);
  fr(g, 7, 10, 1, 5, C.trunkLt);
  fr(g, 1, 1, 14, 10, 0x2a8848);
  fr(g, 2, 0, 12, 4, 0x329850);
  fr(g, 0, 3, 16, 5, 0x2a8848);
  fr(g, 3, 2, 5, 3, 0x329850); fr(g, 4, 1, 3, 2, 0x48b868);
  fr(g, 9, 3, 4, 3, 0x48b868);
  fr(g, 2, 8, 12, 2, 0x207838);
  // Golden sparkles
  fr(g, 5, 3, 2, 2, C.gold); fr(g, 10, 5, 2, 1, C.gold);
  fr(g, 3, 6, 1, 1, 0xf0e060);
  g.generateTexture('treeSpecial', TILE, TILE);
  g.destroy();

  // -- Rock (detailed with highlights and shadows) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.grass1);
  // Rock body
  fr(g, 2, 5, 12, 9, C.rock1);
  fr(g, 3, 4, 10, 3, C.rock1);
  // Top highlight
  fr(g, 4, 4, 7, 2, C.rockLt);
  fr(g, 3, 6, 4, 3, C.rockLt);
  // Shadow side
  fr(g, 9, 8, 4, 5, C.rockDk);
  fr(g, 11, 6, 2, 3, C.rockDk);
  // Cracks
  fr(g, 6, 7, 1, 4, C.rockDk); fr(g, 7, 9, 2, 1, C.rockDk);
  // Ground shadow
  fr(g, 2, 13, 12, 1, C.grassDk);
  g.generateTexture('rock', TILE, TILE);
  g.destroy();

  // -- Special rock (shield - blue tint with sparkle) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.grass1);
  fr(g, 2, 5, 12, 9, 0x7888a0);
  fr(g, 3, 4, 10, 3, 0x7888a0);
  fr(g, 4, 4, 7, 2, 0x98a8c0);
  fr(g, 3, 6, 4, 3, 0x98a8c0);
  fr(g, 9, 8, 4, 5, 0x607080);
  fr(g, 6, 7, 1, 4, 0x607080);
  // Blue sparkle
  fr(g, 7, 5, 2, 2, 0x80c0f0); fr(g, 4, 8, 1, 1, 0x80c0f0);
  fr(g, 2, 13, 12, 1, C.grassDk);
  g.generateTexture('rockSpecial', TILE, TILE);
  g.destroy();

  // -- Water (animated look with waves) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.water1);
  // Wave pattern
  for (let wy = 0; wy < TILE; wy += 4) {
    for (let wx = 0; wx < TILE; wx += 2) {
      if ((wx + wy) % 4 === 0) fr(g, wx, wy, 2, 1, C.waterLt);
      else fr(g, wx, wy+2, 2, 1, C.waterDk);
    }
  }
  fr(g, 2, 3, 5, 1, C.waterLt); fr(g, 9, 9, 4, 1, C.waterLt);
  g.generateTexture('water', TILE, TILE);
  g.destroy();

  // -- House wall (brick pattern with mortar lines) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.wall1);
  // Brick rows
  for (let by = 0; by < TILE; by += 4) {
    const offset = (by % 8 === 0) ? 0 : 4;
    for (let bx = offset; bx < TILE; bx += 8) {
      fr(g, bx, by, 7, 3, C.wallLt);
      fr(g, bx, by, 7, 1, C.wall1); // top shade
      fr(g, bx+6, by, 1, 3, C.wall2); // right shadow
    }
    fr(g, 0, by+3, TILE, 1, C.wallLine); // mortar
  }
  g.generateTexture('houseWall', TILE, TILE);
  g.destroy();

  // -- House roof (layered shingles) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.roof1);
  // Shingle rows
  for (let ry = 0; ry < TILE; ry += 3) {
    const off = (ry % 6 === 0) ? 0 : 3;
    for (let rx = off; rx < TILE; rx += 6) {
      fr(g, rx, ry, 5, 2, C.roofLt);
      fr(g, rx, ry+2, 5, 1, C.roof2);
    }
  }
  // Shadow at bottom
  fr(g, 0, TILE-2, TILE, 2, C.roof2);
  // Highlight at top
  fr(g, 0, 0, TILE, 1, C.roofLt);
  g.generateTexture('houseRoof', TILE, TILE);
  g.destroy();

  // -- Door (detailed with panels and knob) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.wall1);
  // Door frame
  fr(g, 2, 1, 12, 15, C.door1);
  fr(g, 3, 2, 10, 13, C.door2);
  // Panels
  fr(g, 4, 3, 4, 5, C.door1); fr(g, 9, 3, 4, 5, C.door1);
  fr(g, 4, 9, 4, 5, C.door1); fr(g, 9, 9, 4, 5, C.door1);
  // Panel highlights
  fr(g, 4, 3, 4, 1, 0x886038); fr(g, 9, 3, 4, 1, 0x886038);
  // Knob
  fr(g, 11, 9, 2, 2, C.doorKnob);
  fr(g, 11, 9, 1, 1, 0xf0d860);
  g.generateTexture('door', TILE, TILE);
  g.destroy();

  // -- Window (cross-paned with curtain hint) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, C.wall1);
  fr(g, 2, 2, 12, 12, C.windowFrame);
  fr(g, 3, 3, 10, 10, C.window1);
  fr(g, 4, 4, 8, 8, C.window2);
  // Light reflection
  fr(g, 4, 4, 3, 3, 0x80c8f0);
  // Cross bars
  fr(g, 7, 3, 2, 10, C.windowFrame);
  fr(g, 3, 7, 10, 2, C.windowFrame);
  g.generateTexture('window', TILE, TILE);
  g.destroy();

  // -- Interior floor (wooden planks) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, 0x9a7848);
  // Plank lines
  for (let px = 0; px < TILE; px += 4) {
    fr(g, px, 0, 1, TILE, 0x886838);
    fr(g, px+1, 0, 2, TILE, 0xa88858);
    fr(g, px+3, 0, 1, TILE, 0x887040);
  }
  // Knots
  fr(g, 5, 6, 2, 2, 0x786030); fr(g, 12, 11, 2, 2, 0x786030);
  g.generateTexture('floor', TILE, TILE);
  g.destroy();

  // -- Interior wall (plaster with wainscoting) --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, 0x8898a0); // plaster
  fr(g, 0, 10, TILE, 6, 0x706040); // wainscoting
  fr(g, 0, 9, TILE, 1, 0x886848); // chair rail
  // Plaster texture
  for (let i = 0; i < 6; i++) {
    fr(g, Math.floor(Math.random()*14)+1, Math.floor(Math.random()*8)+1, 1, 1, 0x7888a0);
  }
  g.generateTexture('intWall', TILE, TILE);
  g.destroy();

  // ===== CHARACTER SPRITES (16x24 - SNES quality) =====
  // -- Player: Elf hero with tunic, hat, boots --
  // Four poses per direction. Stride length follows distance travelled.
  for(const dir of ['up','down','left','right'])for(let i=0;i<4;i++){
    g=scene.make.graphics({add:false});
    const side=dir==='left'||dir==='right',back=dir==='up';
    const stride=[0,1,0,-1][i], lift=Math.abs(stride);
    const ink=0x1b2235,hood=0x177367,light=0x51b58b,boot=0x804032;
    const rect=(x,y,w,h,c)=>fr(g,dir==='left'?16-x-w:x,y-lift,w,h,c);
    for(let j of [-1,1]){
      const x=side?6+stride*j*3:6+3*j;
      const y=18+(stride*j===1?0:lift);
      rect(x,y-2,4,6,ink);rect(x+1,y-1,2,4,boot);
      rect(x,y,4,1,0xb7693a);
      if(side)rect(x+2,y+2,3,2,ink);
    }
    rect(3,10,10,8,ink);rect(4,11,8,6,hood);rect(5,12,5,4,light);
    rect(4,15,8,2,0x61343a);rect(7,15,2,2,0xffc46a);
    for(let j of [-1,1]){
      if(side&&j===1)continue;
      const x=side?6-stride*2:6+j*5,y=11+(side?0:j*stride);
      rect(x,y,4,6,ink);rect(x+1,y,2,4,hood);rect(x+1,y+4,2,1,0xffbc87);
    }
    rect(2,4,12,7,ink);rect(3,5,10,5,0x713c35);
    if(!back){
      rect(side?8:4,5,side?6:8,5,0xffbd86);
      rect(side?9:5,6,side?5:6,3,0xffdc9e);
      for(const x of side?[11]:[5,10])rect(x,6,1,3,ink);
    }
    rect(3,1,9,2,ink);rect(2,2,11,3,ink);rect(1,4,14,2,ink);
    rect(4,2,7,2,light);rect(3,3,9,2,hood);rect(3,4,10,1,light);
    rect(3,2,2,2,0xf39744);rect(2,1,1,2,0xffda72);
    if(back)rect(3,5,10,4,hood);
    rect(3,10,10,2,0xc54332);rect(4,10,8,1,0xff9950);
    if(side||back){rect(1,11,4,2,0xb83439);rect(0,12+stride,3,2,0xf57340)}
    g.generateTexture('player_'+dir+(i?'_'+i:''),16,24);g.destroy();
  }
  // -- Item sprites (16x16 with SNES detail) --
  // Sword
  g = scene.make.graphics({add:false});
  fr(g, 7, 0, 2, 2, 0xf0f0f8); // tip
  fr(g, 7, 2, 2, 7, C.swordBlade);
  fr(g, 6, 2, 1, 6, C.swordEdge); fr(g, 9, 2, 1, 6, C.swordEdge);
  fr(g, 8, 1, 1, 7, 0xe0e8f0); // shine line
  fr(g, 4, 9, 8, 2, C.swordGuard);
  fr(g, 5, 9, 6, 1, 0xf0d860); // guard highlight
  fr(g, 7, 11, 2, 4, C.swordHilt);
  fr(g, 6, 15, 4, 1, C.swordHilt); // pommel
  g.generateTexture('item_sword', TILE, TILE);
  g.destroy();

  // Shield
  g = scene.make.graphics({add:false});
  fr(g, 3, 1, 10, 14, C.shieldFace);
  fr(g, 4, 2, 8, 12, 0x4888c8);
  fr(g, 2, 3, 1, 10, C.shieldRim); fr(g, 13, 3, 1, 10, C.shieldRim);
  fr(g, 3, 1, 10, 1, C.shieldRim); fr(g, 3, 14, 10, 1, C.shieldRim);
  // Emblem
  fr(g, 6, 4, 4, 8, C.shieldEmb);
  fr(g, 5, 6, 6, 4, C.shieldEmb);
  fr(g, 7, 5, 2, 6, C.gold);
  fr(g, 6, 7, 4, 2, C.gold);
  // Highlight
  fr(g, 4, 2, 3, 2, 0x68a8e0);
  g.generateTexture('item_shield', TILE, TILE);
  g.destroy();

  // Map
  g = scene.make.graphics({add:false});
  fr(g, 1, 2, 14, 12, C.mapPaper);
  fr(g, 2, 3, 12, 10, 0xe8d8b0);
  // Rolled edges
  fr(g, 1, 2, 2, 12, 0xd8c8a0); fr(g, 13, 2, 2, 12, 0xd8c8a0);
  // Map drawing
  fr(g, 4, 5, 4, 1, C.mapInk); fr(g, 7, 5, 1, 3, C.mapInk);
  fr(g, 7, 7, 3, 1, C.mapInk); fr(g, 9, 7, 1, 3, C.mapInk);
  fr(g, 4, 10, 2, 2, 0xc83030); // X mark
  fr(g, 10, 4, 2, 2, 0x208840); // tree symbol
  g.generateTexture('item_map', TILE, TILE);
  g.destroy();

  // -- Professor NPC (16x24, robed scholar) --
  g = scene.make.graphics({add:false});
  fr(g, 3, CHAR_H-2, 10, 2, 0x000000, 0.2); // shadow
  // Head/hair
  fr(g, 4, 0, 8, 4, C.profHair);
  fr(g, 5, 0, 6, 2, 0xe0e0e8); // highlight
  // Face
  fr(g, 5, 4, 6, 4, C.profSkin);
  fr(g, 6, 4, 4, 3, 0xf8d8a0);
  // Eyes
  fr(g, 6, 5, 1, 2, C.black); fr(g, 9, 5, 1, 2, C.black);
  fr(g, 6, 5, 1, 1, 0x304080);
  // Glasses
  fr(g, 5, 5, 3, 2, 0x000000, 0.3); fr(g, 8, 5, 3, 2, 0x000000, 0.3);
  // Beard
  fr(g, 5, 7, 6, 2, 0xc0c0c8);
  // Robe
  fr(g, 3, 8, 10, 10, C.profRobe1);
  fr(g, 4, 8, 8, 9, C.profRobeLt);
  fr(g, 3, 8, 1, 10, C.profRobe2); fr(g, 12, 8, 1, 10, C.profRobe2);
  // Robe detail - sash
  fr(g, 7, 8, 2, 9, 0x8070c0);
  // Sleeves
  fr(g, 1, 9, 2, 6, C.profRobe1); fr(g, 13, 9, 2, 6, C.profRobe1);
  fr(g, 1, 15, 2, 1, C.profSkin); fr(g, 13, 15, 2, 1, C.profSkin);
  // Feet
  fr(g, 4, 18, 4, 4, 0x403020); fr(g, 8, 18, 4, 4, 0x403020);
  g.generateTexture('professor', CHAR_W, CHAR_H);
  g.destroy();

  // Inked battle poses, rendered into small sprite textures.
  for(const [kind,role] of [['Foe',0],...[0,1,2].flatMap(job=>['Sword','Bow','Staff'].map(type=>[type,job]))]){
    const foe=kind==='Foe';
    g=scene.make.graphics({add:false});
    const ink=0x171632,gold=0xffc562,skin=foe?0x91cf50:0xffba80;
    const poly=(c,...a)=>{
      const pts=[];
      for(let i=0;i<a.length;i+=2)pts.push({x:a[i],y:a[i+1]});
      g.fillStyle(c).fillPoints(pts,true);
    };
    const line=(x,y,w,h,c)=>fr(g,x,y,w,h,c);
    // Boots and bent legs
    poly(ink,23,40,45,41,54,52,55,62,58,68,38,68,38,63,44,60,35,52,27,61,26,68,6,68,7,64,14,61,18,48);
    poly(0x45416b,24,43,43,44,51,53,51,57,44,56,35,50,25,57,18,55);
    poly(0x7992ad,19,54,25,45,34,46,25,51);
    poly(0xa14c34,17,56,25,58,23,66,9,66,16,62);
    poly(0xa14c34,44,58,53,59,54,66,41,66,47,63);
    line(16,57,8,2,gold);line(45,59,8,2,gold);
    // Scarf tails and jacket
    poly(ink,35,21,46,24,61,15,57,24,68,21,54,32,39,30);
    poly(0xed3930,36,23,46,26,58,19,54,26,62,24,52,30,39,28);
    poly(ink,23,22,43,23,51,33,44,39,48,47,34,45,19,49,22,38,14,30);
    poly(foe?0x733765:[0x874438,0x126565,0x534993][role],24,25,40,25,46,34,40,38,44,44,33,42,22,46,25,36,18,30);
    poly(foe?0xc36178:[0xe39e54,0x32bd90,0xa899ff][role],24,26,38,27,31,32,37,30,29,38,24,37,21,30);
    line(23,39,20,4,ink);line(28,39,6,4,gold);
    // Forward fist
    poly(ink,23,27,16,33,12,28,5,29,4,36,14,43,25,37);
    poly(skin,15,36,10,30,6,31,6,35,14,40,22,35,21,31);
    poly(0x542c3a,10,38,14,32,19,35,15,41);
    // Head, pointed ear and cheek shadow
    poly(ink,16,8,33,3,44,12,41,17,52,13,43,24,37,25,26,29,18,24,19,21,15,20,18,16);
    poly(skin,19,12,35,11,37,19,47,16,40,22,36,21,27,27,20,23,21,20,18,19);
    poly(foe?0x478549:0xd47655,29,24,35,15,35,22,39,22,27,27);
    poly(ink,20,15,32,12,26,20,21,20);
    poly(0xffffff,21,16,29,14,26,18,22,18);
    line(22,16,2,3,ink);line(21,22,6,1,ink);
    if(foe){
      poly(ink,13,14,22,4,30,6,38,1,45,11,42,17,32,12,25,13);
      poly(0xb74c49,18,12,23,6,29,8,37,4,42,11,32,9);
      poly(0xfff7c4,24,25,27,19,28,24);
      poly(ink,37,24,47,18,56,20,63,33,45,36,36,32);
      poly(0x665789,39,26,49,20,55,23,60,31,45,33);
      poly(0xd5c8ed,42,26,49,21,54,23,47,24);
    }else{
      poly(ink,14,13,22,4,37,3,47,8,50,16,40,14,35,22,33,14,28,18,30,12);
      poly([0x905344,0x209878,0x6552a0][role],18,11,24,6,36,5,45,9,47,13,35,10);
      poly([0xffda88,0x71e6ac,0xc2c3ff][role],21,10,25,6,35,6,28,8);
      poly(gold,36,10,43,1,43,7);
      if(kind==='Bow'){
        g.lineStyle(3,gold).beginPath().arc(30,36,26,2.12,4.16).strokePath();
        g.lineStyle(1,0xfffbe2).lineBetween(16,14,16,58);
        line(0,35,27,2,0xffe7ae);
      }else if(kind==='Staff'){
        line(8,10,4,55,ink);line(9,10,2,54,gold);
        poly(ink,10,0,18,10,10,21,2,10);
        poly(0xb998ff,10,3,15,10,10,17,5,10);line(8,7,3,5,0xfdf6ff);
      }else{
      poly(ink,9,39,13,37,38,49,36,54);
      poly(0xddfaff,14,40,1,12,3,24,11,42);
      poly(0x72a9dc,1,12,9,39,12,42,4,29);
      poly(gold,6,42,18,35,19,37,7,45);
      }
    }
    poly(ink,38,27,48,29,46,40,31,45,23,43,23,37,35,35);
    poly(skin,40,29,46,31,44,39,30,43,25,41,26,38,37,37);
    poly(0x643445,30,36,39,34,41,41,32,44);
    line(32,37,6,2,gold);
    g.generateTexture(foe?'enemy_goblin':'duelist'+role+kind,70,70);g.destroy();
  }
  // -- Chest --
  g = scene.make.graphics({add:false});
  fr(g, 1, 4, 14, 10, 0x8b6914);
  fr(g, 2, 5, 12, 8, 0xa88828);
  fr(g, 1, 8, 14, 2, 0x6b5010); // band
  fr(g, 6, 6, 4, 3, C.gold); // lock
  fr(g, 7, 7, 2, 1, 0xf0e060);
  // Highlight
  fr(g, 2, 5, 5, 2, 0xb89838);
  g.generateTexture('chest', TILE, TILE);
  g.destroy();

  // -- Exit mat --
  g = scene.make.graphics({add:false});
  fr(g, 0, 0, TILE, TILE, 0x9a7848);
  fr(g, 2, 5, 12, 7, 0xc06830);
  fr(g, 3, 6, 10, 5, 0xd88848);
  fr(g, 5, 8, 6, 1, 0xf0c868);
  g.generateTexture('exitMat', TILE, TILE);
  g.destroy();

  // -- Sparkle --
  g = scene.make.graphics({add:false});
  fr(g, 7, 0, 2, 5, 0xfffff0); fr(g, 0, 7, 5, 2, 0xfffff0);
  fr(g, 11, 7, 5, 2, 0xfffff0); fr(g, 7, 11, 2, 5, 0xfffff0);
  fr(g, 6, 6, 4, 4, 0xffffff);
  fr(g, 3, 3, 2, 2, 0xfffff0, 0.6); fr(g, 11, 3, 2, 2, 0xfffff0, 0.6);
  fr(g, 3, 11, 2, 2, 0xfffff0, 0.6); fr(g, 11, 11, 2, 2, 0xfffff0, 0.6);
  g.generateTexture('sparkle', TILE, TILE);
  g.destroy();
}

// ===== MAP GENERATION =====
function makeMap() {
  const rng=new Phaser.Math.RandomDataGenerator([String(seed)]);
  const m = [];
  for (let y = 0; y < MAP_H; y++) {
    m[y] = [];
    for (let x = 0; x < MAP_W; x++) m[y][x] = 0;
  }
  // Tree border
  for (let x = 0; x < MAP_W; x++) { m[0][x]=2; m[1][x]=2; m[MAP_H-1][x]=2; m[MAP_H-2][x]=2; }
  for (let y = 0; y < MAP_H; y++) { m[y][0]=2; m[y][1]=2; m[y][MAP_W-1]=2; m[y][MAP_W-2]=2; }

  // Winding main road
  const roadY = [];
  let ry = 15;
  for (let x = 2; x < MAP_W-2; x++) {
    roadY[x] = ry;
    m[ry][x] = 1; m[ry-1][x] = 1;
    if (rng.frac() < 0.35) ry += (rng.frac() < 0.5 ? 1 : -1);
    ry = Math.max(8, Math.min(MAP_H-8, ry));
  }
  // Winding vertical road
  let rx = 15;
  for (let y = 3; y < MAP_H-3; y++) {
    m[y][rx] = 1; m[y][rx+1] = 1;
    if (rng.frac() < 0.35) rx += (rng.frac() < 0.5 ? 1 : -1);
    rx = Math.max(6, Math.min(MAP_W-6, rx));
  }

  function pathTo(sx, sy, ex, ey) {
    let cx = sx, cy = sy;
    while (cx !== ex || cy !== ey) {
      m[cy][cx] = 1;
      if (rng.frac() < 0.6) cx += (ex > cx ? 1 : ex < cx ? -1 : 0);
      else cy += (ey > cy ? 1 : ey < cy ? -1 : 0);
      cx = Math.max(2, Math.min(MAP_W-3, cx));
      cy = Math.max(2, Math.min(MAP_H-3, cy));
    }
    m[ey][ex] = 1;
  }

  // House 1 (sword chest)
  const h1x=6, h1y=6;
  pathTo(8, roadY[8]||14, h1x+1, h1y+3);
  m[h1y][h1x]=10; m[h1y][h1x+1]=10; m[h1y][h1x+2]=10; m[h1y][h1x+3]=10;
  m[h1y+1][h1x]=11; m[h1y+1][h1x+1]=13; m[h1y+1][h1x+2]=13; m[h1y+1][h1x+3]=11;
  m[h1y+2][h1x]=11; m[h1y+2][h1x+1]=11; m[h1y+2][h1x+2]=12; m[h1y+2][h1x+3]=11;

  // House 2
  const h2x=21, h2y=20;
  pathTo(20, roadY[20]||15, h2x+1, h2y+3);
  m[h2y][h2x]=10; m[h2y][h2x+1]=10; m[h2y][h2x+2]=10; m[h2y][h2x+3]=10;
  m[h2y+1][h2x]=11; m[h2y+1][h2x+1]=13; m[h2y+1][h2x+2]=13; m[h2y+1][h2x+3]=11;
  m[h2y+2][h2x]=11; m[h2y+2][h2x+1]=12; m[h2y+2][h2x+2]=11; m[h2y+2][h2x+3]=11;

  // Special rock (shield)
  m[10][22] = 21; pathTo(18, roadY[18]||14, 22, 11);
  // Special tree (map)
  m[22][8] = 20; pathTo(10, roadY[10]||14, 8, 21);
  // Professor
  m[13][16] = 30;
  // Pond
  for (let py=17; py<=19; py++) for (let px=23; px<=26; px++) if(m[py][px]===0) m[py][px]=4;

  // Scatter trees and rocks
  for (let y=3; y<MAP_H-3; y++) for (let x=3; x<MAP_W-3; x++) {
    if (m[y][x] === 0) {
      const r = rng.frac();
      if (r < 0.18) m[y][x] = 2;
      else if (r < 0.22) m[y][x] = 3;
    }
  }
  // Keep both front steps clear.
  m[8][8]=12; m[22][22]=12;
  m[9][8]=1; m[23][22]=1;
  // Guarantee clear approaches to the relics and the eastern gate.
  for(let x=8;x<=27;x++)m[15][x]=1;
  for(let y=9;y<=21;y++)m[y][8]=1;
  for(let y=11;y<=15;y++)m[y][22]=1;
  m[10][22]=21; m[22][8]=20;
  m[14][16]=1;
  // A grass verge prevents clipping scenery on narrow approaches.
  for(let y=9;y<=21;y++)for(const x of [7,9,21,23]){
    if(x>9&&(y<11||y>15))continue;
    if([2,3].includes(m[y][x]))m[y][x]=0;
  }
  for(let x=8;x<=27;x++)for(const y of [14,16])if([2,3].includes(m[y][x]))m[y][x]=0;
  return m;
}

// ===== GAME STATE =====
const STATE = {
  items: { sword: false, shield: false, map: false },
  itemCount: 0,
  phase:'village',lights:0,questStarted: false,
  inHouse: false,
  currentHouse: 0,
  showingMessage: false,
  combatActive: false,
  playerHP: 50, playerMaxHP: 50,
  playerMP: 15, playerMaxMP: 15,
};

const el=id=>document.getElementById(id);
const panel=el('panel');
panel.oncancel=e=>{if(!bagPaused)e.preventDefault()};
const classes=[
 {name:'Warden',hp:120,weapon:0,skill:'Cleave',desc:'Heavy sword • Cleave deals extra damage and halves the next hit.',color:0xffbc70},
 {name:'Ranger',hp:90,weapon:1,skill:'Volley',desc:'Longbow • Volley packs extra damage from Dexterity.',color:0x92efd1},
 {name:'Mystic',hp:80,weapon:2,skill:'Frost',desc:'Rune staff • Frost deals magic damage and stops the enemy for a turn.',color:0xb7c2ff}
];
const catalog=[
 ['Iron blade','Sword',15,0],['Ash bow','Bow',10,0],['Rowan staff','Staff',13,0],
 ['Elara’s edge','Sword',24,2],['Pine guard','Armor',3,1],['Trail stone','Charm',3,1],
 ['Hawkeye','Bow',17,2],['Moon branch','Staff',22,2],['Night mail','Armor',5,2],
 ['Sun shard','Charm',7,2],['Dawnbreaker','Sword',32,3],['Starstring','Bow',24,3],['Dawnlight','Staff',30,3],
 ['Rime coat','Armor',10,3],['Ember heart','Charm',15,3],['Starfall','Charm',21,3],['Scale mail','Armor',15,3],
 ['Chime core','Charm',26,3],['Frostguard','Armor',19,3],
 ['Moonseed','Charm',31,3],['Silkguard','Armor',23,3]
].map(([name,type,power,rank],id)=>({id,name,type,power,rank,slot:type==='Armor'?1:type==='Charm'?2:0}));
const grades=['Common','Enchanted','Rare','Legendary'],hues=['#c1d4d5','#82e2c0','#b8afff','#ffcc71'];
const hero={job:-1,gear:[],bag:[],potions:3,kills:0,level:1,xp:0,hunt:0,wounds:{}};
const profession=()=>classes[hero.job];
const power=()=>catalog[hero.gear[0]].power+(catalog[hero.gear[2]]?.power||0);
const defense=()=>catalog[hero.gear[1]]?.power||0;
function loadHero(s){
 const h=s.hero;
 if(!h||!Number.isInteger(h.job)||!classes[h.job]||!Array.isArray(h.gear)||h.gear.length!==3||
    !Array.isArray(h.bag)||h.bag.length>=catalog.length||!h.gear.every((id,i)=>i&&id===null||Number.isInteger(id)&&catalog[id]?.slot===i)||
    !h.bag.every(id=>Number.isInteger(id)&&catalog[id]))return;
 Object.assign(hero,{job:h.job,gear:h.gear,bag:h.bag,potions:Phaser.Math.Clamp(h.potions|0,0,9),kills:h.kills&63,level:Phaser.Math.Clamp(h.level|0,1,100),xp:Math.max(0,h.xp|0),hunt:Math.max(0,h.hunt|0),wounds:Object.fromEntries(Object.entries(h.wounds||{}).filter(([k,v])=>/^[0-5]$/.test(k)&&Number.isSafeInteger(v)&&v>0))});
 STATE.playerMaxHP=stats().hp;
 STATE.playerHP=Phaser.Math.Clamp(s.hp|0,1,STATE.playerMaxHP);
}
function loot(id){
 if(hero.bag.includes(id)||hero.gear.includes(id))return;
 hero.bag.push(id);
 el('bag').textContent='Bag +';
}
function beginJob(n){
 hero.job=n;hero.gear=[n,null,null];
 STATE.playerHP=STATE.playerMaxHP=stats().hp;
 if(STATE.items.sword)loot(3);
 if(STATE.items.shield)loot(4);
 if(STATE.items.map)loot(5);
}
function choose(go){
 if(panel.open)return;
 clearControls();
 panel.innerHTML='<small>'+(auroraTrial?'AURORA  /  LEVEL 12':bellTrial?'FROST BELL  /  LEVEL 10':trial?'PEAK TRIAL  /  LEVEL 8':'EVERGREEN  /  CHARACTER')+'</small><h1 id="heading">Choose your class</h1><p>'+(checkpoint?'Your village progress carries over. ':'')+'All classes can equip any weapon.</p>';
 classes.forEach((c,i)=>{
   const b=document.createElement('button');b.className='choice';
   const img=game.textures.get(heroKey(i,'down')).getSourceImage().toDataURL();
   b.innerHTML='<img alt="" src="'+img+'"><span><strong>'+c.name+'</strong> · '+c.hp+' HP · '+c.skill+'<br>'+c.desc+'</span>';
   b.onclick=()=>{
     beginJob(i);
     if(trial){
       Object.assign(STATE,{phase:'end',questStarted:true,lights:7,itemCount:3,items:{sword:true,shield:true,map:true}});
       Object.assign(hero,{level:auroraTrial?12:bellTrial?10:8,gear:[10+i,auroraTrial?16:bellTrial?13:8,auroraTrial?15:bellTrial?14:9],bag:[i,3,4,5,6,7],kills:63});
       STATE.playerHP=STATE.playerMaxHP=stats().hp;
       restorePeak(auroraTrial?{peak:{rank:3}}:bellTrial?{peak:{rank:2}}:{});hero.peak.active=true;
     }
     panel.close();go();
   };
   panel.append(b);
 });
 if(!auroraTrial){
   const link=document.createElement('a');
   link.className='challenge';link.href='?aurora';
   link.textContent='Aurora Moth · Level 12 challenge ↗';
   panel.append(link);
 }
 if(!bellTrial){
   const link=document.createElement('a');
   link.className='challenge';link.href='?bell';
   link.textContent='Frost Bell · Level 10 challenge ↗';
   panel.append(link);
 }
 if(!trial||bellTrial||auroraTrial){
   const peak=document.createElement("a");
   peak.className="challenge";peak.href="?trial";peak.textContent="Peak Trial · Level 8 challenge ↗";
   panel.append(peak);
 }
 panel.showModal();
}
function heroKey(i,d){return 'role'+i+'_'+d}
function outfit(scene){
 for(let i=0;i<3;i++)for(const d of ['up','down','left','right'])for(const f of ['','_1','_2','_3']){
   const tex=scene.textures.createCanvas(heroKey(i,d+f),16,24),ctx=tex.context;
   ctx.drawImage(scene.textures.get('player_'+d+f).getSourceImage(),0,0);
   const frame=ctx.getImageData(0,0,16,24),data=frame.data;
   for(let k=0;k<data.length;k+=4)if(data[k+1]>data[k]+35&&data[k+1]>data[k+2]){
     const v=data[k+1]>140;
     const rgb=[[v?218:126,v?147:76,v?76:54],[v?90:28,v?207:115,v?159:98],[v?168:85,v?156:75,v?255:146]][i];
     data.set(rgb,k);
   }
   ctx.putImageData(frame,0,0);
   const y=f==='_1'||f==='_3'?0:1;
   if(i===0){ctx.fillStyle='#9eb5bf';ctx.fillRect(2,y+2,11,2);ctx.fillStyle='#ffe099';ctx.fillRect(6,y,3,4)}
   if(i===2){ctx.fillStyle='#7860c2';ctx.fillRect(5,y,5,3);ctx.fillStyle='#b7f4ff';ctx.fillRect(7,y+2,2,2)}
   tex.refresh();
 }
}
function itemIcon(item){
 if(item.icon)return item.icon;
 const cvs=document.createElement('canvas');cvs.width=cvs.height=20;
 const c=cvs.getContext('2d'),gold='#ffc874',t=hues[item.rank];
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 if(item.type==='Sword'){
   for(let i=0;i<11;i++){r(6+i,12-i,3,2,t);r(6+i,12-i,1,1,'white')}
   for(let i=0;i<4;i++)r(2+i,16-i,2,2,'#ab6946');
   for(let i=0;i<7;i++)r(3+i,10+i,2,2,gold);
 }else if(item.type==='Bow'){
   for(let i=0;i<18;i++){r(6+Math.round(Math.sin(i/17*Math.PI)*8),1+i,2,1,t);r(6,1+i,1,1,'#ecd7aa')}
   r(2,9,16,1,gold);r(16,8,1,3,gold);
 }else if(item.type==='Staff'){
   for(let i=0;i<13;i++)r(3+i,17-i,2,2,gold);r(11,2,7,6,t);r(13,3,3,2,'white');
 }else if(item.type==='Armor'){
   r(2,4,16,6,t);r(5,8,10,9,t);r(8,4,4,3,'#15283a');r(5,13,10,2,gold);r(9,8,2,4,'white');
 }else{
   for(let i=-6;i<=6;i++)r(4+Math.abs(i),10+i,13-2*Math.abs(i),1,t);
   r(9,7,2,5,'white');r(7,9,6,1,'white');
 }
 item.icon=cvs.toDataURL();return item.icon;
}
// Evaluate weapons with the current hero’s attribute scaling, exactly as in damage().
function gearPlan(){
 const best=hero.gear.slice(),s=stats();
 const value=item=>item.power+(item.slot?0:Math.round(({Sword:s.strength,Bow:s.dexterity,Staff:s.magic})[item.type]*1.4));
 for(const id of hero.bag){
   const item=catalog[id],current=catalog[best[item.slot]];
   if(!current||value(item)>value(current))best[item.slot]=id;
 }
 return best;
}
function wearBest(){
 const next=gearPlan();
 hero.bag=[...hero.bag,...hero.gear].filter(id=>id!==null&&!next.includes(id));
 hero.gear=next;
}
function peakJournal(){
 const found=new Set([...hero.gear,...hero.bag]);
 const rows=[[8,14,13],[9,15,16],[10,17,18],[11,19,20]];
 const count=rows.reduce((n,[_,a,b])=>n+Number(found.has(a))+Number(found.has(b)),0);
 return '<details id="collection"><summary>Summit collection · '+count+'/8</summary>'+
 '<p>Win a boss fight on each trail to collect both rewards. Select a trophy in the backpack to equip it.</p>'+
 '<table><thead><tr><th>Boss</th><th>Wolf</th><th>Owl</th></tr></thead><tbody>'+
 rows.map(([id,a,b])=>'<tr><th>'+foeNames[id]+'</th>'+[a,b].map(i=>'<td class="'+(found.has(i)?'owned':'missing')+'">'+(found.has(i)?'✓ ':'')+catalog[i].name+'</td>').join('')+'</tr>').join('')+
 '</tbody></table></details>';
}
function inventory(selected=hero.bag[0]??hero.gear[0]){
 if(!activeRoom||STATE.combatActive)return;
 if(!panel.open){
   clearControls();held.clear();saveProgress();bagPaused=true;clearSample();game.loop.sleep();panel.showModal();
 }
 const expanded=!!el('collection')?.open;
 el('bag').textContent='Bag';
 const item=catalog[selected],worn=hero.gear.includes(selected),old=catalog[hero.gear[item.slot]];
 const stat=['attack','armor','bonus damage'][item.slot];
 const diff=item.slot?item.power-(old?.power||0):item.power+(catalog[hero.gear[2]]?.power||0)+Math.round(({Sword:stats().strength,Bow:stats().dexterity,Staff:stats().magic})[item.type]*1.4)-damage();
 panel.innerHTML='<div class="row"><h1 id="heading">'+profession().name+'</h1><button id="back">Close ×</button></div>'+
 '<p>'+STATE.playerHP+'/'+STATE.playerMaxHP+' HP · '+damage()+' attack · '+defense()+' armor<br>Lv '+hero.level+' · '+(hero.level===100?'MAX':hero.xp+'/'+xpNeeded(hero.level)+' XP')+'<br>STR '+stats().strength+' · DEX '+stats().dexterity+' · MAG '+stats().magic+'</p><small>EQUIPPED</small><div id="gear"></div>'+
 '<small>BACKPACK</small><div id="pack"></div><div id="details"><p><strong style="color:'+hues[item.rank]+'">'+item.name+'</strong> · '+grades[item.rank]+' '+item.type+
 '<br>+'+item.power+' '+stat+(worn?' · Equipped':' · '+(diff>0?'+':'')+diff+' vs equipped')+'</p></div>'+
 '<div class="row"><button id="drink">Heal × '+hero.potions+'</button><button id="save">Save</button><button id="equip" class="primary">'+(worn?'Unequip':'Equip')+'</button></div>'+
 '<button id="best">Equip strongest gear</button>'+peakJournal()+(auroraTrial?'':'<a class="challenge" href="?aurora">Aurora Moth · Separate save ↗</a>');
 el('collection').open=expanded;
 const best=el('best');
 best.disabled=gearPlan().every((v,i)=>v===hero.gear[i]);
 if(best.disabled)best.textContent='Strongest gear equipped';
 best.onclick=()=>{wearBest();saveProgress();updateVitals();inventory(hero.gear[0])};
 const draw=(id,i,equipped)=>{
   const g=catalog[id],btn=document.createElement('button');
   btn.disabled=!g;
   if(g){
     btn.title=g.name;btn.setAttribute('aria-label',g.name);
     btn.innerHTML='<img alt="" src="'+itemIcon(g)+'">'+(equipped?g.name:'');
     btn.style.setProperty('--rarity',hues[g.rank]);
     if(id===selected)btn.className='selected';
     if(!equipped&&!g.slot)btn.style.gridRow='span 2';
     btn.onclick=()=>{inventory(id);el('details').scrollIntoView({block:'nearest'})};
   }else btn.textContent=['Weapon','Armor','Charm'][i];
   el(equipped?'gear':'pack').append(btn);
 };
 hero.gear.forEach((id,i)=>draw(id,i,true));
 const ordered=[...hero.bag].sort((a,b)=>catalog[a].slot-catalog[b].slot);
 ordered.forEach((id,i)=>draw(id,i,false));
 for(let i=ordered.reduce((n,id)=>n+(catalog[id].slot?1:2),0);i<18;i++)el('pack').append(document.createElement('i'));
 el('equip').disabled=worn&&!item.slot;
 if(el('equip').disabled)el('equip').textContent='Equipped';
 el('equip').onclick=()=>{
   if(worn){hero.gear[item.slot]=null;hero.bag.push(selected)}
   else{hero.bag.splice(hero.bag.indexOf(selected),1);if(old)hero.bag.push(old.id);hero.gear[item.slot]=selected}
   saveProgress();updateVitals();inventory(selected);
 };
 el('drink').disabled=!hero.potions||STATE.playerHP===STATE.playerMaxHP;
 el('drink').onclick=()=>{heal();updateVitals();inventory(selected)};
 el('save').onclick=()=>{previous='';saveProgress();el('save').textContent=previous?'Saved ✓':'Failed'};
 el('back').onclick=()=>panel.close();el('back').focus({preventScroll:true});
}
let bagPaused=false;
panel.onclose=()=>{clearControls();held.clear();if(bagPaused){bagPaused=false;game.loop.wake()}};
el('bag').onclick=()=>{el('bag').blur();inventory()};
function heal(){
 if(!hero.potions||STATE.playerHP>=STATE.playerMaxHP)return;
 hero.potions--;STATE.playerHP=Math.min(STATE.playerMaxHP,STATE.playerHP+Math.ceil(STATE.playerMaxHP*.55));saveProgress();
}

const held=new Set();
function axes(){
 const d=window.touchDir;
 return {up:d.up||held.has('KeyW'),down:d.down||held.has('KeyS'),left:d.left||held.has('KeyA'),right:d.right||held.has('KeyD')};
}
window.addEventListener('keydown',e=>{
 if(!panel.open)return;
 e.stopImmediatePropagation();
 if(bagPaused&&e.code==='KeyI'&&!e.repeat)panel.close();
 if(['ArrowDown','ArrowUp'].includes(e.code)){
   e.preventDefault();
   const buttons=[...panel.querySelectorAll('button:enabled')];
   buttons[(buttons.indexOf(document.activeElement)+(e.code==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus();
 }
},true);
window.addEventListener('keydown',e=>{
 if(panel.open)return;
 if(!activeRoom||STATE.combatActive)return;
 held.add(e.code);
 if(e.repeat)return;
 if((e.code==='Space'||e.code==='Enter')&&activeRoom.scene.key!=='Summit'){
   e.preventDefault();window.touchActionJust=true;
 }
 if(e.code==='KeyI')inventory();
 if(e.code==='KeyR')followGoal();
 
 if(e.code==='KeyH'){heal();updateVitals()}
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{held.clear();saveProgress()});

el('heal').onclick=()=>{el('heal').blur();heal();updateVitals()};

const xpNeeded=level=>18+(level-1)*6+Math.floor((level-1)**2*.16);
function stats(){
 const n=hero.level-1,i=hero.job;
 return {strength:6+n+(i===0?5:0),dexterity:6+n+(i===1?5:0),magic:6+n+(i===2?5:0),hp:profession().hp+5*n};
}
function gain(scene,amount){
 if(hero.level>=100)return;
 hero.xp+=amount;
 let levels=0;
 while(hero.level<100&&hero.xp>=xpNeeded(hero.level)){
   hero.xp-=xpNeeded(hero.level);hero.level++;levels++;
 }
 if(hero.level===100)hero.xp=0;
 if(levels){
   STATE.playerMaxHP=stats().hp;STATE.playerHP=STATE.playerMaxHP;
   const p=scene.player;
   if(!lowMotion.matches)for(let i=0;i<18;i++){
     const a=i*Math.PI/9;
     const spark=scene.add.rectangle(p.x,p.y,2,5,i%2?0xffdc81:0x93ffde).setDepth(18);
     scene.tweens.add({targets:spark,x:p.x+Math.cos(a)*32,y:p.y-16+Math.sin(a)*32,alpha:0,duration:740,ease:'Cubic.easeOut',onComplete:()=>spark.destroy()});
   }
   const msg=el('levelup');
   msg.innerHTML='<b>✦ LEVEL '+hero.level+' ✦</b><br>+'+levels+' STR · +'+levels+' DEX · +'+levels+' MAG · +'+levels*5+' HP';
   msg.hidden=false;clearTimeout(msg.timer);msg.timer=setTimeout(()=>msg.hidden=true,2300);
 }
 updateVitals();saveProgress();
}
function updateVitals(){
 if(hero.job<0)return;
 const a=stats(),level=hero.level;
 const label=profession().name+' · Lv '+level+'  /  '+STATE.playerHP+' HP';
 if(el('vital').textContent!==label)el('vital').textContent=label;
 el('life').style.width=100*STATE.playerHP/a.hp+'%';
 el('xp').style.width=(level===100?100:100*hero.xp/xpNeeded(level))+'%';
 el('heal').textContent='Heal '+hero.potions;
}
// Walk the same collision grid as the player. A manual direction cancels guidance.
function villagePath(grid,px,py,tx,ty){
  const from=Math.floor((py+6)/16)*30+Math.floor(px/16),to=ty*30+tx;
  const visited=new Map([[from,null]]),queue=[from];
  for(let n=0;n<queue.length;n++){
    const at=queue[n];
    if(at===to){
      const route=[];
      for(let i=at;i!==null;i=visited.get(i))route.unshift({x:i%30*16+8,y:Math.floor(i/30)*16+2});
      return route;
    }
    for(const next of [at-30,at+30,at-1,at+1]){
      if(visited.has(next)||![0,1].includes(grid[Math.floor(next/30)]?.[next%30]))continue;
      visited.set(next,at);queue.push(next);
    }
  }
  return [];
}
function cancelRoute(scene){
  scene.route=null;scene.walkTo=null;
  el('route').textContent='Guide';
}
function followGoal(){
  const scene=activeRoom;
  el('route').blur();
  if(!scene||panel.open||STATE.combatActive)return;
  if(STATE.phase==='woods'&&scene.foes&&!scene.won){
    if(scene.walkTo||scene.target){scene.walkTo=scene.target=null;return}
    const p=scene.player;
    const closest=list=>list.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    const lamp=closest(scene.lamps.filter((_,k)=>!(STATE.lights&(1<<k))));
    scene.stuck=0;
    if(lamp)scene.walkTo=lamp;
    else scene.target=closest(scene.foes.filter(f=>!f.dead&&!f.boss))||scene.foes.find(f=>f.boss&&!f.dead);
    return;
  }
  if(STATE.phase!=='village')return;
  if(STATE.showingMessage){window.touchActionJust=true;return}
  if(scene.route)return cancelRoute(scene);
  const p=scene.player;
  if(scene.houseNum){
    scene.route=scene.chest?[{x:168,y:129},{x:168,y:113}]:[{x:184,y:135},{x:184,y:177}];
  }else{
    const target=STATE.questStarted?[27,15]:!STATE.items.sword?[8,9]:!STATE.items.shield?[22,11]:!STATE.items.map?[8,21]:[16,15];
    scene.route=villagePath(scene.mapData,p.x,p.y,...target);
    if(!scene.route.length){cancelRoute(scene);scene.ui.showMessage('Move toward the road and try Guide again.');return}
    if(!STATE.items.sword)scene.route.push({x:136,y:130});
  }
  scene.walkTo=null;scene.idle=0;
  el('route').textContent='Stop';
}
el('route').onclick=followGoal;
function routeStep(scene){
  const p=scene.player,t=scene.route[0];
  if(!t){
    cancelRoute(scene);
    if(!STATE.questStarted||scene.houseNum)window.touchActionJust=true;
    return {};
  }
  const x=t.x-p.x,y=t.y-p.y;
  if(Math.abs(x)<=1.6&&Math.abs(y)<=1.6){
    scene.route.shift();scene.idle=0;
    return routeStep(scene);
  }
  if(p.x===scene.lastRouteX&&p.y===scene.lastRouteY){
    scene.idle+=scene.game.loop.delta;
    if(scene.idle>340){cancelRoute(scene);return {}}
  }else scene.idle=0;
  scene.lastRouteX=p.x;scene.lastRouteY=p.y;
  return {right:x>1.6,left:x< -1.6,up:y< -1.6,down:y>1.6};
}

function steering(scene){
 scene.input.on('pointerdown',pointer=>{
   if(panel.open||!activeRoom||STATE.combatActive)return;
   if(STATE.showingMessage){window.touchActionJust=true;return}
   if(scene.route)cancelRoute(scene);
   const pos=scene.cameras.main.getWorldPoint(pointer.x,pointer.y);
   if(scene.foes){
     const lamp=scene.lamps.find((l,i)=>!(STATE.lights&(1<<i))&&Math.hypot(l.x-pos.x,l.y-5-pos.y)<13);
     if(lamp){scene.walkTo=lamp;scene.target=null;scene.stuck=0;return}
     const foe=scene.foes.find(f=>!f.dead&&Phaser.Math.Distance.Between(pos.x,pos.y,f.x,f.y)<20);
     if(foe){scene.target=foe;scene.walkTo=null;return}
   }
   scene.target=null;scene.walkTo=pos;scene.stuck=0;
 });
}
function drive(scene){
 const d=axes(),p=scene.player;
 if(d.left||d.right||d.up||d.down||scene.cursors.left.isDown||scene.cursors.right.isDown||scene.cursors.up.isDown||scene.cursors.down.isDown){
   if(scene.route)cancelRoute(scene);
   scene.walkTo=null;scene.target=null;return d;
 }
 if(scene.route)return routeStep(scene);
 if(scene.target?.dead)scene.target=null;
 const dest=scene.target||scene.walkTo;
 if(!dest)return d;
 let x=dest.x-p.x,y=dest.y-p.y;
 if(scene.foes&&((p.x<=168&&dest.x>=215)||(p.x>=215&&dest.x<=168))){
   if(Math.abs(p.y-120)>5)x=0; y=120-p.y
 }else if(scene.foes&&p.x>168&&p.x<215)y=120-p.y;
 if(scene.target&&Math.hypot(dest.x-p.x,dest.y-p.y)<34)return d;
 if(Math.abs(x)<4&&Math.abs(y)<4){scene.walkTo=null;return d}
 // A 120 Hz display can render several times between fixed physics steps.
 if(scene.markX===p.x&&scene.markY===p.y){
   scene.stuck=(scene.stuck||0)+scene.game.loop.delta;
   if(scene.stuck>340){scene.walkTo=scene.target=null;return d}
 }else scene.stuck=0;
 scene.markX=p.x;scene.markY=p.y;
 return {up:y<-3,down:y>3,left:x<-3,right:x>3};
}
function weaponType(){return catalog[hero.gear[0]].type}

function damage(){
 const s=stats();
 return power()+Math.round((weaponType()==='Sword'?s.strength:weaponType()==='Bow'?s.dexterity:s.magic)*1.4);
}

const auroraTrial=new URLSearchParams(location.search).has('aurora');
const bellTrial=!auroraTrial&&new URLSearchParams(location.search).has('bell');
const trial=auroraTrial||bellTrial||new URLSearchParams(location.search).has('trial');
const saveKey=auroraTrial?'gmf.journey.aurora.v1':bellTrial?'gmf.journey.bell.v1':trial?'gmf.journey.trial.v1':'gmf.journey.v1';
if(trial){
  el('trial').href='?story';
  el('trial').textContent='Story';
  el('reset').textContent='Reset trial';
  el('region').textContent=auroraTrial?'Aurora':bellTrial?'Frost Bell':'Peak Trial';
  el('guide').textContent=auroraTrial?'Level 12 challenge · Your story stays separate.':bellTrial?'Start on ascent three. Story and Peak Trial saves stay separate.':'Start at level 8 with legendary gear. Your story save stays separate.';
}
const notice=document.getElementById('status');
let seed=Date.now(), checkpoint=null, activeRoom=null, previous='', resetting=false;
try {
  const s=JSON.parse(localStorage.getItem(saveKey));
  if(s && Number.isSafeInteger(s.seed) && [0,1,2].includes(s.house) &&
      Object.keys(STATE.items).every(k=>typeof s.items?.[k]==='boolean') &&
      typeof s.quest==='boolean' && Number.isFinite(s.x)&&Number.isFinite(s.y)&&
      s.x>0 && s.x<480 && s.y>0 && s.y<480){
    seed=s.seed;
    for(const k of Object.keys(STATE.items)) STATE.items[k]=s.items[k];
    STATE.itemCount=Object.values(STATE.items).filter(Boolean).length;
    STATE.questStarted=s.quest && STATE.itemCount===3;
    STATE.inHouse=!!s.house; STATE.currentHouse=s.house;
    if(STATE.questStarted && ['woods','end'].includes(s.phase)){
      STATE.phase=s.phase;
      STATE.lights=(s.lights|0)&7;
    }
    loadHero(s);
    if(STATE.questStarted&&(hero.kills&32))STATE.phase='end';
    const d=s.hero?.duel;
    if(hero.job>=0&&s.hero.peak&&STATE.phase!=='end'){restorePeak(s.hero);hero.peak.active=false}
    if(hero.job>=0&&STATE.phase==='end'){
      restorePeak(s.hero);
      if(hero.peak.active&&hero.peak.trail!==null&&d?.id===peakFoe().i)
        hero.duel={id:d.id,turn:Math.max(1,d.turn|0),cd:Phaser.Math.Clamp(d.cd|0,0,2),focus:Phaser.Math.Clamp(d.focus|0,0,2)};
    }
    if(STATE.phase==='woods'&&hero.job>=0&&d&&Number.isInteger(d.id)&&d.id>=0&&d.id<=5&&!(hero.kills&(1<<d.id)))
      hero.duel={id:d.id,turn:Math.max(1,d.turn|0),cd:Phaser.Math.Clamp(d.cd|0,0,2),focus:Phaser.Math.Clamp(d.focus|0,0,2)};
    checkpoint=s;
    notice.textContent='Save found · '+STATE.itemCount+'/3';
  }
} catch { notice.textContent='Save unavailable'; }
function saveProgress(){
  if(!activeRoom || resetting || hero.job<0)return;
  const {player,houseNum=0,facing}=activeRoom;
  const data=JSON.stringify({seed,hero,hp:STATE.playerHP,phase:STATE.phase,lights:STATE.lights,items:STATE.items,quest:STATE.questStarted,house:houseNum,
    x:Math.round(player.x),y:Math.round(player.y),facing});
  if(data===previous)return;
  try{
    localStorage.setItem(saveKey,data);
    previous=data;
    notice.textContent='Saved on device';
  }catch{notice.textContent='Cannot save';}
}
function trackRoom(scene){
  activeRoom=scene;
  el('trial').hidden=true;
  if(trial){document.querySelector('header a').href='?story';document.querySelector('header a').textContent='‹ Story'}
  cancelRoute(scene);el('route').hidden=STATE.phase==='end';
  el('region').textContent=STATE.phase==='end'?'Homecoming':STATE.phase==='woods'?'Thornwood':scene.houseNum?'Village cabin':'Maplehollow';
  el('guide').textContent=STATE.phase==='end'?'Hunt again to keep your gear and face stronger enemies.':STATE.phase==='woods'?'Guide leads to the next lantern, then a guard. Tap the field to choose your own path.':scene.houseNum?'Face the chest and press A. Walk down through the door to leave.':'Tap Guide to walk to the next goal. Steer to take over, or press A to interact.';
  el('bag').hidden=false;el('meters').hidden=false;
  el('extras').hidden=true;
  el('tips').textContent=STATE.phase==='woods'?'R guide · Space to fight or light lanterns · H heal · I bag':'WASD or click to move · R guide · Space to interact · I inventory';
  actionButton.textContent='A';
  updateVitals();scene.walkTo=null;scene.target=null;
  if(STATE.phase!=='end')steering(scene);
  if(checkpoint){
    const {x,y,facing}=checkpoint;
    if(scene.houseNum ? (x>=142&&x<=242&&y>=80&&y<=166) : (x>=32&&x<=448&&y>=24&&y<=448))
      scene.player.body?.reset(x,y);
    if(['up','down','left','right'].includes(facing))scene.facing=facing;
    checkpoint=null;
  }
  scene.events.once('shutdown',()=>{if(activeRoom===scene) activeRoom=null});
  scene.time.addEvent({delay:700,loop:true,callback:saveProgress});
  saveProgress();
}
window.addEventListener('pagehide',saveProgress);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveProgress()});
document.getElementById('reset').onclick=function(){
  this.blur();
  if(!confirm(auroraTrial?'Restart Aurora? Your other saves stay separate.':bellTrial?'Restart Frost Bell? Other saves stay separate.':trial?'Restart your Peak Trial? Your story save stays separate.':'Start a new journey? This erases your progress in this browser.'))return;
  try{localStorage.removeItem(saveKey)}catch{notice.textContent='Reset failed';return}
  resetting=true;
  location.reload();
};

// ===== BOOT SCENE (SNES Title Screen) =====
class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }
  create() {
    clearTimeout(slowLoad);
    el('opening').hidden=true;
    genTextures(this);
    const cx=192, sky=this.add.graphics();
    const rng=new Phaser.Math.RandomDataGenerator(['evergreen']);
    const stops=[[0,0x0d1839],[60,0x454577],[104,0xde8280],[133,0xffcd89],[256,0x0b1b31]];
    for(let i=1;i<stops.length;i++){
      const [a,c]=stops[i-1],[b,d]=stops[i];
      for(let y=a;y<b;y++){
        const t=(y-a)/(b-a);
        const mix=k=>Math.round(((c>>k)&255)*(1-t)+((d>>k)&255)*t);
        sky.fillStyle(mix(16)<<16|mix(8)<<8|mix(0)).fillRect(0,y,384,1);
      }
    }
    for(let i=0;i<84;i++)sky.fillStyle(0xffefca,rng.frac()).fillRect(rng.between(0,383),rng.between(0,75),1,1);
    for(let r=32;r>14;r-=5)sky.fillStyle(0xffdbac,.08).fillCircle(288,103,r);
    sky.fillStyle(0xffedb5).fillCircle(288,103,15);
    for(let i=0;i<28;i++)sky.fillStyle(0xffccad,.34).fillRect(rng.between(0,380),rng.between(81,119),rng.between(6,48),1);
    [0x925979,0x534468,0x273955,0x123340].forEach((color,j)=>{
      sky.fillStyle(color);
      for(let x=0;x<384;x++){
        const y=128+12*j-35*Math.abs(x-212)/212+11*Math.sin(x*.033+j*4)+4*Math.sin(x*.092+j)+rng.between(0,j+1);
        sky.fillRect(x,Math.floor(y),1,180);
      }
    });
    sky.fillStyle(0x284961).fillRect(0,166,384,90);
    for(let i=0;i<480;i++){
      const x=rng.between(0,384),y=rng.between(166,254);
      sky.fillStyle(Math.abs(x-284)<rng.between(3,26)?0xffba89:0x94bec1,rng.frac()*.62).fillRect(x,y,rng.between(2,15),1);
    }
    function pine(x,y,h,col){
      sky.fillStyle(col).fillRect(x-1,y-h,3,h);
      for(let i=0;i<4;i++)for(let k=0;k<h*.38;k++){
        const w=Math.floor(k*(.32+i*.08));
        sky.fillRect(x-w,Math.floor(y-h+i*h*.18+k),2*w+1,1);
      }
    }
    for(let x=0;x<384;x++){
      const y=Math.round(183+48*Math.sin(x*.012)+6*Math.sin(x*.04)+x*.13);
      sky.fillStyle(0x0a1c2c).fillRect(x,y,1,100);
      if(x%6===0 && (x<99||x>315))pine(x,y+4,rng.between(20,39)+Math.max(0,52-Math.min(x,384-x)),0x0a1c2c);
    }
    sky.fillStyle(0x091827).fillRect(0,237,384,19);
    sky.fillStyle(0x0a1c2c).fillTriangle(38,195,124,213,124,246).fillRect(60,214,64,32);
    outfit(this);
    const drawPine=worldPine;
    freeze(this,sky,'sky').setDepth(-3);
    // A painted strip of Evergreen moves beneath the camera. Near roofs
    // pass faster than the skyline, with a second layer of passing clouds.
    landscape(this,'flyover',512,820,(ctx,r)=>{
      const dice=new Phaser.Math.RandomDataGenerator(['evergreenflight']);
      const road=y=>248+Math.sin(y/55)*34;
      for(let y=0;y<820;y++){
        r(0,y,512,1,y<150?'#365363':y<420?'#39726a':'#498064');
        r(road(y)-15,y,30,1,'#cb975d');
        r(road(y)-10,y,20,1,'#e2b576');
        const x=140+Math.sin(y/64)*44;
        r(x-19,y,38,1,'#183951');r(x-16,y,32,1,'#2e7483');
        if(y%4===0)r(x-14+dice.between(0,17),y,10,1,'#83c6bf');
      }
      for(let j=0;j<3800;j++){
        const x=dice.between(0,510),y=dice.between(0,819);
        if(Math.abs(x-road(y))>24)r(x,y,3,1,'#aad27545');
      }
      for(let y=22;y<820;y+=22)for(let x=0;x<512;x+=17){
        if(Math.abs(x-road(y))>86&&Math.abs(x-140-Math.sin(y/64)*44)>24&&dice.frac()<.69)
          drawPine(r,x+dice.between(-5,5),y,false,dice.between(0,5));
      }
      for(let y=60;y<807;y+=72)for(const side of [-1,1]){
        const x=Math.round(road(y)+side*56)-20,b=y+(side===1?23:0);
        r(x+6,b+7,44,19,'#18374680');r(x,b-6,40,25,'#633844');r(x+2,b-5,36,21,'#edba7a');
        r(x+15,b+3,9,15,'#472e36');
        for(const o of [5,28]){r(x+o,b+3,7,8,'#75443a');r(x+o+1,b+4,5,5,'#ffe087')}
        r(x+28,b-23,6,16,'#683a3b');
        for(let k=0;k<18;k++){
          r(x+6-Math.floor(k/2),b-19+k,28+2*Math.floor(k/2),1,k%5===0?'#7b3940':side===1?'#ba5040':'#254755');
        }
        r(x+5,b-20,30,2,'#ffaf5f');r(x-3,b-2,46,3,'#492d39');
        for(let i=0;i<4;i++)r(x+28-i*3,b-27-i*5,6+i*2,4,'#fff4dd60');
      }
    });
    const fly=this.children.list.at(-1);
    fly.setPosition(192,128).setOrigin(.5,0).setDepth(3);
    const ending=this.add.container(0,0).setDepth(2);
    const ridge=this.add.graphics();
    for(let x=0;x<384;x++){
      const y=Math.round(189+Math.sin(x/20)*5+Math.abs(x-189)*.17);
      ridge.fillStyle(0x102337).fillRect(x,y,1,76);
      ridge.fillStyle(0x456455).fillRect(x,y,1,3);
      if(x%4===0)ridge.fillStyle(0xd1aa62).fillRect(x,y-2,1,3);
    }
    ending.add(ridge);
    const actor=this.add.image(192,155,heroKey(hero.job<0?1:hero.job,'down')).setScale(3.5);
    ending.add(actor);
    this.tweens.add({targets:actor,y:154,duration:960,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    const title=(y,t,size,color)=>ending.add(this.add.text(192,y,t,{fontFamily:'Georgia, serif',fontStyle:'bold',fontSize:size+'px',color,stroke:'#112238',strokeThickness:3}).setOrigin(.5));
    title(22,'G R E E N   M O U N T A I N   F O G',9,'#ffd996');
    title(58,'THE JOURNEY',36,'#fff0bc');
    title(92,auroraTrial?'✦   A U R O R A   ✦':bellTrial?'✦   F R O S T   B E L L   ✦':trial?'✦   P E A K   T R I A L   ✦':'✦   E V E R G R E E N   ✦',10,'#ffe2af');
    const ribbon=this.add.graphics();
    ribbon.fillStyle(0x0b1c2c).fillRoundedRect(122,196,140,32,6);
    ribbon.lineStyle(1,0xffca79).strokeRoundedRect(122,196,140,32,6);
    ending.add(ribbon);
    title(211,checkpoint?'Continue':trial?'Choose a class':'Begin journey',16,'#ffdd91');
    title(243,checkpoint?(profession()?.name||'Choose class')+'  ·  '+STATE.itemCount+'/3 relics':'Tap or press Enter',10,'#a6e1cf');
    const clouds=[];
    for(let i=0;i<10;i++){
      const c=this.add.graphics().setDepth(5);
      for(let k=0;k<12;k++){
        const x=rng.between(52,248),y=rng.between(48,88),rad=rng.between(20,49);
         c.fillStyle(0x9da8c6,.92).fillCircle(x,y+10,rad);
        c.fillStyle(0xffe1c1,.94).fillCircle(x,y,rad);
        c.fillStyle(0xfff5da,.9).fillCircle(x,y-5,rad-3);
      }
      clouds.push(freeze(this,c,'cloud'+i,384,256).setDepth(5));
    }
    let elapsed=lowMotion.matches?6000:0,ready=false;
    const finish=()=>{
      if(ready)return;
      ready=true;fly.destroy();clouds.forEach(c=>c.destroy());ending.setAlpha(1).setScale(1);
      el('guide').textContent=checkpoint?'Tap to resume your saved journey.':'Tap to choose your class.';
      el('tips').textContent='Enter or click to '+(checkpoint?'continue':'choose a class');
    };
    const load=()=>{
      clearControls();
      if(STATE.phase==='woods')this.scene.start('Woods');
      else if(STATE.phase==='end')this.scene.start(hero.peak?.active?'Summit':'Homecoming');
      else if(STATE.inHouse)this.scene.start('HouseScene',{houseNum:STATE.currentHouse});
      else this.scene.start('OverworldScene');
    };
    const go=()=>{
      window.touchActionJust=false;
      if(panel.open)return;
      if(!ready)return finish();
      if(hero.job===-1)choose(load);else load();
    };
    this.events.on('update',(time,dt)=>{
      if(!ready){
        elapsed+=dt;
        const f=Math.min(1,elapsed/5300),t=Phaser.Math.Clamp((f-.71)/.29,0,1);
        fly.setScale(.83+.4*f).setPosition(192-20*Math.sin(f*6),-405+665*f).setAlpha(1-t);
        ending.setAlpha(t);
        clouds.forEach((c,i)=>{
          const side=i%2?1:-1;
          c.setPosition(38+side*(40+f*(440+30*i)),i*30-87+f*120);
        });
        if(f>=1)finish();
      }
      if(window.touchActionJust)go();
    });
    this.input.keyboard.on('keydown-ENTER',e=>{e.preventDefault();if(!e.repeat)go()});
    this.input.keyboard.on('keydown-SPACE',e=>{e.preventDefault();if(!e.repeat)go()});
    this.input.on('pointerdown',go);
  }
}

const worldPine=pine;
// Paint static scenery once. Only actors, lights and water move each frame.
function landscape(scene,key,w,h,paint){
  if(!scene.textures.exists(key)){
    const layer=scene.textures.createCanvas(key,w,h);
    const ctx=layer.context;
    ctx.imageSmoothingEnabled=false;
    const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),a,b)};
    const tile=(name,x,y)=>ctx.drawImage(scene.textures.get(name).getSourceImage(),x,y);
    paint(ctx,rect,tile);
    layer.refresh();
  }
  scene.add.image(0,0,key).setOrigin(0);
}
function freeze(scene,g,key,w=384,h=256){
  if(!scene.textures.exists(key))g.generateTexture(key,w,h);
  const image=scene.add.image(0,0,key).setOrigin(0).setDepth(g.depth);
  g.destroy();
  return image;
}
function pine(rect,x,y,night,variant){
  const c=night?['#081b31','#10354a','#15505c','#288081','#76b7a6']:variant===0?
    ['#1c3540','#934335','#ca5b35','#f69743','#ffdf73']:
    ['#163e39','#195344','#257452','#4c9854','#9fc864'];
  rect(x-2,y-6,5,7,'#422e36');rect(x-1,y-5,1,6,'#ae6740');
  for(let j=0;j<3;j++){
    const top=y-13-j*5, r=10-2*j;
    for(let k=0;k<=10;k++){
      const a=Math.floor(k*r/10);
      rect(x-a,top+k,2*a+1,1,c[0]);
      if(a>0)rect(x-a+1,top+k,2*a-1,1,c[k===10?1:2]);
      if(a>1)rect(x-a+1,top+k,a,1,c[3]);
      if(a>2&&k%3)rect(x-a,top+k,2,1,c[4]);
    }
    rect(x+2,top+7,2,2,c[1]);rect(x-3,top+10,2,2,c[1]);
  }
}
function village(scene){
  landscape(scene,'village-art',480,480,(ctx,rect,tile)=>{
    const random=new Phaser.Math.RandomDataGenerator(['trail'+seed]);
    const trees=[];
    for(let y=0;y<30;y++)for(let x=0;x<30;x++){
      const t=scene.mapData[y][x],u=x*16,v=y*16;
      const tex={1:'path',4:'water',10:'houseRoof',11:'houseWall',12:'door',13:'window',30:'path'}[t];
      tile(tex||'grass'+random.between(0,1),u,v);
      if(t===1||t===30){
        rect(u,v,16,16,'#d6ad72');
        for(let i=0;i<9;i++)rect(u+random.between(0,13),v+random.between(0,15),random.between(1,3),1,i%2?'#efc783':'#bf925e');
        for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
          if([1,30,12].includes(scene.mapData[y+dy]?.[x+dx]))continue;
          for(let k=0;k<16;k++){
            const a=random.between(0,3);
            rect(u+(dx===1?16-a:dx===-1?0:k),v+(dy===1?16-a:dy===-1?0:k),dx?a:1,dy?a:1,k%3?'#86a657':'#b8ba63');
          }
        }
      }
      if(t===2||t===20)trees.push([u+8,v+15,t===20?0:random.between(0,6)]);
      if(t===3||t===21){
        const rows=['    aaaaa  ','  abbbccca ',' abbbccccda','abcccccddda','accccddddda','addddddddaa',' aaaaaaaaa '];
        rows.forEach((r,j)=>[...r].forEach((p,i)=>{if(p!==' ')rect(u+i+2,v+j+6,1,1,({a:'#34414c',b:'#e0dfbf',c:'#929d94',d:'#5b6771'})[p])}));
      }
    }
    // Bake wildflowers, eaves, windows and their shadows into the ground pass.
    for(let y=1;y<29;y++)for(let x=1;x<29;x++){
      const t=scene.mapData[y][x],u=16*x,v=16*y;
      if(t===0 && random.frac()<.19)for(let i=0;i<3;i++){
        const a=u+random.between(2,13),b=v+random.between(2,12);
        rect(a,b,1,4,'#376147');rect(a-1,b,3,2,i===1?'#ff9b68':'#fff1aa');rect(a,b,1,1,'#e69a40');
      }
      if(t===10){
        rect(u,v+14,16,3,'#4f263a');rect(u,v,16,2,'#ffbc73');
        for(let n=0;n<4;n++)rect(u+4*n,v+3,1,10,'#68223866');
      }
      if(t===13){
        const lamp=ctx.createRadialGradient(u+8,v+8,1,u+8,v+8,12);
        lamp.addColorStop(0,'#ffb650ad');lamp.addColorStop(1,'#ffaf3800');
        rect(u-4,v-4,24,24,lamp);
        for(const a of [4,9])rect(u+a,v+4,3,7,'#ffdf8b');
        rect(u+2,v+12,12,2,'#532834');
      }
      if([3,11,13,21].includes(t))rect(u+2,v+14,16,4,'#13293945');
    }
    for(const [x,y,v] of trees){
      rect(x-6,y-2,16,3,'#193a4255');pine(rect,x,y,false,v);
    }
  });
}
function grove(scene,rng){
  landscape(scene,'woods-art',384,256,(ctx,rect)=>{
    const shade=ctx.createRadialGradient(186,126,20,186,126,193);
    shade.addColorStop(0,'#31605d');shade.addColorStop(1,'#102a40');
    rect(0,0,384,256,shade);
    for(let i=0;i<2400;i++){
      const x=rng.between(0,384),y=rng.between(0,256);
      rect(x,y,2,1,i%2?'#47797466':'#12283766');
      if(i%13===0)rect(x+1,y-2,1,2,'#72aaa255');
    }
    // Pools of filtered light, broken flagstones and heather along the trail.
    for(const [cx,cy] of [[83,79],[133,175],[271,94],[306,171]]){
      const glow=ctx.createRadialGradient(cx,cy,1,cx,cy,48);
      glow.addColorStop(0,'#71bda441');glow.addColorStop(1,'#29515d00');
      rect(cx-48,cy-48,96,96,glow);
      for(let j=0;j<13;j++){
        const a=j*.483;
        const x=cx+Math.cos(a)*29,y=cy+Math.sin(a)*17;
        rect(x,y,6,3,'#132b4155');rect(x,y-1,5,2,'#77ae9855');
      }
    }
    for(let j=0;j<95;j++){
      const x=rng.between(21,357),y=rng.between(40,225);
      rect(x,y,6,2,'#12283170');rect(x+2,y-2,1,3,'#598e7c');
      rect(x+4,y-1,1,2,'#5ca884');rect(x+1,y-3,2,1,j%3?'#77ccaf':'#bf97c7');
    }
    for(let y=0;y<256;y++){
      const x=174+Math.round(Math.sin(y*.06)*6);
      rect(x-3,y,40,1,'#162336');rect(x,y,34,1,'#19506b');
      rect(x+4,y,25,1,'#123854');rect(x+1,y,1,1,'#428e94');
      if(y%4===0)rect(x+rng.between(0,23),y,7,1,'#41809b');
    }
    for(let i=0;i<13;i++){
      const x=160+i*5;
      rect(x,104,5,40,'#361f2c');rect(x,104,4,39,i%2?'#925347':'#b87755');
      rect(x,105,1,37,'#d3925b');
      for(const y of [107,139])rect(x+2,y,1,1,'#422937');
    }
    for(const y of [104,141]){
      rect(157,y,72,2,'#653f36');
      for(const x of [157,222]){rect(x,y-4,5,9,'#482736');rect(x,y-4,5,2,'#f0b06a')}
    }
    for(let y=0;y<285;y+=14)for(let x=4;x<395;x+=15){
      if(x<27||x>355||y<42||y>226)pine(rect,x+rng.between(-3,3),y,true,1);
    }
    for(const [x,y] of [[50,46],[122,53],[125,66],[75,188],[94,191],[243,63],[300,60],[310,69],[250,185],[269,193],[323,109]])pine(rect,x,y,true,1);
  });
  for(let i=0;i<9;i++){
    const y=i<4?40+i*14:152+(i-4)*14;
    const ripple=scene.add.rectangle(186+(i%3)*5,y,9,1,0x98e7ef,.8);
    scene.tweens.add({targets:ripple,y:y+10,alpha:0,duration:930+i*94,repeat:-1});
  }
}

// ===== OVERWORLD SCENE =====
class OverworldScene extends Phaser.Scene {
  constructor() { super('OverworldScene'); }
  create() {
    this.mapData = makeMap();
    this.colliders = [];

    village(this);
    // Merge adjacent solid tiles, preserving the exact walkable grid.
    const solid=new Set([2,3,4,10,11,13,20,21]);
    for(let y=0;y<MAP_H;y++){
      for(let x=0;x<MAP_W;){
        if(!solid.has(this.mapData[y][x])){x++;continue}
        const start=x;
        while(x<MAP_W && solid.has(this.mapData[y][x]))x++;
        const block=this.add.zone((start+x)*8,y*16+8,(x-start)*16,16);
        this.physics.add.existing(block,true);
        this.children.remove(block);
        this.colliders.push(block);
      }
    }
    fireflies(this,480,480,32);
    this.gate=caption(this,433,224,'EAST →',8).setVisible(STATE.questStarted);
    this.shadow=null;this.lastX=this.lastY=null;
    // Professor NPC
    for (let y=0;y<MAP_H;y++) for(let x=0;x<MAP_W;x++) {
      if (this.mapData[y][x]===30) {
        this.professor = this.physics.add.sprite(x*TILE+TILE/2, y*TILE+CHAR_H/2-4, 'professor');
        this.professor.setImmovable(true);
        this.professor.body.setSize(14, 14);
        this.professor.body.setOffset(1, 10);
        this.professor.setDepth(5);
      }
    }

    // Sparkle effects
    this.sparkles = {};
    for (let y=0;y<MAP_H;y++) for(let x=0;x<MAP_W;x++) {
      if (this.mapData[y][x]===20 && !STATE.items.map) {
        this.sparkles.map = this.add.sprite(x*TILE+TILE/2, y*TILE+TILE/2, 'sparkle').setAlpha(0.8).setDepth(8);
        this.tweens.add({targets:this.sparkles.map, alpha:0.2, scaleX:0.6, scaleY:0.6, duration:500, yoyo:true, repeat:-1});
      }
      if (this.mapData[y][x]===21 && !STATE.items.shield) {
        this.sparkles.shield = this.add.sprite(x*TILE+TILE/2, y*TILE+TILE/2, 'sparkle').setAlpha(0.8).setDepth(8);
        this.tweens.add({targets:this.sparkles.shield, alpha:0.2, scaleX:0.6, scaleY:0.6, duration:500, yoyo:true, repeat:-1});
      }
    }

    // Find spawn on path near center
    let spawnX=15, spawnY=15;
    for (let r=0;r<5;r++) for(let dx=-r;dx<=r;dx++) for(let dy=-r;dy<=r;dy++) {
      const tx=15+dx, ty=15+dy;
      if (tx>=0&&tx<MAP_W&&ty>=0&&ty<MAP_H&&this.mapData[ty][tx]===1) { spawnX=tx; spawnY=ty; r=99; break; }
      if (r===99) break;
    }

    this.player = this.physics.add.sprite(spawnX*TILE+TILE/2, spawnY*TILE+2, 'player_down');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(12, 12);
    this.player.body.setOffset(2, 12);
    this.player.setDepth(10);
    this.facing = 'down';
    this.walkFrame = 0;
    this.walkTimer = 0;

    // Collisions
    const cg = this.physics.add.staticGroup();
    this.colliders.forEach(c => cg.add(c));
    this.physics.add.collider(this.player, cg);
    if (this.professor) this.physics.add.collider(this.player, this.professor);

    // Track door positions for walk-in entry
    this.doorTiles = [];
    for (let y=0;y<MAP_H;y++) for(let x=0;x<MAP_W;x++) {
      if (this.mapData[y][x]===12) {
        this.doorTiles.push({x:x, y:y, houseNum: (x<=15)?1:2});
      }
    }
    this.enteringHouse = false;

    if(STATE.returnDoor){
      const door=this.doorTiles.find(d=>d.houseNum===STATE.returnDoor);
      if(door)this.player.body.reset(door.x*TILE+8,door.y*TILE+19);
      STATE.returnDoor=0;
    }
    // Camera - zoomed in close (SNES feel)
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setZoom(2);
    this.cameras.main.setBounds(0, 0, MAP_W*TILE, MAP_H*TILE);
    this.physics.world.setBounds(0, 0, MAP_W*TILE, MAP_H*TILE);

    // Keyboard
    this.cursors = this.input.keyboard.createCursorKeys();
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    this.scene.launch('UIScene');
    this.ui = this.scene.get('UIScene');
    this.actionCooldown = 0;

    const firstVisit=!checkpoint && !previous && !STATE.questStarted;
    trackRoom(this);
    if (firstVisit) {
      this.time.delayedCall(100, () => {
        this.ui.showMessageSequence([
          'At dusk, a rider brings you a torn letter. You know the handwriting. It belongs to Elara.',
          '“I left my sword in the northwest cabin. Find the shield and map before you follow me. Watch for a glint of light.”',
          actionButton.offsetWidth>0 ? 'Slide your thumb across the arrows to walk. Tap A near a chest, a sparkle or a villager.' : 'Move with the arrow keys. Face a chest, a sparkle or a villager and press Space.'
        ]);
      });
    }
  }

  update(time, delta) {
    if (STATE.showingMessage || STATE.combatActive) { this.player.setVelocity(0,0); return; }
    let vx=0, vy=0;
    const td=drive(this);
    if (td.up||this.cursors.up.isDown) { vy=-SPEED; this.facing='up'; }
    else if (td.down||this.cursors.down.isDown) { vy=SPEED; this.facing='down'; }
    if (td.left||this.cursors.left.isDown) { vx=-SPEED; this.facing='left'; }
    else if (td.right||this.cursors.right.isDown) { vx=SPEED; this.facing='right'; }
    this.player.setVelocity(vx, vy);

    animateWalk(this,vx,vy);
    if(STATE.questStarted && this.player.x>=424 && Math.abs(this.player.y-244)<16){
      this.scene.stop('UIScene');
      this.scene.start('Woods');return;
    }
    // Check if player walked into a door
    if (!this.enteringHouse && (vx!==0||vy!==0)) {
      const ptx = Math.floor(this.player.x / TILE);
      const pty = Math.floor((this.player.y + 4) / TILE); // offset down since body is at bottom
      for (const dt of this.doorTiles) {
        // Check if player is on the door tile or one tile below facing up
        if ((ptx===dt.x && pty===dt.y) ||
            (ptx===dt.x && pty===dt.y+1 && this.facing==='up')) {
          this.enteringHouse = true;
          this.enterHouse(dt.houseNum);
          return;
        }
      }
    }

    this.actionCooldown -= delta;
    const act = window.touchActionJust;
    if (act && this.actionCooldown <= 0) {
      window.touchActionJust = false;
      this.actionCooldown = 300;
      this.handleAction();
    }
  }

  handleAction() {
    const px=this.player.x, py=this.player.y;
    let cx=px, cy=py;
    if (this.facing==='up') cy-=TILE;
    else if (this.facing==='down') cy+=TILE;
    else if (this.facing==='left') cx-=TILE;
    else cx+=TILE;
    let tileX=Math.floor(cx/TILE), tileY=Math.floor(cy/TILE);
    // Small touch taps can turn the hero away from a nearby relic.
    for(const [x,y,item] of [[22,10,'shield'],[8,22,'map']]){
      if(!STATE.items[item] && Math.hypot(px-x*TILE-8,py+6-y*TILE-8)<TILE*1.65){
        tileX=x;tileY=y;break;
      }
    }
    if (tileX<0||tileX>=MAP_W||tileY<0||tileY>=MAP_H) return;
    const tile = this.mapData[tileY][tileX];

    if (tile===12) { this.enterHouse(tileX<=15?1:2); return; }
    if (tile===20 && !STATE.items.map) {
      STATE.items.map=true; STATE.itemCount++; loot(5); gain(this,20); saveProgress();
      this.ui.showMessage('A trail stone holds the map in place. Equip it for bonus damage.');
      if(this.sparkles.map) this.sparkles.map.destroy();
      this.mapData[tileY][tileX]=2; this.checkAllItems(); return;
    }
    if (tile===21 && !STATE.items.shield) {
      STATE.items.shield=true; STATE.itemCount++; loot(4); gain(this,20); saveProgress();
      this.ui.showMessage('The shield holds a Pine Guard. Equip it from your bag to reduce damage.');
      if(this.sparkles.shield) this.sparkles.shield.destroy();
      this.mapData[tileY][tileX]=3; this.checkAllItems(); return;
    }
    if (tile===30 || (this.professor && Phaser.Math.Distance.Between(px,py,this.professor.x,this.professor.y)<TILE*2)) {
      this.talkToProfessor(); return;
    }
    if (tile===2) this.ui.showMessage('A sturdy tree. Nothing unusual here.');
    else if (tile===3) this.ui.showMessage('A plain rock. Nothing underneath.');
  }

  enterHouse(n) { STATE.inHouse=true; STATE.currentHouse=n; this.scene.start('HouseScene',{houseNum:n}); }

  talkToProfessor() {
    if (STATE.itemCount<3) {
      this.ui.showMessage('Professor Elm: "Hello, adventurer! Our village hides three ancient relics. Find them all and return to me!"');
    } else if (!STATE.questStarted) {
      STATE.questStarted=true; this.gate.setVisible(true); saveProgress();
      this.ui.showMessageSequence([
        'Elm: “That letter is from my daughter! Elara went to Maplehollow to search for the missing villagers.”',
        '“A goblin stole the light from the forest trail. Without it they can’t find their way home.”',
        '“Take the east road. Light the three lanterns and get past that goblin. Bring them home.”',
      ]);
    } else {
      this.ui.showMessage('Professor Elm: "Please hurry through the Dark Woods to Maplehollow! Elara needs help!"');
    }
  }

  checkAllItems() {
    if (STATE.itemCount===3) {
      this.ui.messageQueue.push('All three relics! Find Professor Elm near the village center.');
    }
  }
}

// ===== HOUSE INTERIOR SCENE =====
class HouseScene extends Phaser.Scene {
  constructor() { super('HouseScene'); }
  create(data) {
    this.shadow=null;this.lastX=this.lastY=null;
    this.chest=null;
    this.houseNum = data.houseNum||1;
    const W=8, H=7; // room size in tiles
    // Center the room in the game world
    const roomPxW = W*TILE, roomPxH = H*TILE;
    const ox = Math.floor((GAME_W - roomPxW)/2);
    const oy = Math.floor((GAME_H - roomPxH)/2);

    // Dark background behind the room
    const darkBg = this.add.graphics();
    darkBg.fillStyle(0x080810, 1);
    darkBg.fillRect(0, 0, GAME_W, GAME_H);

    // Draw interior tiles
    for (let y=0;y<H;y++) for(let x=0;x<W;x++) {
      const px=ox+x*TILE, py=oy+y*TILE;
      this.add.image(px+TILE/2, py+TILE/2, y===0?'intWall':'floor');
    }

    // Walls as collision (top row + left/right invisible barriers + bottom except exit)
    const walls = this.physics.add.staticGroup();
    // Top wall
    for(let x=0;x<W;x++) {
      walls.add(this.physics.add.staticImage(ox+x*TILE+TILE/2, oy+TILE/2,'intWall').setVisible(false));
    }
    // Left and right walls
    for(let y=0;y<H;y++) {
      walls.add(this.physics.add.staticImage(ox-TILE/2, oy+y*TILE+TILE/2,'intWall').setVisible(false));
      walls.add(this.physics.add.staticImage(ox+roomPxW+TILE/2, oy+y*TILE+TILE/2,'intWall').setVisible(false));
    }
    // Bottom wall except exit column
    const exitCol = 3;
    for(let x=0;x<W;x++) {
      if (x !== exitCol) {
        walls.add(this.physics.add.staticImage(ox+x*TILE+TILE/2, oy+roomPxH+TILE/2,'intWall').setVisible(false));
      }
    }

    // Exit mat at bottom center
    const exitX=ox+exitCol*TILE+TILE/2, exitY=oy+(H-1)*TILE+TILE/2;
    this.add.image(exitX, exitY, 'exitMat');
    this.exitZone = this.add.zone(exitX, exitY+5, 44, 10);
    this.physics.add.existing(this.exitZone, true);

    // Chest in house 1
    if (this.houseNum===1 && !STATE.items.sword) {
      this.chest = this.physics.add.sprite(ox+2*TILE+TILE/2, oy+TILE+TILE/2, 'chest');
      this.chest.setImmovable(true);
    }
    // Table in house 2
    if (this.houseNum===2) {
      const tbl=this.add.graphics();
      fr(tbl, ox+4*TILE, oy+2*TILE, TILE*2, TILE, 0x6b4226);
      fr(tbl, ox+4*TILE+2, oy+2*TILE+2, TILE*2-4, TILE-4, 0x8b5a36);
      walls.add(this.physics.add.staticImage(ox+5*TILE, oy+2*TILE+TILE/2,'intWall').setVisible(false));
    }

    // Player spawns near exit, facing up
    this.player = this.physics.add.sprite(exitX, exitY-TILE, 'player_up');
    this.player.body.setSize(12,12); this.player.body.setOffset(2,12);
    this.player.setDepth(10);
    this.player.setCollideWorldBounds(true);
    this.facing='up'; this.walkFrame=0; this.walkTimer=0;

    this.physics.add.collider(this.player, walls);
    if(this.chest) this.physics.add.collider(this.player, this.chest);
    this.physics.add.overlap(this.player, this.exitZone, ()=>{
      if(this.facing==='down'&&!STATE.showingMessage) { STATE.returnDoor=this.houseNum; STATE.inHouse=false; this.scene.start('OverworldScene'); }
    });

    // Constrain physics world to the room area
    this.physics.world.setBounds(ox, oy, roomPxW, roomPxH);

    // Frame the whole room so the chest and exit stay in view.
    this.cameras.main.setZoom(1.85);
    this.cameras.main.centerOn(GAME_W/2,GAME_H/2);
    const decor=this.add.graphics();
    decor.lineStyle(2,0x593644).strokeRect(ox-1,oy-1,roomPxW+2,roomPxH+2);
    decor.fillStyle(0x492939,.35).fillRect(ox+34,oy+52,58,32);
    decor.fillStyle(0x943f40).fillRect(ox+32,oy+50,58,32);
    decor.lineStyle(1,0xe9ad67).strokeRect(ox+35,oy+53,52,26);
    for(let i=-1;i<=1;i++){
      const a=ox+61+15*i,b=oy+66;
      for(let k=-5;k<=5;k++)decor.fillStyle(0xe2a766).fillRect(a-5+Math.abs(k),b+k,11-2*Math.abs(k),1);
      decor.fillStyle(0x823748).fillRect(a-2,b-2,5,5);
    }
    for(const x of [ox+12,ox+roomPxW-12]){
      decor.fillStyle(0xffb756,.16).fillCircle(x,oy+10,14);
      decor.fillStyle(0x46263a).fillRect(x-3,oy+4,7,10);
      decor.fillStyle(0xffdb80).fillRect(x-2,oy+6,5,6);
      decor.fillStyle(0xfff7cd).fillRect(x,oy+6,2,5);
    }
    const arrow=this.add.triangle(exitX,exitY,0,0,10,0,5,5,0xffef9c).setDepth(6);
    this.tweens.add({targets:arrow,y:exitY+3,yoyo:true,repeat:-1,duration:530});

    this.cursors=this.input.keyboard.createCursorKeys();
    this.spaceKey=this.input.keyboard.addKey('SPACE');
    this.enterKey=this.input.keyboard.addKey('ENTER');
    this.actionCooldown=0;
    this.scene.launch('UIScene');
    this.ui=this.scene.get('UIScene');

    const resuming=!!checkpoint;
    trackRoom(this);
    if(!resuming)this.time.delayedCall(300, ()=>{
      if(this.houseNum===1&&!STATE.items.sword) this.ui.showMessage('A dusty cabin. A wooden chest sits in the corner...');
      else if(this.houseNum===2) this.ui.showMessage('A cozy cottage. Warm light fills the room.');
      else this.ui.showMessage('You entered the cabin.');
    });
  }

  update(time,delta) {
    if(STATE.showingMessage){this.player.setVelocity(0,0);return;}
    let vx=0,vy=0;
    const td=drive(this);
    if(td.up||this.cursors.up.isDown){vy=-SPEED;this.facing='up';}
    else if(td.down||this.cursors.down.isDown){vy=SPEED;this.facing='down';}
    if(td.left||this.cursors.left.isDown){vx=-SPEED;this.facing='left';}
    else if(td.right||this.cursors.right.isDown){vx=SPEED;this.facing='right';}
    this.player.setVelocity(vx,vy);
    animateWalk(this,vx,vy);
    this.actionCooldown-=delta;
    const act=window.touchActionJust;
    if(act&&this.actionCooldown<=0){
      window.touchActionJust=false; this.actionCooldown=300;
      if(this.chest&&Phaser.Math.Distance.Between(this.player.x,this.player.y,this.chest.x,this.chest.y)<TILE*1.5){
        STATE.items.sword=true; STATE.itemCount++; loot(3); gain(this,20); saveProgress();
        this.chest.destroy(); this.chest=null;
        this.ui.showMessage('Elara’s edge glows blue. Open Bag to compare it with your weapon.');
        if(STATE.itemCount===3)this.ui.messageQueue.push('All three relics! Find Professor Elm near the village center.');
      }
    }
  }
}

// ===== UI SCENE (SNES-style overlay) =====
class UIScene extends Phaser.Scene {
  constructor() { super('UIScene'); }
  create() {
    this.textBox = this.add.graphics().setVisible(false).setScrollFactor(0).setDepth(100);
    this.msgText = this.add.text(16, GAME_H-58, '', {
      fontFamily:'Courier New', fontSize:'11px', color:'#fff4de',
      wordWrap:{width:GAME_W-32}, lineSpacing:3
    }).setScrollFactor(0).setDepth(101).setVisible(false);

    this.promptText = this.add.text(GAME_W-14, GAME_H-10, '▼', {
      fontFamily:'Courier New', fontSize:'9px', color:'#f0c840'
    }).setOrigin(1,1).setScrollFactor(0).setDepth(101).setVisible(false);
    this.tweens.add({targets:this.promptText, alpha:0.3, duration:350, yoyo:true, repeat:-1});

    // Inventory with item icons
    this.invContainer = this.add.container(0,0).setScrollFactor(0).setDepth(90);
    this.invBg = this.add.graphics().setScrollFactor(0);
    this.invText = this.add.text(6, 4, '', {
      fontFamily:'monospace', fontSize:'10px', backgroundColor:'#102539',padding:{x:4,y:3},color:'#ffedb4',
      stroke:'#000000', strokeThickness:2
    }).setScrollFactor(0).setDepth(90);

    this.lastHud=-1;
    this.goal=this.add.text(GAME_W-6,4,'',{fontFamily:'monospace',fontSize:'10px',backgroundColor:'#102539',padding:{x:4,y:3},color:'#ffedb4'}).setOrigin(1,0);
    this.messageQueue=[]; this.currentMessage='';
    this.displayedChars=0; this.charTimer=0; this.messageComplete=false;
  }

  update(time,delta) {
    const hud=STATE.itemCount+10*STATE.questStarted+20*STATE.inHouse+40*STATE.currentHouse;
    if(hud!==this.lastHud){
    this.lastHud=hud;
    this.goal.setText(STATE.inHouse && (STATE.currentHouse!==1 || STATE.items.sword)?'Exit · walk down':STATE.questStarted?'East road → Woods':STATE.itemCount===3?'Speak to Elm':!STATE.items.sword?(STATE.inHouse && STATE.currentHouse===1?'Find the chest':'Sword · NW cabin'):!STATE.items.shield?'Shield · NE rock':'Map · SW tree');
    const inv=[];
    if(STATE.items.sword) inv.push('⚔ Sword');
    if(STATE.items.shield) inv.push('🛡 Shield');
    if(STATE.items.map) inv.push('🗺 Map');
    this.invText.setVisible(inv.length>0).setText(inv.length>0?inv.join('  '):'');

    }
    if(STATE.showingMessage&&!this.messageComplete){
      this.charTimer+=delta;
      if(this.charTimer>=25){
        this.displayedChars+=Math.floor(this.charTimer/25);this.charTimer%=25;
        this.msgText.setText(this.currentMessage.substring(0,this.displayedChars));
        if(this.displayedChars>=this.currentMessage.length){
          this.messageComplete=true; this.promptText.setVisible(true);
        }
      }
    }
    if(STATE.showingMessage){
      const act=window.touchActionJust;
      if(act){
        window.touchActionJust=false;
        if(!this.messageComplete){
          this.msgText.setText(this.currentMessage);
          this.messageComplete=true;
          this.promptText.setVisible(true);
        } else if(this.messageQueue.length>0) this.showNextMessage();
        else this.hideMessage();
      }
    }
  }

  showMessage(t){this.messageQueue=[];this.startMessage(t);}
  showMessageSequence(m){this.messageQueue=m.slice(1);this.startMessage(m[0]);}

  startMessage(text) {
    STATE.showingMessage=true;
    this.currentMessage=text; this.displayedChars=0;
    this.charTimer=0; this.messageComplete=false;

    // SNES-style double-border text box
    this.textBox.clear();
    const bx=6, by=GAME_H-66, bw=GAME_W-12, bh=60;
    // Outer border (bright)
    this.textBox.lineStyle(2, C.uiBorderLt, 1);
    this.textBox.strokeRect(bx, by, bw, bh);
    // Fill
    this.textBox.fillStyle(C.textBg, 0.94);
    this.textBox.fillRect(bx+1, by+1, bw-2, bh-2);
    // Inner border (darker)
    this.textBox.lineStyle(1, C.uiBorder, 0.5);
    this.textBox.strokeRect(bx+3, by+3, bw-6, bh-6);
    // Corner accents
    const cx2 = [bx+2, bx+bw-4, bx+2, bx+bw-4];
    const cy2 = [by+2, by+2, by+bh-4, by+bh-4];
    for(let i=0;i<4;i++){
      this.textBox.fillStyle(C.uiBorderLt,0.6);
      this.textBox.fillRect(cx2[i],cy2[i],2,2);
    }

    this.textBox.setVisible(true);
    this.msgText.setText('').setPosition(16, GAME_H-58);
    this.msgText.setVisible(true);
    this.promptText.setVisible(false);
  }

  showNextMessage(){this.startMessage(this.messageQueue.shift());}
  hideMessage(){STATE.showingMessage=false;this.textBox.setVisible(false);this.msgText.setVisible(false);this.promptText.setVisible(false);}
}

function animateWalk(scene,vx,vy){
  const p=scene.player;
  if(!scene.shadow){
    scene.shadow=scene.add.ellipse(p.x,p.y+10,16,6,0x122338,.44).setDepth(4);
    scene.weapon=scene.add.graphics().setDepth(p.depth+1);
    scene.weaponId=-1;
  }
  const blade=scene.weapon,id=hero.gear[0];
  if(scene.weaponId!==id){
    scene.weaponId=id;
    const metal=parseInt(hues[catalog[id].rank].slice(1),16);
    blade.clear().fillStyle(0x132038).fillRect(-1,-7,3,13);
    if(weaponType()==='Sword'){
      blade.fillRect(-2,-10,5,11).fillStyle(metal).fillRect(-1,-10,3,10).fillStyle(0xfffae1).fillRect(-1,-11,1,10);
      blade.fillStyle(0xe7a34e).fillRect(-3,0,7,2).fillRect(-1,5,3,2);
    }else if(weaponType()==='Bow'){
      blade.clear().lineStyle(1,0xfff2c7).lineBetween(-2,-8,-2,8);
      blade.lineStyle(2,metal).beginPath().arc(-6,0,9,-1.14,1.14).strokePath();
      blade.fillStyle(0xab663b).fillRect(2,-2,2,4);
    }else{
      blade.fillStyle(0xe3ad6e).fillRect(0,-7,1,15).fillStyle(metal).fillRect(-2,-11,5,5);
      blade.fillStyle(0xfbffff).fillRect(-1,-11,2,3);
    }
  }
  const side=scene.facing==='left'?-1:1;
  blade.setPosition(p.x+side*8*p.scaleX,p.y+3+Math.round(Math.sin(scene.walkTimer*.25))).setScale(side*p.scaleX,p.scaleY);
  blade.rotation=side*(weaponType()==='Sword'?.6:.15);
  if(scene.scene.key==='OverworldScene'){
    if(!scene.compass?.scene){
      scene.compass=scene.add.triangle(0,0,0,0,10,5,0,10,0xffdd75).setDepth(18).setStrokeStyle(1,0x392528);
    }
    const [tx,ty]=STATE.questStarted?[432,242]:!STATE.items.sword?[136,136]:!STATE.items.shield?[360,168]:!STATE.items.map?[136,360]:[264,216];
    const a=Math.atan2(ty-p.y,tx-p.x),dist=Math.hypot(ty-p.y,tx-p.x);
    const reach=Math.min(46,dist*.6)+Math.sin(scene.time.now*.005)*2;
    scene.compass.setPosition(p.x+Math.cos(a)*reach,p.y+Math.sin(a)*reach).setRotation(a).setVisible(dist>26&&!STATE.showingMessage);
  }
  scene.shadow.setPosition(p.x,p.y+10);
  const dist=Math.hypot(p.x-(scene.lastX??p.x),p.y-(scene.lastY??p.y));
  scene.lastX=p.x;scene.lastY=p.y;
  if(vx||vy)scene.walkTimer+=Math.min(dist,5);
  else scene.walkTimer=0;
  const frame=Math.floor(scene.walkTimer/6)%4;
  const pose=heroKey(hero.job,scene.facing+(frame?'_'+frame:''));
  if(p.texture.key!==pose)p.setTexture(pose);
  if(!lowMotion.matches && !lean && dist>.1 && dist<6 && frame!==scene.lastFrame && frame%2){
    const dust=scene.add.rectangle(p.x-3,p.y+10,3,2,STATE.phase==='woods'?0x85ddd1:0xffdb97,.6).setDepth(5);
    scene.tweens.add({targets:dust,alpha:0,x:dust.x-4,y:dust.y-4,duration:210,onComplete:()=>dust.destroy()});
  }
  scene.lastFrame=frame;
  if(vx&&vy)p.body.velocity.scale(Math.SQRT1_2);
}
function fireflies(scene,w,h,n){
  if(lowMotion.matches)return;
  if(lean)n=Math.ceil(n/3);
  if(!scene.textures.exists('mote')){
    const t=scene.textures.createCanvas('mote',6,6);
    t.context.fillStyle='#ffda5238';t.context.fillRect(1,1,4,4);
    t.context.fillStyle='#fff1a0';t.context.fillRect(2,2,2,2);t.refresh();
  }
  for(let i=0;i<n;i++){
    const dot=scene.add.image(Math.random()*w,Math.random()*h,'mote').setDepth(7);
    scene.tweens.add({targets:dot,x:'+=8',y:'-=13',alpha:0,duration:1200+Math.random()*1900,repeat:-1,yoyo:true});
  }
}
function caption(scene,x,y,t,size=11){
  return scene.add.text(x,y,t,{fontFamily:'monospace',fontSize:size+'px',color:'#ffedc2',
    align:'center',backgroundColor:'#0a192c',padding:{x:6,y:4}}).setOrigin(.5).setDepth(15);
}
class Woods extends Phaser.Scene{
  constructor(){super('Woods')}
  create(){
    STATE.phase='woods'; STATE.combatActive=false;
    this.cameras.main.setBackgroundColor('#142838');
    const rng=new Phaser.Math.RandomDataGenerator(['darkwoods']);
    const ground=this.add.graphics();
    grove(this,rng);
    ground.setDepth(1);
    for(const [name,color] of [['coldLight','110,220,255'],['fireLight','255,179,44']]){
      if(this.textures.exists(name))continue;
      const tex=this.textures.createCanvas(name,56,56),c=tex.context;
      const light=c.createRadialGradient(28,28,1,28,28,28);
      light.addColorStop(0,'rgba('+color+',.98)');
      light.addColorStop(.4,'rgba('+color+',.42)');
      light.addColorStop(1,'rgba('+color+',0)');
      c.fillStyle=light;c.fillRect(0,0,56,56);tex.refresh();
    }
    this.lamps=[[84,68],[138,182],[270,94]].map(([x,y],i)=>{
      ground.fillStyle(0x192335).fillRect(x-2,y-6,5,16).fillRect(x-6,y-10,13,12);
      ground.fillStyle(0xaa673d).fillRect(x-1,y,2,9).fillTriangle(x-8,y-9,x,y-15,x+8,y-9);
      ground.fillStyle(0xffca74).fillRect(x-5,y,10,1).fillRect(x-1,y-15,2,2);
      const glow=this.add.image(x,y-5,'coldLight').setDepth(2);
      const lamp=this.add.rectangle(x,y-4,7,8,0xfdd575).setDepth(3);
      this.tweens.add({targets:glow,alpha:.55,yoyo:true,duration:820,repeat:-1});
      return {x,y,glow,lamp};
    });

    freeze(this,ground,'lantern-housings');
    this.player=this.physics.add.sprite(48,128,'player_right').setDepth(9);
    this.walkTimer=0;this.facing='right';this.shadow=null;this.lastX=this.lastY=null;
    this.cursors=this.input.keyboard.createCursorKeys();
    this.lastHint=null;
    this.enterKey=this.input.keyboard.addKey('ENTER');
    this.hint=caption(this,192,15,'');
    this.makeFight();
    fireflies(this,384,256,20);
    trackRoom(this);
    this.refreshLamps();
    this.cameras.main.fadeIn(400);
  }
  makeFight(){
    this.won=false;this.foes=[];this.target=null;
    this.fx=this.add.graphics().setDepth(12);
    this.report=caption(this,192,241,'',10);
    this.reportUntil=0;this.battleTime=0;
    this.sites=[[107,64],[90,176],[142,120],[269,70],[299,187],[330,168]];
    this.sites.forEach(([x,y],i)=>{
      if(hero.kills&(1<<i))return;
      const boss=i===5;
      const body=this.add.image(x,y,'enemy_goblin').setScale(boss?.69:.37).setDepth(7);
      if(!boss)body.setTint(i%2?0x98ddff:0xffb596);
      const hp=(boss?235:65+i*9)+Math.min(100,hero.hunt)*(boss?40:8);
      this.foes.push({x,y,i,boss,body,hp:Math.max(1,Math.min(hp,hero.wounds[i]||hp)),max:hp,locked:boss});
    });
    this.say(hero.hunt?'Hunt '+hero.hunt+' · Clear the woods':'Light three lanterns · Defeat five guards');
    this.lastHint=null;
    
  }
  say(t){this.lastReport=null;this.report.setText(t);this.reportUntil=this.time.now+2300}
  pop(x,y,t,color='#ffdf90'){
    const a=this.add.text(x,y,t,{fontSize:'11px',fontFamily:'monospace',color,stroke:'#0b1724',strokeThickness:3}).setOrigin(.5).setDepth(19);
    this.tweens.add({targets:a,y:y-23,alpha:0,duration:730,onComplete:()=>a.destroy()});
  }
  pulse(x,y,r,color){
    const ring=this.add.circle(x,y,r,color,.13).setStrokeStyle(3,color).setDepth(10).setScale(.12);
    this.tweens.add({targets:ring,scale:1,alpha:0,duration:350,onComplete:()=>ring.destroy()});
  }
  hit(f,dmg){
    if(f.dead||f.locked)return;
    f.hp=Math.max(0,f.hp-dmg);hero.wounds[f.i]=f.hp;
    this.pop(f.x,f.y-14,'−'+dmg);
    f.body.setAlpha(.35);this.time.delayedCall(95,()=>{if(!f.dead)f.body.setAlpha(1)});
    if(f.hp)return;
    f.dead=true;f.body.destroy();hero.kills|=1<<f.i;
    this.pulse(f.x,f.y,23,0xffce79);
    const drop=[6,7,8,9,null,10+hero.job][f.i];
    if(drop!==null&&!hero.bag.includes(drop)&&!hero.gear.includes(drop)){
      loot(drop);this.say('Found '+catalog[drop].name+' · Open Bag');
    }else{hero.potions=Math.min(9,hero.potions+1);this.say('Health potion +1')}
    const xp=(f.boss?80:22)+hero.hunt*3;
    this.pop(f.x,f.y+7,'+'+xp+' XP','#97ffcf');
    gain(this,xp);updateVitals();saveProgress();
    if(f.boss){
      this.won=true;el('route').hidden=true;this.player.setVelocity(0);this.say('The way to Maplehollow is clear!');
      this.time.delayedCall(1400,()=>this.scene.start('Homecoming'));
    }
  }
  challenge(f){
    if(this.won||STATE.combatActive||f.dead||f.locked)return;
    this.player.setVelocity(0);this.target=this.walkTo=null;this.lastHint=null;
    STATE.combatActive=true;
    hero.duel??={id:f.i,turn:1,cd:0,focus:0};
    clearControls();held.clear();saveProgress();
    this.scene.launch('Duel',{woods:this,f});
    this.scene.pause();
  }
  field(act){
    const g=this.fx,p=this.player;
    const ready=STATE.lights===7&&(hero.kills&31)===31;
    let nearest=null,reach=41;
    for(const f of this.foes){
      if(f.dead)continue;
      const locked=f.boss&&!ready;
      if(f.locked!==locked||this.lastHint===null)f.body.setAlpha(locked?.45:1);
      f.locked=locked;
      if(!lowMotion.matches)f.body.y=f.y+1.5*Math.sin(this.time.now*.004+f.i);
      const d=Math.hypot(p.x-f.x,p.y-f.y);
      if(!f.locked&&d<reach){nearest=f;reach=d}

    }
    if(hero.duel){
      const saved=this.foes.find(f=>!f.dead&&f.i===hero.duel.id&&!f.locked);
      if(saved)return this.challenge(saved);
      delete hero.duel;
    }
    if(this.target?.locked){this.say('Light all lanterns and clear the guards');this.target=null}
    if(this.target&&Math.hypot(p.x-this.target.x,p.y-this.target.y)<38)return this.challenge(this.target);
    const i=this.lamps.findIndex((l,k)=>!(STATE.lights&(1<<k))&&Math.hypot(l.x-p.x,l.y-p.y)<28);
    if(i>=0&&(act||this.walkTo===this.lamps[i])){
      this.walkTo=null;
      STATE.lights|=1<<i;this.refreshLamps();gain(this,16);saveProgress();
      this.tweens.add({targets:this.lamps[i].glow,scale:1.6,yoyo:true,duration:320});
      this.say('Lantern lit · +16 XP');
    }else if(nearest&&act)return this.challenge(nearest);
    const walking=!!(this.walkTo||this.target);
    const key=STATE.lights+8*hero.kills+512*(1+(nearest?.i??-1))+4096*(i>=0&&!act)+8192*walking;
    if(this.lastHint!==key){
      this.lastHint=key;
      el('route').textContent=walking?'Stop':'Guide';
      const king=this.foes.find(f=>f.boss&&!f.dead);
      g.clear();
      if(king){
        const {x,y}=king;
        if(king.locked)g.lineStyle(1,0x8ce6dc,.7).strokeCircle(x,y,26);
        g.fillStyle(0xffc95c).fillRect(x-7,y-20,15,3);
        for(const dx of [-7,-1,5])g.fillRect(x+dx,y-24,3,5);
      }
      if(nearest)g.lineStyle(1,0xffda8b).strokeEllipse(nearest.x,nearest.y+10,29,10);
      const left=this.foes.filter(f=>!f.dead&&!f.boss).length;
      this.hint.setText(i>=0&&!act?'A / Space · Light lantern':nearest?'A / Space · Fight '+foeNames[nearest.i]:ready?'Challenge the Thorn King':'Lanterns '+this.lamps.filter((_,k)=>STATE.lights&(1<<k)).length+'/3   ·   Guards '+(5-left)+'/5');
    }
    if(this.time.now>this.reportUntil){
      this.report.setText('Tap a foe or approach and press A / Space');
      this.reportUntil=Infinity;
    }
  }
  refreshLamps(){
    this.lamps.forEach(({glow,lamp},i)=>{
      glow.setTexture(STATE.lights&(1<<i)?'fireLight':'coldLight');
      lamp.setFillStyle(STATE.lights&(1<<i)?0xffce62:0x9ddfff);
    });
  }
  update(time,delta){
    if(this.won)return;
    const d=drive(this);
    let vx=Number(!!(d.right||this.cursors.right.isDown))-Number(!!(d.left||this.cursors.left.isDown));
    let vy=Number(!!(d.down||this.cursors.down.isDown))-Number(!!(d.up||this.cursors.up.isDown));
    const p=this.player;
    if(vx||vy)this.facing=vx?(vx>0?'right':'left'):(vy>0?'down':'up');
    const x=Phaser.Math.Clamp(p.x,36,348),y=Phaser.Math.Clamp(p.y,42,212);
    if(x!==p.x||y!==p.y)p.body.reset(x,y);
    if(y<102||y>136){
      if(x>167&&x<216)p.body.reset(x<192?167:216,y);
    }else if(x>167&&x<216&&((y<106&&vy<0)||(y>132&&vy>0)))vy=0;
    const speed=SPEED+Math.min(24,stats().dexterity*.45);
    p.setVelocity(vx*speed,vy*speed);animateWalk(this,vx,vy);
    const act=window.touchActionJust;
    window.touchActionJust=false;
    this.field(act);
  }
}
const foeNames=['Briar Scout','Mist Archer','Bridge Guard','Ash Seer','Thorn Knight','Thorn King','Rime Wolf','Dusk Owl','Ember Stag','Veil Drake','Bell Knight','Aurora Moth'];
let fastBattle=false;
try{fastBattle=localStorage.getItem('gmf.journey.fast')==='1'}catch{}
function syncPace(){
 const button=el('pace');
 button.textContent=fastBattle?'2×':'1×';
 button.setAttribute('aria-pressed',String(fastBattle));
}
el('pace').onclick=()=>{
 el('pace').blur();
 fastBattle=!fastBattle;syncPace();
 try{localStorage.setItem('gmf.journey.fast',fastBattle?'1':'0')}catch{}
};
class Duel extends Phaser.Scene{
  constructor(){super('Duel')}
  create({woods,f}){
    this.lastBeat=0;this.woods=woods;this.f=f;this.busy=false;this.index=0;this.direction=0;
    el('route').hidden=true;
    this.oldTips=el('tips').textContent;this.oldGuide=el('guide').textContent;
    el('tips').textContent='1 Attack · 2 Class skill · 3 Guard · 4 Potion · Arrows and Space to select';
    el('guide').textContent='Skills and heavy counters each earn 1 Focus. At 2, Attack becomes Flare for double damage.';
    el('bag').hidden=true;el('pace').hidden=false;syncPace();
    this.cameras.main.setBackgroundColor('#0a192c');
    if(f.peak)peakBackdrop(this);
    else if(!this.textures.exists('arena')){
    // === Detailed battle background ===
    const bg=this.add.graphics();
    const rng=new Phaser.Math.RandomDataGenerator(['maple']);
    for(let y=0;y<150;y++){
      const f=y/150;
      bg.fillStyle((40+Math.floor(212*f))<<16|(64+Math.floor(123*f))<<8|146).fillRect(0,y,384,1);
    }
    bg.fillStyle(0xffebae).fillCircle(198,93,32);
    for(let i=0;i<28;i++)bg.fillStyle(0xffdbb6,.64).fillRect(rng.between(0,384),rng.between(39,99),rng.between(18,82),rng.between(1,3));
    for(let k=0;k<3;k++)for(let x=0;x<384;x++){
      const y=95+k*19+Math.floor(Math.sin(.025*x+3*k)*17+Math.cos(.07*x)*6+rng.frac()*3);
      bg.fillStyle([0x79618c,0x454c78,0x243752][k]).fillRect(x,y,1,100);
    }
    for(let x=0;x<384;x+=7){
      const h=rng.between(12,42);
      bg.fillStyle(0x142942).fillTriangle(x-9,147,x,147-h,x+10,147);
    }
    bg.fillStyle(0x854953).fillRect(0,147,384,110);
    for(let y=148;y<205;y+=7)for(let x=-10;x<385;x+=42){
      const a=x+((y/7|0)%2)*21;
      bg.fillStyle(0xb77666).fillRect(a,y,41,6);
      bg.fillStyle(0xf0ac72).fillRect(a,y,40,1);
    }
    for(const x of [93,292])bg.fillStyle(0x381f3c,.65).fillEllipse(x,174,86,13);


    freeze(this,bg,'arena');
    }else this.add.image(0,0,'arena').setOrigin(0);
    if(!f.peak&&!lowMotion.matches)for(let i=0;i<14;i++){
      const leaf=this.add.rectangle(Phaser.Math.Between(0,384),Phaser.Math.Between(46,144),4,2,0xffc577);
      this.tweens.add({targets:leaf,x:'-=65',y:'+=34',alpha:0,duration:1300+i*115,repeat:-1});
    }
    this.a=this.add.image(93,112,'duelist'+hero.job+weaponType()).setScale(1.85).setFlipX(true);
    this.b=f.peak?this.add.image(292,f.boss?111:114,beastArt(this,f.i)).setScale(f.boss?5.5:5):
      this.add.image(292,f.boss?109:121,'enemy_goblin').setScale(f.boss?1.96:1.6);
    if(!f.peak&&f.i%2&&!f.boss)this.b.setTint(0xade9ff);
    if(f.boss&&!f.peak)this.add.text(306,42,'♛',{fontSize:'22px',color:'#ffdf7a',stroke:'#48203b',strokeThickness:3}).setOrigin(.5);
    if(!lowMotion.matches)for(const sprite of [this.a,this.b])this.tweens.add({targets:sprite,y:'-=2',duration:810,yoyo:true,repeat:-1});
    this.add.rectangle(192,219,384,74,0x091924);
    this.add.rectangle(192,182,384,2,0xd7ac68);
    this.bars=this.add.graphics();
    this.names=[88,296].map(x=>caption(this,x,13,'',11));
    this.turn=caption(this,192,15,'',10);
    this.intent=caption(this,192,48,'',11);
    this.dial=f.i===10?Array.from({length:4},(_,k)=>this.add.rectangle(171+k*14,65,11,4,0x29385a)):null;
    this.beats=f.i===11?['Ward','Dive','Bloom','Strike','Dive'].map((name,i)=>{
      const x=192,y=72+i*17;
      const tile=this.add.rectangle(x,y,50,16,0x14253d);
      const text=this.add.text(x,y,name,{fontFamily:'monospace',fontSize:'11px'}).setOrigin(.5);
      return {tile,text};
    }):null;
    this.note=caption(this,192,196,'',11);
    this.buttons=Array.from({length:4},(_,i)=>{
      const x=49+i*95;
      const box=this.add.rectangle(x,231,91,42,0x193947);
      const label=this.add.text(x,231,'',{fontFamily:'monospace',fontSize:'12px',align:'center',lineSpacing:3}).setOrigin(.5);
      return {box,label};
    });
    this.input.on('pointerdown',p=>{if(p.y>=208&&p.y<=256&&p.x>=0&&p.x<384)this.play(Math.floor(p.x/96))});
    this.input.keyboard.on('keydown',e=>{
      if(e.repeat||this.busy)return;
      const k=e.code;
      if(['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(k))this.select(k==='ArrowLeft'||k==='ArrowUp'?-1:1);
      const choice={Digit1:0,Digit2:1,Digit3:2,Digit4:3,KeyQ:1,KeyG:2,KeyH:3,Space:this.index,Enter:this.index}[k];
      if(choice!==undefined){e.preventDefault();this.play(choice)}
    });
    this.draw();
  }
  update(){
    const d=window.touchDir,dir=d.left||d.up?-1:d.right||d.down?1:0;
    if(dir&&!this.direction&&!this.busy)this.select(dir);
    this.direction=dir;
    if(window.touchActionJust){window.touchActionJust=false;this.play(this.index)}
  }
  select(dir){this.index=(this.index+dir+4)%4;this.draw()}
  incoming(){
    if(this.f.peak){
      const turn=hero.duel.turn, i=this.f.i;
      if(i===11){
        const beat=(turn-1)%5,heavy=beat===1||beat===4,bloom=beat===2;
        const power=42+Math.min(90,hero.peak.rank*2);
        const armor=defense()+(hero.peak.trail===1?6:0);
        return {heavy,ward:beat===0,bloom,open:bloom,harm:Math.max(1,power*(bloom?3:heavy?2:1)-armor)};
      }
      const fury=i===9&&this.f.hp<=this.f.max/2;
      const heavy=i===10?turn%2===0:i===9?(turn%4===2||fury&&turn%4===3):i===6?turn%2===0:i===7?turn%4===3:turn%3===0;
      const power=[19,23,30,32,38][i-6]+Math.min(90,hero.peak.rank*2);
      const armor=defense()+(i>=8&&hero.peak.trail===1?6:0);
      const ward=(i===7||i===9||i===10)&&turn%4===1;
      return {heavy,harm:Math.max(1,power*(heavy?2:1)-armor),ward,open:i===10&&turn%4===3};
    }
    const heavy=(hero.duel.turn+(this.f.i%2))%3===0;
    const power=(this.f.boss?22:10+this.f.i)+Math.min(75,hero.hunt);
    return {heavy,harm:Math.max(1,power*(heavy?2:1)-defense())};
  }
  strike(){
    return damage()+(this.f.i>=8&&hero.peak.trail===0?12:0);
  }
  moves(){
    const {heavy,ward,open}=this.incoming();
    const hit=hero.duel.focus===2?2*this.strike():ward?Math.ceil(this.strike()/2):this.strike();
    const bonus=n=>open?Math.floor(n*1.5):n;
    return [bonus(hit),bonus(this.skillPower()),heavy?this.strike():0,0];
  }
  forecast(i,moves=this.moves(),intent=this.incoming()){
    const {heavy,harm,bloom}=intent;
    const dealt=moves[i];
    const win=dealt>=this.f.hp;
    const healed=i===3?Math.min(STATE.playerMaxHP-STATE.playerHP,Math.ceil(STATE.playerMaxHP*.55)):0;
    const cancel=i===0&&hero.duel.focus===2&&bloom;
    const taken=win||cancel?0:i===2?(heavy?0:Math.ceil(harm*.25)):
      i===1&&hero.job===2?0:i===1&&hero.job===0?Math.floor(harm/2):harm;
    return {dealt,taken,win,after:STATE.playerHP+healed-taken};
  }
  skillPower(){
    const s=stats();
    return this.strike()+[s.strength,s.dexterity*2+6,s.magic+3][hero.job];
  }
  draw(){
    const f=this.f,d=hero.duel,{heavy,harm,open}=this.incoming();
    const g=this.bars;g.clear();
    [STATE.playerHP,f.hp].forEach((hp,i)=>{
      const x=6+208*i;
      g.fillStyle(0x091924).fillRoundedRect(x,2,164,30,4);
      g.fillStyle(0x402c3a).fillRect(x+6,22,152,6);
      g.fillStyle(i?0xff9065:0x82e2c0).fillRect(x+6,22,152*hp/(i?f.max:STATE.playerMaxHP),6);
      this.names[i].setText((i?foeNames[f.i]:profession().name)+'  '+hp+'/'+(i?f.max:STATE.playerMaxHP));
    });
    this.turn.setText('T'+d.turn);
    const charged=d.focus===2;
    const bloom=this.incoming().bloom;
    this.beats?.forEach(({tile,text},k)=>{
      const active=k===(d.turn-1)%5;
      tile.setVisible(true);text.setVisible(true);
      if(this.lastBeat===d.turn)return;
      tile.setFillStyle(active?0xffde9d:0x14253d);
      text.setColor(active?'#1b1830':'#d0fdee');
    });
    this.lastBeat=d.turn;
    const battleLabel='Turn '+d.turn+'. '+foeNames[f.i]+', '+f.hp+' HP. '+(bloom?'Bloom':heavy?'Heavy hit':open?'Exposed':this.incoming().ward?'Ward':'Strike')+', '+harm+' incoming. You have '+STATE.playerHP+' HP. Focus '+d.focus+' of 2. ';
    if(this.dial)this.dial.forEach((tick,k)=>tick.setFillStyle(k===(d.turn-1)%4?0xffe192:0x21315a));
    this.intent.setText((bloom?'BLOOM':open?'EXPOSED':heavy?(f.i===10?'CHIME':(f.i===9||f.i===11)?'DIVE':'HEAVY HIT'):this.incoming().ward?'WARD':'Strike')+' · '+harm+' damage').setColor(heavy?'#ffb475':'#ffedc2');
    const moves=this.moves();
    const intent=this.incoming();
    const forecasts=moves.map((_,i)=>this.forecast(i,moves,intent));
    const finish=forecasts.findIndex((v,i)=>v.win&&!(i===1&&d.cd));
    const danger=harm>=STATE.playerHP;
    const tip=finish>=0?[charged?'Flare':'Attack','Skill','Guard'][finish]+' wins before the enemy hits':
      bloom?(charged?'Flare cancels Bloom · Triple hit':'Guard reduces Bloom damage'):
      f.i===11&&d.turn%5===1&&!d.cd?'Use skill to charge for Bloom':
      heavy?'Guard to counter for '+moves[2]+' damage':danger?'Lethal strike · Check HP':
      open?'Exposed · Deal 50% more damage':charged?'Flare · Double hit, ignores wards':this.incoming().ward?'Ward · Skills and Flare pierce':'Skill or counter builds Focus';
    this.note.setText(tip+' · Focus '+d.focus+'/2').setColor(danger&&finish<0?'#ffb475':'#ffedc2');
    const net=forecasts[3].after-STATE.playerHP;
    const lines=[(charged?'Flare':'Attack')+'\n'+moves[0]+' dmg',profession().skill+'\n'+(d.cd?d.cd+' turn'+(d.cd>1?'s':''):moves[1]+' dmg'),'Guard\n'+(heavy?moves[2]+' dmg':Math.ceil(harm*.25)+' HP lost'),'Potion ×'+hero.potions+'\n'+(net>0?'+':'')+net+' net HP'];
    const preview=forecasts[this.index];
    el('guide').textContent='Focus '+d.focus+'/2 · '+(this.index===1&&d.cd?'Skill recharging':this.index===3&&(!hero.potions||STATE.playerHP===STATE.playerMaxHP)?'Potion unavailable':preview.win?'Finishing blow':preview.after<=0?'This move leads to defeat':preview.after+' HP after this turn');
    const choices=[];
    this.buttons.forEach(({box,label},i)=>{
      const off=i===1&&d.cd||i===3&&(!hero.potions||STATE.playerHP===STATE.playerMaxHP);
      box.setFillStyle(i===this.index?0x36586a:0x142f40).setStrokeStyle(i===this.index?2:1,i===this.index?0xffd782:0x426378);
      if(i===0&&charged)box.setFillStyle(0x68395d).setStrokeStyle(2,0xffcf7a);
      const result=forecasts[i];
      if(i===3&&off)lines[i]=hero.potions?"Potion ×"+hero.potions+"\nFull HP":"Potion\nEmpty";
      if(!off&&(result.win||result.after<=0)){
        const color=result.win?0x18493e:0x572936;
        box.setFillStyle(color);
        lines[i]=lines[i].split('\n')[0]+'\n'+(result.win?'WIN':'KO risk');
      }
      choices.push((this.index===i?'Selected ':'')+(i+1)+'. '+lines[i].replace('\n',', ')+(off?', unavailable':''));
      label.setText(lines[i]).setColor(off?'#8c9fa7':i===this.index?'#ffdf91':'#dbfff4');
    });
    el('battle-summary').textContent=battleLabel+choices.join('. ');
  }
  play(i){
    if(this.busy||!STATE.combatActive||!Number.isInteger(i)||i<0||i>3)return;
    const d=hero.duel,f=this.f;
    if(i===1&&d.cd){this.note.setText('Skill recharging · Choose another move');return}
    if(i===3&&(!hero.potions||STATE.playerHP===STATE.playerMaxHP)){this.note.setText(hero.potions?'Already at full health':'No potions left');return}
    this.index=i;this.draw();this.busy=true;
    this.beats?.forEach(({tile,text})=>{tile.setVisible(false);text.setVisible(false)});
    const {heavy}=this.incoming();
    const {dealt,taken,win,after}=this.forecast(i);
    const flare=i===0&&d.focus===2;
    this.note.setText([flare?'Solar Flare':catalog[hero.gear[0]].name,profession().skill,heavy?'Guard · Counter':'Brace · Reduced damage','Health potion'][i]);
    // Sample the preference once per move. Changes during a hit apply next turn.
    const speed=fastBattle?2:1;
    this.tweens.timeScale=speed;
    const reduced=lowMotion.matches;
    if(!reduced)this.tweens.add({targets:this.a,x:i===3||!dealt?93:132,yoyo:true,duration:145});
    if(!reduced&&flare){
      for(let k=0;k<3;k++){
        const ray=this.add.rectangle(100,108+(k-1)*12,68,3,k===1?0xfffac3:0xff86ac).setAngle((1-k)*4);
        this.tweens.add({targets:ray,x:294,y:110,duration:170,delay:k*12,onComplete:()=>ray.destroy()});
      }
    }
    if(!reduced&&dealt&&i===1&&hero.job===1){
      for(const n of [-1,0,1]){
        const dart=this.add.graphics();
        dart.fillStyle(0xffedc4).fillRect(-22,-1,22,2).fillTriangle(-4,-4,5,0,-4,4);
        dart.fillStyle(0x64ffd2).fillRect(-22,-3,6,6);
        dart.setPosition(132,107+n*6).setAngle(6*n);
        this.tweens.add({targets:dart,x:295,y:110+n*20,duration:145,delay:(n+1)*28,onComplete:()=>dart.destroy()});
      }
    }
    const flash=(actor,color)=>{
      actor.setTintFill(color);
      this.time.delayedCall(100/speed,()=>{actor.clearTint();if(actor===this.b&&!f.peak&&f.i%2&&!f.boss)actor.setTint(0xade9ff)});
    };
    this.time.delayedCall(165/speed,()=>{
      if(i===3||!dealt)flash(this.a,0x92ffcb);
      else{
        flash(this.b,i===1?profession().color:0xffeec8);
        this.note.setText('You deal '+Math.min(f.hp,dealt)+' damage');
        this.bars.fillStyle(0x402c3a).fillRect(220,22,152,6);
        this.bars.fillStyle(0xff9065).fillRect(220,22,152*Math.max(0,f.hp-dealt)/f.max,6);
        this.names[1].setText(foeNames[f.i]+'  '+Math.max(0,f.hp-dealt)+'/'+f.max);
        if(!reduced){
          const hit=this.add.graphics().setPosition(292,116);
          const color=i===1?profession().color:0xffefb1;
          if(i===1&&hero.job===2){
            for(let j=0;j<8;j++){
              const a=j*Math.PI/4,x=Math.cos(a),y=Math.sin(a);
              hit.fillStyle(0xbdfbff,.92).fillTriangle(8*y,-8*x,53*x,53*y,-8*y,8*x);
              hit.fillStyle(0x7fa7ff,.8).fillTriangle(0,0,53*x,53*y,-8*y,8*x);
            }
          }else if(i===1&&hero.job===1){
            hit.lineStyle(3,color).strokeCircle(0,0,24).strokeCircle(0,0,40);
          }else{
            hit.fillStyle(color).fillTriangle(-45,46,38,-55,6,0);
            if(i===1||flare)hit.fillTriangle(47,46,-44,-56,-9,-2);
          }
          hit.setScale(.55);
          this.tweens.add({targets:hit,alpha:0,scale:1.5,duration:260,onComplete:()=>hit.destroy()});
        }
      }
    });
    this.time.delayedCall(430/speed,()=>{
      if(win){this.leave();this.woods.hit(f,dealt);return}
      if(!reduced&&f.i===11&&this.incoming().bloom){
        const x=flare?292:93;
        for(let k=0;k<12;k++){
          const angle=k*Math.PI/6;
          const petal=this.add.ellipse(x,109,16,5,k%2?0xff9cdf:0x77ffe5).setRotation(angle);
          this.tweens.add({targets:petal,x:x+60*Math.cos(angle),y:109+55*Math.sin(angle),alpha:0,duration:390,onComplete:()=>petal.destroy()});
        }
      }
      if(!reduced&&f.i===10&&heavy){
        for(const radius of [12,23]){
          const wave=this.add.circle(292,110,radius,0,0).setStrokeStyle(2,0xffedb0);
          this.tweens.add({targets:wave,scale:4,alpha:0,duration:360,onComplete:()=>wave.destroy()});
        }
      }
      if(!reduced&&(taken||i===2))this.tweens.add({targets:this.b,x:256,duration:125,yoyo:true});
      this.note.setText(taken?'Enemy hits for '+taken+' HP':i===2?'Blocked!':flare?'Bloom shattered!':'Frozen · Enemy skips a turn');
      if(taken)flash(this.a,0xff9160);
      else if(i===2){
        flash(this.a,0x8cffe7);
        if(!reduced){
          const shield=this.add.graphics().setPosition(98,118);
          shield.lineStyle(3,0x98fff1).strokeCircle(0,0,42);
          shield.lineStyle(1,0xffdc9b).strokeCircle(0,0,47);
          this.tweens.add({targets:shield,alpha:0,scale:1.38,duration:380,onComplete:()=>shield.destroy()});
        }
      }
      else flash(this.b,0x9cebff);
    });
    // Commit both sides together so a reload can never skip the reply.
    if(!win)this.time.delayedCall(900/speed,()=>{
      if(i===3)hero.potions--;
      f.hp-=dealt;if(f.peak)hero.peak.wound=f.hp;else hero.wounds[f.i]=f.hp;
      if(i===0&&d.focus===2)d.focus=0;
      else if(i===1||i===2&&heavy)d.focus=Math.min(2,(d.focus||0)+1);
      d.turn++;d.cd=i===1?2:Math.max(0,d.cd-1);
      STATE.playerHP=after;
      if(STATE.playerHP<=0){
        STATE.playerHP=STATE.playerMaxHP;
        this.leave();
        if(f.peak)this.woods.revive();
        else{this.woods.player.body.reset(47,120);this.woods.say('Revived · Enemy wounds remain')}
      }else{this.busy=false;this.index=0;this.draw()}
      updateVitals();saveProgress();
    });
  }
  leave(){
    delete hero.duel;STATE.combatActive=false;clearControls();held.clear();
    el('bag').hidden=false;el('pace').hidden=true;el('battle-summary').textContent='';el('tips').textContent=this.oldTips;el('guide').textContent=this.oldGuide;
    el('route').hidden=STATE.phase!=='woods';
    this.woods.cursors.space.reset();this.woods.enterKey.reset();
    this.scene.resume(this.woods.scene.key);this.scene.stop();
  }
}

class Homecoming extends Phaser.Scene{
  constructor(){super('Homecoming')}
  create(){
    STATE.phase='end';STATE.combatActive=false;this.shadow=null;
    this.cameras.main.setBackgroundColor('#152339');
    const g=this.add.graphics();
    for(let y=0;y<156;y++){
      const t=y/156;
      g.fillStyle((42+Math.floor(210*t))<<16|(52+Math.floor(122*t))<<8|108).fillRect(0,y,384,1);
    }
    g.fillStyle(0xffe8a6).fillCircle(254,91,19);
    for(let x=0;x<384;x++){
      const y=110+Math.floor(14*Math.sin(x*.04)+7*Math.cos(x*.06));
      g.fillStyle(0x505275).fillRect(x,y,1,60);
    }
    g.fillStyle(0x2c594e).fillRect(0,142,384,52);
    for(let x=0;x<384;x+=16)if(x<132||x>242)this.add.image(x,139,'tree').setScale(2);
    freeze(this,g,'dawn').setDepth(-1);
    for(const x of [58,326]){
      this.add.image(x,122,'houseRoof').setScale(3,2);
      this.add.image(x,151,'window').setScale(3,2);
    }
    this.player=this.add.sprite(99,157,'player_right').setScale(1.6).setDepth(10);
    this.add.image(216,157,'player_left').setScale(1.6).setTint(0xff99ce);
    for(const [x,y] of [[259,149],[279,157],[299,148]])this.add.image(x,y,'professor').setTint(0xffdbb7);
    this.facing='right';this.walkTimer=0;
    this.tweens.add({targets:this.player,x:179,duration:1500,onUpdate:()=>animateWalk(this,1,0),onComplete:()=>animateWalk(this,0,0)});
    fireflies(this,384,180,18);
    caption(this,192,26,'MAPLEHOLLOW  ·  DAWN',15);
    caption(this,192,213,'Elara lowers her lantern. “You found my letter!”\nBehind her, the missing villagers step into the light.\nTogether you lead them home.',11);
    caption(this,192,245,'THE END   ·   3 RELICS   ·   3 LANTERNS',10);
    this.cameras.main.fadeIn(700);
    if(!hero.peak)restorePeak(hero);
    el('peak').hidden=false;
    el('peak').onclick=()=>{
      if(panel.open)return;
      el('peak').hidden=el('hunt').hidden=true;
      clearControls();held.clear();
      this.scene.start('Summit');
    };
    el('hunt').hidden=false;
    el('hunt').onclick=()=>{
      if(panel.open)return;
      el('peak').hidden=el('hunt').hidden=true;hero.hunt++;hero.kills=0;hero.wounds={};STATE.lights=0;STATE.playerHP=STATE.playerMaxHP;
      hero.potions=Math.max(3,hero.potions);
      this.scene.start('Woods');
    };
    trackRoom(this);
    el('guide').textContent='Climb Lantern Peak for legendary gear or hunt again in Thornwood.';
    el('tips').textContent='Lantern Peak • Two trails and a new boss   /   Hunt again • Stronger enemies';
  }
}

// Lantern Peak. An optional two-encounter expedition beyond Maplehollow.
// Keep the expedition independent of the six Thornwood kill flags.
function restorePeak(h) {
  const s=h.peak||{};
  // An older save can have an encounter in progress on any ascent.
  // Preserve that boss until its reward is claimed.
  const rank=Phaser.Math.Clamp(s.rank|0,0,9999);
  const underway=[0,1].includes(s.trail);
  hero.peak={
    rank,
    trail:[0,1].includes(s.trail)?s.trail:null,
    stage:s.stage===1&&[0,1].includes(s.trail)?1:0,
    wound:Math.max(0,s.wound|0),
    // Keep pre-Eclipse encounters intact if an old save is mid-climb.
    eclipse:underway?s.eclipse===true:rank%4===1,
    bell:underway?s.bell===true:rank%4===2,
    aurora:underway?s.aurora===true:rank%4===3,
    active:!!s.active
  };
}
function peakFoe(){
  const s=hero.peak, boss=!!s.stage, i=boss?(s.aurora?11:s.bell?10:s.eclipse?9:8):6+s.trail;
  const max=[172,145,340,415,505,670][i-6]+Math.min(100,s.rank)*(boss?35:16);
  return {i,boss,peak:true,max,hp:Phaser.Math.Clamp(s.wound||max,1,max)};
}
function peakBackdrop(scene){
  const {eclipse,bell,aurora}=hero.peak;
  landscape(scene,aurora?'silk-sky':bell?'bell-sky':eclipse?'eclipse':'aurora',384,256,(ctx,r)=>{
    const rand=new Phaser.Math.RandomDataGenerator(['night on the long trail']);
    const gradient=ctx.createLinearGradient(0,0,0,156);
    (aurora?['#100e34','#462477','#257e91','#ffcca6']:bell?['#061d39','#165074','#42b7ae','#e8ffe6']:eclipse?['#110d2b','#481c57','#bb365d','#ffb458']:['#0a142f','#243663','#83527b','#fead90']).forEach((c,i)=>gradient.addColorStop(i/3,c));
    r(0,0,384,256,gradient);
    for(let i=0;i<135;i++)r(rand.between(0,383),rand.between(0,112),1,1,'#cce7fc');
    for(let j=0;j<2;j++)for(let x=0;x<384;x+=2){
      const y=52+17*j+Math.round(11*Math.sin(x/41+j)+8*Math.cos(x/23));
      const g=ctx.createLinearGradient(0,y-rand.between(21,52),0,y);
      g.addColorStop(0,'#4debcc00');g.addColorStop(.86,aurora?(j?'#ff90ecc7':'#51ffdfa3'):eclipse?'#ffb85059':j?'#9ce4ff42':'#48ebc785');g.addColorStop(1,'#76ffe100');
      r(x,y-54,2,55,g);
    }
    for(const [radius,c] of [[24,'#ffeec31a'],[19,'#fff8bd29'],[14,'#ffedc6']]){
      for(let y=-radius;y<=radius;y++){
        const w=Math.round(Math.sqrt(radius*radius-y*y));r(247-w,77+y,w*2+1,1,c);
      }
    }
    if(aurora){
      // A crescent halo over the pass, with a mirrored chain of stars.
      for(let y=-32;y<=32;y++){
        const width=Math.round(Math.sqrt(1024-y*y));
        const gap=Math.round(Math.sqrt(Math.max(0,900-(y+6)**2)));
        r(192-width,90+y,Math.min(2*width,Math.max(0,width-gap+10)),1,'#f8ddffbc');
      }
      for(const side of [-1,1])for(let n=0;n<6;n++){
        const x=192+side*(49+23*n),y=80+Math.round(16*Math.sin(n));
        r(x-3,y,7,1,'#fdf5d5');r(x,y-4,1,9,'#fff6ce');
      }
    }
    if(bell){
      // The suspended dial behind the knight echoes the four-beat cycle.
      for(let a=0;a<48;a++){
        const rad=a*Math.PI/24;
        for(let n=32;n<(a%12===0?44:a%3===0?38:34);n++){
          r(192+Math.round(Math.cos(rad)*n),94+Math.round(Math.sin(rad)*n),2,2,a%12===0?'#ffd184':'#c4fff8');
        }
      }
      for(let y=-21;y<=21;y++){
        const w=Math.floor(Math.sqrt(441-y*y));r(192-w,94+y,w*2+1,1,'#c6fff5');
      }
    }
    if(eclipse){
      for(let y=-22;y<=22;y++){
        const w=Math.round(Math.sqrt(484-y*y));
        r(192-w,91+y,2*w+1,1,'#ffda76');
        if(Math.abs(y)<=20){
          const d=Math.round(Math.sqrt(400-y*y));
          r(192-d,90+y,2*d+1,1,'#281432');
        }
      }
    }
    for(let k=0;k<3;k++){
      for(let x=0;x<384;x++){
        const t=(x+39*k)%109;
        const a=Math.abs(t-54),y=Math.floor(67+k*26+a*.78+10*Math.sin(x*.035+k)+rand.between(0,2));
        r(x,y,1,190,(eclipse?['#88416b','#522951','#281b40']:['#516493','#334571','#172d50'])[k]);
        if(a<24&&k<2)r(x,y,1,Math.max(1,Math.floor((23-a)*.57+4*Math.sin(x*.54))),t>54?'#8ea9cf':'#ffe3c6');
      }
    }
    for(let x=0;x<398;x+=6){
      const h=rand.between(11,37);
      for(let y=0;y<h;y++){const w=Math.floor((y%9+y)/6);r(x-w,151-h+y,w*2+1,1,'#0c2039')}
    }
    r(0,148,384,108,bell?'#53989d':'#7296c3');r(0,150,384,2,'#f1f2ed');
    for(let i=0;i<180;i++)r(rand.between(0,384),rand.between(151,232),rand.between(2,24),1,i%3?'#98bddb':'#d9eefd');
    if(aurora)r(0,148,384,34,'#5e277f88');
    if(eclipse)r(0,148,384,34,'#93244366');
    r(0,181,384,75,'#0b1b32');
  });
  // One scene clock and a shared texture replace 36 independent shape tweens.
  if(lowMotion.matches)return;
  const flakes=Array.from({length:scene.scene.key==='Duel'?18:36},(_,i)=>scene.add.image(0,0,'__WHITE')
    .setDisplaySize(i%2+1,2).setTint(aurora?(i%2?0xffbeed:0x69ffe3):eclipse?0xffcd70:0xe6ffff));
  let age=0;
  const drift=(_,ms)=>{
    age+=Math.min(ms,50);
    for(let i=0;i<flakes.length;i++){
      const dot=flakes[i],visible=!lean||i<8;
      if(dot.visible!==visible)dot.setVisible(visible);
      if(!visible)continue;
      const t=(age/(2400+i*65)+i*.618)%1;
      dot.x=(i*97+400-t*36)%400;
      dot.y=175*((eclipse||aurora)?1-t:t);
      dot.alpha=Math.min(.85,5*t,5*(1-t));
    }
  };
  drift(0,0);
  scene.events.on('update',drift);
  scene.events.once('shutdown',()=>scene.events.off('update',drift));
}
// Original 24-pixel sprites. The high stag's branching antlers carry the last flame.
const beasts=[
[
'                  55',
'      3   3      554',
'     34  34     5543',
'    3443344     543',
'   35444433   3443',
'   46324443333443',
'  44334444444433',
' 155554555554443',
'   4555533334443',
'    455332223443',
'     3432   3343',
'     332    32 32',
'    452    452 452'
],[
'  4                 4',
'  55  3        3   55',
'  455 53      35  554',
'   45545555555545554',
'  33454333333345433',
'   344356336534443',
'  34443553355344443',
' 3443334466443334443',
' 4433435555553433344',
' 4334354545455343334',
' 33 345545455543  33',
' 3   3455555543    3',
'      23444432',
'       66  66'
],[
' 6        6        6',
' 66 6    656    6 66',
'  566     6     665',
'  65  6   6   6  56',
'   5566  656  6655',
'     556  6  655',
'    4  5566655  4',
'    5443446443445',
'     34544344543',
'       3632363',
'       3432343',
'      344535443',
'     34442524443',
'    3445336335443',
'    3433545453343',
'    3323345433233',
'    32 2344432 23',
'    32  23332  23',
'    42   232   24',
'   652         256'
],[
'                 65',
'            6  6543',
'       6   65454432',
'    6 56  65433432',
'   6465  654323432',
'  54443 6543222332',
' 446254354333  232',
'55443443443     32',
'  552344432      2',
'    55344332      4',
'     65444432     5',
'     654344432   45',
'    36543334443354',
'   34365433334443',
'   32  654432222',
'   42  32  332',
'  552  42   42',
'      552  552'
],[
'    6     5     6',
'    56   565   65',
'    4555555555554',
'     34444444443',
'     43322222334',
'  5  43266266234  5',
' 565 43222222234 565',
'544454445555544454445',
'433345566666665543334',
' 3432244556554422343',
'  32 34444544443 23',
' 553 34445654443 355',
' 4333444566654443334',
'  2 3444456544443 2',
'   344444454444443',
'  45555555555555554',
'  33333222222233333',
'    33   565   33',
'   4554   5   4554'
],
// Aurora Moth. Mirror a ten-pixel half wing around the thorax.
['66    5   ',
 '654    5  ',
 '46553   5 ',
 '346445  66',
 ' 345644 25',
 ' 235264456',
 '  23434435',
 '   2234366',
 '   3444355',
 '  34554336',
 ' 345665425',
 '  345543 6',
 '  43443  5',
 '  54 3    ',
 '  4       ',
 ' 5        ',
 '6         '].map(row=>row+[...row].reverse().join(''))
];
function beastArt(scene,i){
  const key='peak-'+i;
  if(scene.textures.exists(key))return key;
  const g=scene.make.graphics({add:false}),rows=beasts[i-6];
  const colors=i===11?[0,0x110f30,0x372763,0x9251bc,0x36e3c5,0xff91cb,0xfff5bb]:i===10?[0,0x06192c,0x10253a,0x225470,0x56cccb,0xffbc55,0xfff9c5]:i===9?[0,0x160e29,0x311842,0x73335e,0xd8546c,0xffb45a,0xfffaba]:[0,0x081529,0x142039,0x354475,i===7?0xab83bf:0x53adbd,0xe2fffa,0xffbc53];
  for(const edge of [1,0])rows.forEach((line,y)=>[...line].forEach((c,x)=>{
    if(+c)fr(g,x+2-edge,22-rows.length+y-edge,1+edge*2,1+edge*2,colors[edge?1:+c]);
  }));
  g.generateTexture(key,24,24);g.destroy();return key;
}
class Summit extends Phaser.Scene{
  constructor(){super('Summit')}
  create(){
    const s=hero.peak;
    s.active=true;STATE.phase='end';STATE.combatActive=false;
    this.lock=false;this.direction=0;this.index=s.trail??0;
    this.player=this.add.sprite(28,156,heroKey(hero.job,'right')).setDepth(4).setScale(1.6);
    this.facing='right';peakBackdrop(this);
    this.cursors=this.input.keyboard.createCursorKeys();this.enterKey=this.input.keyboard.addKey('ENTER');
    trackRoom(this);
    el('region').textContent='Lantern Peak';
    el('tips').textContent='← → Select   ·   Enter to climb   ·   I equipment   ·   Esc village';
    el('hunt').hidden=false;el('hunt').textContent='Village';
    el('hunt').onclick=()=>this.home();
    this.events.once('shutdown',()=>{el('hunt').hidden=true;el('hunt').textContent='Hunt again'});
    caption(this,192,19,(s.aurora?'AURORA  /  ASCENT ':s.bell?'FROST BELL  /  ASCENT ':s.eclipse?'ECLIPSE  /  ASCENT ':'LANTERN PEAK  /  ASCENT ')+(s.rank+1),13);
    this.message=caption(this,192,44,'',10);
    this.options=s.trail===null?[0,1]:[s.trail];
    this.cards=this.options.map(trail=>{
      const x=this.options.length===1?192:trail?285:99,i=s.stage?peakFoe().i:6+trail;
      this.add.ellipse(x,169,60,9,0x243455,.55);
      this.add.image(x,169,beastArt(this,i)).setOrigin(.5,.9).setScale(s.stage?5:4);
      const box=this.add.rectangle(x,218,this.options.length===1?350:178,56,0x14354a);
      const name=foeNames[i],bonus=trail?'Owl · +6 armor':'Wolf · +12 attack';
      const line=s.stage?bonus+' active':s.trail===null?bonus:'Resume challenge';
      this.add.text(x,218,name+'\n'+line,{fontFamily:'monospace',fontSize:'12px',align:'center',lineSpacing:5,color:'#ffefcd'}).setOrigin(.5);
      return {box,trail,x};
    });
    this.refresh();
    this.input.on('pointerdown',p=>{
      if(p.y>=66)this.climb(this.options.length===1?s.trail:p.x<192?0:1);
    });
    this.input.keyboard.on('keydown',e=>{
      if(e.repeat||panel.open)return;
      if(e.code==='Escape')this.home();
      if(e.code==='ArrowLeft'||e.code==='ArrowRight')this.select(e.code==='ArrowLeft'?0:1);
      if(e.code==='Enter'||e.code==='Space')this.climb(this.index);
    });
    if(hero.duel)this.time.delayedCall(1,()=>this.climb(s.trail));
  }
  home(){
    if(this.lock||STATE.combatActive||panel.open)return;
    this.lock=true;hero.peak.active=false;clearControls();held.clear();saveProgress();this.scene.start('Homecoming');
  }
  select(i){if(this.options.length>1){this.index=i;this.refresh()}}
  refresh(){
    const s=hero.peak;
    this.message.setText(s.aurora?(s.stage?'Skill, Guard, then Flare to stop Bloom.':'Wolf · Moonseed   /   Owl · Silkguard'):s.bell?(s.stage?'Guard each chime. Strike on beat three.':s.trail===null?'Wolf · Chime core   /   Owl · Frostguard':'Your rival still bears its wounds.'):s.stage?(s.eclipse?'The drake dives twice below half health.':'The last flame burns between his antlers.'):s.trail===null?(s.eclipse?'Eclipse · Choose a blessing for the drake.':'Choose a trail. Win its blessing for the stag.'):'Your rival still bears its wounds.');
    for(const {box,trail} of this.cards)box.setStrokeStyle(2,this.index===trail?0xffd880:0x487485);
    el('guide').textContent=s.aurora?(s.stage?'Guard dives. Use Flare on Bloom to cancel the hit and deal triple damage.':'Beat the wolf for +12 attack or the owl for +6 armor against the Aurora Moth.'):s.bell?'The Bell Knight wards, chimes, opens, then chimes again. Guard both chimes.':s.eclipse?(s.stage?'Guard each dive. Use Flare to pierce the ward.':'Win the wolf’s blessing for Starfall or the owl’s for Scale mail. Defeat the Veil Drake to claim it.'):s.stage?'Defeat the Ember Stag to earn legendary gear. Guard when it charges.':'Tap a rival to fight. Its blessing lasts until you defeat the Ember Stag.';
  }
  update(){
    const d=window.touchDir;
    if((d.left||d.right)&&this.index!==Number(!!d.right))this.select(d.right?1:0);
    if(window.touchActionJust){window.touchActionJust=false;this.climb(this.index)}
  }
  climb(trail){
    if(this.lock||STATE.combatActive||panel.open)return;
    this.lock=true;hero.peak.trail=trail;
    const f=peakFoe();
    hero.duel??={id:f.i,turn:1,cd:0,focus:0};
    STATE.combatActive=true;clearControls();held.clear();saveProgress();
    el('hunt').hidden=true;
    this.scene.launch('Duel',{woods:this,f});this.scene.pause();
  }
  revive(){
    this.lock=false;el('hunt').hidden=false;this.scene.restart();
  }
  hit(f){
    const s=hero.peak;
    s.wound=0;
    let prize;
    if(f.boss){
      const id=f.i===11?(s.trail?20:19):f.i===10?(s.trail?18:17):f.i===9?(s.trail?16:15):(s.trail?13:14);
      prize=catalog[id].name;
      if(hero.bag.includes(id)||hero.gear.includes(id)){
        hero.potions=Math.min(9,hero.potions+2);prize='Potion refill';
      }else loot(id);
      s.rank=Math.min(9999,s.rank+1);s.stage=0;s.trail=null;s.eclipse=s.rank%4===1;s.bell=s.rank%4===2;s.aurora=s.rank%4===3;
    }else{
      s.stage=1;prize=s.trail?'Owl · +6 armor':'Wolf · +12 attack';
    }
    const xp=(f.boss?125:55)+s.rank*8;
    STATE.playerHP=STATE.playerMaxHP;gain(this,xp);updateVitals();saveProgress();
    this.message.setText(prize+'  /  '+(hero.level===100?'MAX LEVEL':'+'+xp+' XP'));
    const rewardTitle=f.boss?(f.i===11?'DAWN BREAKS':f.i===10?'BELL SILENCED':f.i===9?'ECLIPSE CLEARED':'SUMMIT CLEARED'):'BLESSING EARNED';
    const next=f.boss?(s.aurora?'Next ascent · Aurora Moth':s.bell?'Next ascent · Bell Knight':s.eclipse?'Next ascent · Veil Drake':'Next ascent · Ember Stag'):'Next · '+foeNames[peakFoe().i];
    const award=caption(this,192,218,rewardTitle+'  ·  '+prize+'\n'+next,12);
    award.setDepth(30);
    this.add.rectangle(192,218,384,70,0x0b1b32).setDepth(29);
    this.time.delayedCall(1800,()=>this.scene.restart());
  }
}

// ===== PHASER CONFIG =====
const config = {
  type: Phaser.AUTO,
  fps: {target:60},
  width: GAME_W,
  height: GAME_H,
  parent: 'game-container',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { fixedStep:true, fps:60, gravity:{y:0}, debug:false }
  },
  scene: [BootScene, OverworldScene, HouseScene, UIScene, Woods, Homecoming, Summit, Duel],
  backgroundColor: '#080810',
};

const game = new Phaser.Game(config);
new ResizeObserver(()=>game.scale?.canvas && game.scale.refresh()).observe(document.getElementById('game-container'));


// Timestamp completed frames rather than inferring throughput from the 60 Hz target.
const meter=el('fps'),timing=el('timing');
let since=0,last=0,frames=0,slow=0,weak=0,stable=0,probe=null;
function toggleProbe(){
  meter.blur();
  timing.hidden=!timing.hidden;
  meter.setAttribute('aria-pressed',String(!timing.hidden));
  probe=timing.hidden?null:{start:0,gaps:[],remaining:10};
  timing.textContent='10 s check · Keep playing';
}
meter.onclick=toggleProbe;
if(new URLSearchParams(location.search).has('fps'))toggleProbe();
function clearSample(){
  since=last=frames=slow=weak=stable=0;
  if(probe){
    probe.start=0;probe.gaps.length=0;probe.remaining=10;
    timing.textContent='10 s check · Restarting';
  }
}
document.addEventListener('visibilitychange',clearSample);
function probeFrame(now,gap){
  if(!probe.start){probe.start=now;return}
  probe.gaps.push(gap);
  const span=now-probe.start,remaining=Math.ceil((10000-span)/1000);
  if(remaining===probe.remaining)return;
  probe.remaining=remaining;
  const n=probe.gaps.length,avg=(1000*n/span).toFixed(1);
  if(remaining>0){
    timing.textContent=remaining+' s left · '+avg+' FPS';
    return;
  }
  const sorted=probe.gaps.sort((a,b)=>a-b);
  const p95=sorted[Math.ceil(.95*n)-1].toFixed(1);
  timing.textContent='10 s · '+avg+' FPS · p95 '+p95+' ms';
  timing.title=n+' frames, '+sorted.filter(t=>t>25).length+' intervals over 25 ms';
  probe=null;
}
game.events.on('postrender',()=>{
  if(document.hidden)return;
  const now=performance.now();
  if(!last){since=last=now;if(probe)probeFrame(now,0);return}
  const gap=now-last;
  if(probe)probeFrame(now,gap);
  if(gap>25)slow++;
  last=now;frames++;
  const span=now-since;
  if(span<1000)return;
  const rate=Math.round(1000*frames/span);
  weak=rate<53||slow>6?weak+1:0;
  stable=rate>=58&&slow<3?stable+1:0;
  if(weak>=2)lean=true;
  if(stable>=6)lean=false;
  const label=rate+' FPS'+(lean?' ↓':'');
  if(meter.textContent!==label)meter.textContent=label;
  meter.title='Frames over 25 ms in the last sample: '+slow;
  frames=slow=0;since=now;
});
