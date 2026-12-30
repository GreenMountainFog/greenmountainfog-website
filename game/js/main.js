/* ===== GreenMountainFog - The Journey =====
   SNES 16-bit style JRPG built with Phaser 3
   All graphics generated programmatically - Dragon Quest / DBZ Butouden quality */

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
  for(const foe of [false,true]){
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
    poly(foe?0x733765:0x126565,24,25,40,25,46,34,40,38,44,44,33,42,22,46,25,36,18,30);
    poly(foe?0xc36178:0x32bd90,24,26,38,27,31,32,37,30,29,38,24,37,21,30);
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
      poly(0x209878,18,11,24,6,36,5,45,9,47,13,35,10);
      poly(0x71e6ac,21,10,25,6,35,6,28,8);
      poly(gold,36,10,43,1,43,7);
      poly(ink,9,39,13,37,38,49,36,54);
      poly(0xddfaff,14,40,1,12,3,24,11,42);
      poly(0x72a9dc,1,12,9,39,12,42,4,29);
      poly(gold,6,42,18,35,19,37,7,45);
    }
    poly(ink,38,27,48,29,46,40,31,45,23,43,23,37,35,35);
    poly(skin,40,29,46,31,44,39,30,43,25,41,26,38,37,37);
    poly(0x643445,30,36,39,34,41,41,32,44);
    line(32,37,6,2,gold);
    g.generateTexture(foe?'enemy_goblin':'player_combat',70,70);g.destroy();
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

const saveKey='gmf.journey.v1';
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
    checkpoint=s;
    notice.textContent='Save found · '+STATE.itemCount+'/3';
  }
} catch { notice.textContent='Save unavailable'; }
function saveProgress(){
  if(!activeRoom || resetting || STATE.combatActive)return;
  const {player,houseNum=0,facing}=activeRoom;
  const data=JSON.stringify({seed,phase:STATE.phase,lights:STATE.lights,items:STATE.items,quest:STATE.questStarted,house:houseNum,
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
  if(!confirm('Start a new journey? This erases your progress in this browser.'))return;
  try{localStorage.removeItem(saveKey)}catch{notice.textContent='Reset failed';return}
  resetting=true;
  location.reload();
};

// ===== BOOT SCENE (SNES Title Screen) =====
class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }
  create() {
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
    this.add.image(102,191,'player_right').setScale(2);
    for(let i=0;i<21;i++){
      const mote=this.add.rectangle(rng.between(6,378),rng.between(145,239),2,2,0xffdf87);
      this.tweens.add({targets:mote,y:'-=12',alpha:0,duration:rng.between(1150,3100),yoyo:true,repeat:-1});
    }
    const label=(y,t,size,color)=>this.add.text(cx,y,t,{fontFamily:'monospace',fontStyle:'bold',fontSize:size+'px',color}).setOrigin(.5);
    label(24,'G R E E N   M O U N T A I N   F O G',8,'#ffdfaa');
    label(53,'THE JOURNEY',28,'#2a2045');
    label(50,'THE JOURNEY',28,'#fff4d3');
    sky.fillStyle(0x081829,.96).fillRoundedRect(125,193,134,32,6);
    sky.lineStyle(1,0xfcd18a).strokeRoundedRect(126,194,132,30,5);
    label(209,checkpoint?'▶  CONTINUE':'▶  BEGIN',15,'#ffdd96');
    label(245,checkpoint?(STATE.phase==='end'?'Journey complete':STATE.phase==='woods'?'Dark Woods':checkpoint.house?'Village cabin':'Evergreen Village')+'  ·  '+STATE.itemCount+'/3 relics':'Tap the screen or press Enter',10,'#bee0da');
    freeze(this,sky,'sky').setDepth(-1);
    const go=()=>{
      window.touchActionJust=false;
      if(STATE.phase==='woods')this.scene.start('Woods');
      else if(STATE.phase==='end')this.scene.start('Homecoming');
      else if(STATE.inHouse)this.scene.start('HouseScene',{houseNum:STATE.currentHouse});
      else this.scene.start('OverworldScene');
    };
    this.events.on('update',()=>{if(window.touchActionJust)go()});
    this.input.keyboard.on('keydown-ENTER', go);
    this.input.keyboard.on('keydown-SPACE', go);
    this.input.on('pointerdown', go);
  }
}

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
    const td = window.touchDir || {};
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
    const act = window.touchActionJust || Phaser.Input.Keyboard.JustDown(this.spaceKey) || Phaser.Input.Keyboard.JustDown(this.enterKey);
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
      STATE.items.map=true; STATE.itemCount++; saveProgress();
      this.ui.showMessage('You found the MAP hidden in the tree! It shows a path through the Dark Woods...');
      if(this.sparkles.map) this.sparkles.map.destroy();
      this.mapData[tileY][tileX]=2; this.checkAllItems(); return;
    }
    if (tile===21 && !STATE.items.shield) {
      STATE.items.shield=true; STATE.itemCount++; saveProgress();
      this.ui.showMessage('You found the SHIELD under the rock! Ancient runes glow along its rim.');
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
      if(this.facing==='down') { STATE.returnDoor=this.houseNum; STATE.inHouse=false; this.scene.start('OverworldScene'); }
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
    const td=window.touchDir||{};
    if(td.up||this.cursors.up.isDown){vy=-SPEED;this.facing='up';}
    else if(td.down||this.cursors.down.isDown){vy=SPEED;this.facing='down';}
    if(td.left||this.cursors.left.isDown){vx=-SPEED;this.facing='left';}
    else if(td.right||this.cursors.right.isDown){vx=SPEED;this.facing='right';}
    this.player.setVelocity(vx,vy);
    animateWalk(this,vx,vy);
    this.actionCooldown-=delta;
    const act=window.touchActionJust||Phaser.Input.Keyboard.JustDown(this.spaceKey)||Phaser.Input.Keyboard.JustDown(this.enterKey);
    if(act&&this.actionCooldown<=0){
      window.touchActionJust=false; this.actionCooldown=300;
      if(this.chest&&Phaser.Math.Distance.Between(this.player.x,this.player.y,this.chest.x,this.chest.y)<TILE*1.5){
        STATE.items.sword=true; STATE.itemCount++; saveProgress();
        this.chest.destroy(); this.chest=null;
        this.ui.showMessage('You found the SWORD! Its blade shines with a faint blue light.');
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
      if(this.charTimer>25){
        this.charTimer=0; this.displayedChars++;
        this.msgText.setText(this.currentMessage.substring(0,this.displayedChars));
        if(this.displayedChars>=this.currentMessage.length){
          this.messageComplete=true; this.promptText.setVisible(true);
        }
      }
    }
    if(STATE.showingMessage){
      const act=window.touchActionJust||
        Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey('SPACE'))||
        Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey('ENTER'));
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
  if(!scene.shadow)scene.shadow=scene.add.ellipse(p.x,p.y+10,15,5,0x122338,.4).setDepth(4);
  scene.shadow.setPosition(p.x,p.y+10);
  const dist=Math.hypot(p.x-(scene.lastX??p.x),p.y-(scene.lastY??p.y));
  scene.lastX=p.x;scene.lastY=p.y;
  if(vx||vy)scene.walkTimer+=Math.min(dist,5);
  else scene.walkTimer=0;
  const frame=Math.floor(scene.walkTimer/6)%4;
  const pose='player_'+scene.facing+(frame?'_'+frame:'');
  if(p.texture.key!==pose)p.setTexture(pose);
  if(dist>.1 && dist<6 && frame!==scene.lastFrame && frame%2){
    const dust=scene.add.rectangle(p.x-3,p.y+10,3,2,STATE.phase==='woods'?0x85ddd1:0xffdb97,.6).setDepth(5);
    scene.tweens.add({targets:dust,alpha:0,x:dust.x-4,y:dust.y-4,duration:210,onComplete:()=>dust.destroy()});
  }
  scene.lastFrame=frame;
  if(vx&&vy)p.body.velocity.normalize().scale(SPEED);
}
function fireflies(scene,w,h,n){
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
    this.add.image(331,166,'enemy_goblin').setScale(.68).setDepth(3);
    this.player=this.physics.add.sprite(48,128,'player_right').setDepth(9);
    this.walkTimer=0;this.facing='right';this.shadow=null;this.lastX=this.lastY=null;
    this.cursors=this.input.keyboard.createCursorKeys();
    this.lastHint=null;
    this.enterKey=this.input.keyboard.addKey('ENTER');
    this.hint=caption(this,192,15,'');
    caption(this,192,242,'Dark Woods  ·  Cross at the wooden bridge',10);
    fireflies(this,384,256,30);
    trackRoom(this);
    this.refreshLamps();
    this.cameras.main.fadeIn(400);
  }
  refreshLamps(){
    this.lamps.forEach(({glow,lamp},i)=>{
      glow.setTexture(STATE.lights&(1<<i)?'fireLight':'coldLight');
      lamp.setFillStyle(STATE.lights&(1<<i)?0xffce62:0x9ddfff);
    });
  }
  update(){
    const d=window.touchDir;
    let vx=Number(!!(d.right||this.cursors.right.isDown))-Number(!!(d.left||this.cursors.left.isDown));
    let vy=Number(!!(d.down||this.cursors.down.isDown))-Number(!!(d.up||this.cursors.up.isDown));
    const p=this.player;
    if(vx||vy)this.facing=vx?(vx>0?'right':'left'):(vy>0?'down':'up');
    const x=Phaser.Math.Clamp(p.x,36,348),y=Phaser.Math.Clamp(p.y,42,212);
    if(x!==p.x||y!==p.y)p.body.reset(x,y);
    if(y<102||y>136){
      if(x>167&&x<216)p.body.reset(x<192?167:216,y);
    }else if(x>167&&x<216&&((y<106&&vy<0)||(y>132&&vy>0)))vy=0;
    p.setVelocity(vx*SPEED,vy*SPEED);animateWalk(this,vx,vy);
    const i=this.lamps.findIndex((l,k)=>!(STATE.lights&(1<<k))&&Math.hypot(l.x-p.x,l.y-p.y)<28);
    const count=this.lamps.filter((_,k)=>STATE.lights&(1<<k)).length;
    const near=Math.hypot(p.x-334,p.y-166)<38;
    const hintState=(i+1)*10+count+(near?100:0);
    if(this.lastHint!==hintState){
    this.lastHint=hintState;
    const key=actionButton.offsetWidth?'A':'Space';
    this.hint.setText(i>=0?key+' · Light lantern':count<3?'Light the blue lanterns  '+count+'/3':near?key+' · Challenge the goblin':'Approach the goblin in the southeast');
    }
    const act=window.touchActionJust||Phaser.Input.Keyboard.JustDown(this.cursors.space)||Phaser.Input.Keyboard.JustDown(this.enterKey);
    window.touchActionJust=false;
    if(act&&i>=0){
      STATE.lights|=1<<i;this.refreshLamps();saveProgress();
      this.tweens.add({targets:this.lamps[i].glow,scale:1.6,yoyo:true,duration:320});
    }else if(act&&near&&count===3){
      saveProgress();this.scene.start('CombatScene');
    }
  }
}
class Homecoming extends Phaser.Scene{
  constructor(){super('Homecoming')}
  create(){
    STATE.phase='end';STATE.combatActive=false;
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
    trackRoom(this);
  }
}

// ===== COMBAT SCENE (SNES DBZ/FF Style) =====
class CombatScene extends Phaser.Scene {
  constructor() { super('CombatScene'); }
  create(data) {
    STATE.combatActive=true;STATE.playerHP=50;this.round=0;this.potions=2;
    window.touchActionJust=false;
    this.enemyHP=62; this.enemyMaxHP=62;
    this.turnState='player'; this.selectedAction=0;
    this.actions=['Attack','Defend','Potion'];
    this.defending=false;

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

    for(let i=0;i<16;i++){
      const leaf=this.add.rectangle(rng.between(0,384),rng.between(45,144),4,2,0xffb254);
      this.tweens.add({targets:leaf,x:'-=65',y:'+=34',alpha:0,duration:rng.between(1000,3000),repeat:-1});
    }
    // === Life bars at top (DBZ style) ===
    const barUI = bg;
    // Player bar (left)
    barUI.fillStyle(0x000000,0.7);
    barUI.fillRect(4,4,170,28);
    barUI.lineStyle(1,0xc0c0c0,1);
    barUI.strokeRect(4,4,170,28);
    // Player name
    this.add.text(10, 6, 'HERO', {fontFamily:'Courier New',fontSize:'8px',color:'#f0f0f0',stroke:'#000',strokeThickness:1});
    // HP bar background
    barUI.fillStyle(0x301010,1);
    barUI.fillRect(10,16,120,6);
    barUI.fillStyle(0x201030,1);
    barUI.fillRect(10,24,120,4);
    // HP label
    this.add.text(134,14,'HP',{fontFamily:'Courier New',fontSize:'7px',color:'#e04040'});
    this.add.text(134,22,'KIT',{fontFamily:'Courier New',fontSize:'7px',color:'#4060e0'});

    // HP bar fill
    this.hpBar = this.add.graphics();
    // MP bar fill
    this.mpBar = this.add.graphics();

    // Enemy bar (right)
    barUI.fillStyle(0x000000,0.7);
    barUI.fillRect(GAME_W-174,4,170,28);
    barUI.lineStyle(1,0xc0c0c0,1);
    barUI.strokeRect(GAME_W-174,4,170,28);
    this.add.text(GAME_W-168, 6, 'GOBLIN', {fontFamily:'Courier New',fontSize:'8px',color:'#f0f0f0',stroke:'#000',strokeThickness:1});
    barUI.fillStyle(0x301010,1);
    barUI.fillRect(GAME_W-164,16,120,6);
    this.add.text(GAME_W-40,14,'HP',{fontFamily:'Courier New',fontSize:'7px',color:'#e04040'});
    this.enemyBar = this.add.graphics();

    // Goblin on the right, aligned with its health bar
    this.enemySprite = this.add.image(292, 111, 'enemy_goblin').setScale(2).setFlipX(false);
    this.enemySprite.setDepth(5);

    // Player combat sprite (left side, facing right)
    this.playerSprite = this.add.image(93, 111, 'player_combat').setScale(2).setFlipX(true);
    this.playerSprite.setDepth(5);
    this.warning=caption(this,192,49,'CHARGING · DEFEND',11).setVisible(false);
    this.tweens.add({targets:this.warning,alpha:.65,duration:360,yoyo:true,repeat:-1});
    this.hpValue=caption(this,156,18,'50',10);
    this.foeValue=caption(this,365,18,'62',10);
    this.updateBars();
    for(const [sprite,period] of [[this.playerSprite,480],[this.enemySprite,620]]){
      this.tweens.add({targets:sprite,y:108,duration:period,yoyo:true,repeat:-1,ease:'Sine.inOut'});
    }
    this.impact=(x,y,color)=>{
      const fx=this.add.graphics().setDepth(8);
      for(let i=0;i<11;i++){
        const angle=i*Math.PI*2/11;
        fx.fillStyle(color).fillTriangle(x-3,y,x+3,y+4,x+Math.cos(angle)*54,y+Math.sin(angle)*48);
      }
      this.tweens.add({targets:fx,alpha:0,duration:300,onComplete:()=>fx.destroy()});
    };

    // === Action menu (SNES style bordered box) ===
    const menuG = bg;
    menuG.fillStyle(C.textBg, 0.92);
    menuG.fillRect(6, 190, 90, 58);
    menuG.lineStyle(2, C.uiBorderLt, 1);
    menuG.strokeRect(6, 190, 90, 58);
    menuG.lineStyle(1, C.uiBorder, 0.4);
    menuG.strokeRect(9, 193, 84, 52);

    this.menuTexts=[];
    this.actions.forEach((a,i)=>{
      this.menuTexts.push(this.add.text(26, 198+i*16, i===2?'Potion 2':a, {
        fontFamily:'Courier New',fontSize:'12px',color:'#e8e8f0'
      }));
    });
    this.cursor = this.add.triangle(18,198,0,0,7,5,0,10,0xffcf71).setOrigin(.5,0);

    // === Battle log box ===
    const logG = bg;
    logG.fillStyle(C.textBg, 0.92);
    logG.fillRect(100, 190, GAME_W-106, 58);
    logG.lineStyle(2, C.uiBorderLt, 1);
    logG.strokeRect(100, 190, GAME_W-106, 58);
    logG.lineStyle(1, C.uiBorder, 0.4);
    logG.strokeRect(103, 193, GAME_W-112, 52);

    // Keep the panel frames in the arena texture alongside the terrain.
    for(const x of [6,100]){
      const w=x===6?90:278;
      bg.fillStyle(0xffd479).fillRect(x,190,10,2).fillRect(x+w-10,246,10,2);
      bg.fillStyle(0x7899c6).fillRect(x+6,194,w-12,1);
    }
    freeze(this,bg,'ridge').setDepth(-1);
    this.logText = this.add.text(110, 200, 'Defend against charged blows to counter!', {
      fontFamily:'Courier New',fontSize:'12px',color:'#e8e8f0',
      wordWrap:{width:GAME_W-130}
    });

    // Input
    this.cursors=this.input.keyboard.createCursorKeys();
    this.spaceKey=this.input.keyboard.addKey('SPACE');
    this.enterKey=this.input.keyboard.addKey('ENTER');
    this.input.on('pointerdown',pointer=>{
      if(pointer.x<6||pointer.x>96||pointer.y<190||pointer.y>248||this.turnState!=='player'||this.actionCooldown>0)return;
      this.selectedAction=Phaser.Math.Clamp(Math.floor((pointer.y-195)/16),0,2);
      this.cursor.setY(198+16*this.selectedAction);this.doPlayerAction();
    });
    this.actionCooldown=400;
  }

  updateBars() {
    this.hpValue?.setText(String(STATE.playerHP));
    this.foeValue?.setText(String(this.enemyHP));
    this.warning?.setVisible(this.round%3===1 && this.enemyHP>0);
    this.hpBar.clear();
    const hpPct = STATE.playerHP/STATE.playerMaxHP;
    const hpCol = hpPct>0.5 ? C.hpGreen : hpPct>0.25 ? 0xe0a030 : C.hpRed;
    this.hpBar.fillStyle(hpCol,1);
    this.hpBar.fillRect(10,16, Math.floor(120*hpPct), 6);
    // Shine effect on bar
    this.hpBar.fillStyle(0xffffff,0.3);
    this.hpBar.fillRect(10,16, Math.floor(120*hpPct), 2);

    // Player MP
    this.mpBar.clear();
    this.mpBar.fillStyle(C.mpBlue,1);
    this.mpBar.fillRect(10,24, Math.floor(120*(this.potions/2)), 4);

    // Enemy HP
    this.enemyBar.clear();
    const ePct = this.enemyHP/this.enemyMaxHP;
    this.enemyBar.fillStyle(ePct>0.5?C.hpGreen:ePct>0.25?0xe0a030:C.hpRed, 1);
    this.enemyBar.fillRect(GAME_W-164,16, Math.floor(120*ePct), 6);
    this.enemyBar.fillStyle(0xffffff,0.3);
    this.enemyBar.fillRect(GAME_W-164,16, Math.floor(120*ePct), 2);
  }

  update(time,delta) {
    this.actionCooldown-=delta;
    if(this.actionCooldown>0){window.touchActionJust=false;return;}
    if(this.turnState!=='player'){window.touchActionJust=false;return;}
    if(this.turnState==='player'){
      const td=window.touchDir||{};
      if(td.up||Phaser.Input.Keyboard.JustDown(this.cursors.up)){
        this.selectedAction=Math.max(0,this.selectedAction-1);
        this.cursor.setY(198+this.selectedAction*16); this.actionCooldown=150;
      }
      if(td.down||Phaser.Input.Keyboard.JustDown(this.cursors.down)){
        this.selectedAction=Math.min(2,this.selectedAction+1);
        this.cursor.setY(198+this.selectedAction*16); this.actionCooldown=150;
      }
      const act=window.touchActionJust||Phaser.Input.Keyboard.JustDown(this.spaceKey)||Phaser.Input.Keyboard.JustDown(this.enterKey);
      if(act){window.touchActionJust=false; this.actionCooldown=600; this.doPlayerAction();}
    }
  }

  doPlayerAction() {
    this.turnState='animating';this.defending=false;
    const a=this.actions[this.selectedAction];
    if(a==='Attack'){
      const dmg=6+Math.floor(Math.random()*5)+(STATE.items.sword?4:0);
      this.enemyHP=Math.max(0,this.enemyHP-dmg);
      this.logText.setText('Hero slashes for '+dmg+' damage!');
      // Attack animation - player lunges
      this.tweens.add({targets:this.playerSprite, x:this.playerSprite.x+72, duration:100, yoyo:true});
      this.tweens.add({targets:this.enemySprite, alpha:0.2, duration:60, yoyo:true, repeat:3, delay:100});
      // Hit flash
      this.time.delayedCall(90,()=>this.impact(245,116,0xffee92));
    } else if(a==='Defend'){
      this.defending=true;
      const ward=this.add.graphics().setDepth(7);
      ward.lineStyle(3,0x96faff).strokeEllipse(146,119,31,92);
      ward.fillStyle(0x56dffc,.35).fillEllipse(146,119,28,89);
      this.tweens.add({targets:ward,alpha:0,delay:1320,duration:340,onComplete:()=>ward.destroy()});
      this.logText.setText('Hero braces for impact!');
      this.tweens.add({targets:this.playerSprite, scaleX:2.1, scaleY:1.9, duration:200, yoyo:true});
    } else {
      if(this.potions && STATE.playerHP<STATE.playerMaxHP){
        this.potions--;this.menuTexts[2].setText('Potion '+this.potions);
        const h=Math.min(20,50-STATE.playerHP); STATE.playerHP=Math.min(STATE.playerMaxHP,STATE.playerHP+h);
        this.logText.setText('Hero drinks a potion! +'+h+' HP!');
        // Healing sparkle
        this.tweens.add({targets:this.playerSprite, tint:0x80ff80, duration:300, yoyo:true,
          onComplete:()=>this.playerSprite.clearTint()});
      } else {this.logText.setText(this.potions?'Already at full health.':'No potions left.');this.turnState='player';return;}
    }
    this.updateBars();
    if(this.enemyHP<=0){this.time.delayedCall(800,()=>this.victory());return;}
    this.turnState='animating';
    this.time.delayedCall(1200,()=>this.enemyTurn());
  }

  enemyTurn() {
    const charged=this.round%3===1;
    this.round++;
    let dmg=charged?27:8;
    if(STATE.items.shield) dmg=Math.max(1,dmg-3);
    if(this.defending) dmg=Math.max(1,Math.floor(dmg/2));
    if(this.defending && charged)dmg=0;
    STATE.playerHP=Math.max(0,STATE.playerHP-dmg);
    if(this.defending && charged){
      this.enemyHP=Math.max(0,this.enemyHP-20);
      this.logText.setText('Shield counter! 20 damage.');
    }else this.logText.setText('Hit for '+dmg+'. '+(this.round%3===1?'Charging! Defend now.':'Your turn.'));
    if(this.enemyHP===0){this.updateBars();this.victory();return;}
    // Enemy attack animation
    this.tweens.add({targets:this.enemySprite, x:this.enemySprite.x-60, duration:120, yoyo:true});
    if(dmg)this.tweens.add({targets:this.playerSprite, alpha:0.3, duration:60, yoyo:true, repeat:3, delay:120});
    this.impact(145,115,dmg?0xff754a:0x84edff);
    if(dmg)this.cameras.main.shake(120, 0.007);
    this.updateBars();
    if(STATE.playerHP<=0){this.time.delayedCall(800,()=>this.defeat());return;}
    this.turnState='player'; this.actionCooldown=400;
  }

  victory() {
    this.turnState='done';window.touchActionJust=false;
    this.logText.setText('Victory! The Goblin is vanquished!');
    // Death animation
    this.tweens.add({targets:this.enemySprite, alpha:0, scaleX:0.5, scaleY:0.5, y:this.enemySprite.y+20,
      duration:800, ease:'Power2'});
    this.time.delayedCall(2000,()=>{this.scene.start('Homecoming');});
  }

  defeat() {
    this.turnState='done'; STATE.playerHP=STATE.playerMaxHP;
    this.logText.setText('Defeated... but fate grants another chance.');
    this.tweens.add({targets:this.playerSprite, alpha:0, duration:600});
    this.time.delayedCall(2500,()=>{this.scene.start('Woods');});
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
    arcade: { gravity:{y:0}, debug:false }
  },
  scene: [BootScene, OverworldScene, HouseScene, UIScene, CombatScene, Woods, Homecoming],
  backgroundColor: '#080810',
};

const game = new Phaser.Game(config);
new ResizeObserver(()=>game.scale?.canvas && game.scale.refresh()).observe(document.getElementById('game-container'));


// Optional real frame counter, sampled after the renderer has finished.
if(new URLSearchParams(location.search).has('fps')){
  const meter=document.createElement('output');
  meter.id='fps';
  meter.style.cssText='position:fixed;bottom:env(safe-area-inset-bottom);left:50%;transform:translateX(-50%);background:#071627;color:#9fe7ce;padding:4px 8px;pointer-events:none;font-size:12px';
  document.body.append(meter);
  let frames=0,since=performance.now();
  document.addEventListener('visibilitychange',()=>{frames=0;since=performance.now()});
  game.events.on('postrender',()=>{
    frames++;
    const now=performance.now();
    if(now-since>=1000){
      meter.textContent=Math.round(1000*frames/(now-since))+' FPS';
      frames=0;since=now;
    }
  });
}
