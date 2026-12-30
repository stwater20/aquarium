import assert from 'node:assert/strict';
import test from 'node:test';
import { canEat, command, createWorld, level, snapshot, tick, START, MAX, COOLDOWN, STEP } from '../arena/world.js';

function setup() {
  let seed=97;
  const world=createWorld(()=>((seed=seed*16807%2147483647)/2147483647));
  const p=world.player;
  return {world,p};
}

function advance(world, seconds) {
  for(let i=0; i<Math.round(seconds/STEP); i++) tick(world);
}

test('The starting reef is populated, protected and has nearby prey',()=>{
  const {world,p}=setup();
  assert.equal(world.fish.length,132);
  assert.equal(new Set(world.fish.map(a=>a.kind)).size,10);
  assert.ok(world.fish.some(a=>canEat(p.length,a.length) && Math.abs(p.x-a.x)<200));
  for (const a of world.fish) {
    assert.ok(Math.hypot(p.x-a.x,p.y-a.y)>(p.length+a.length)/2);
  }
  advance(world,12);
  assert.equal(p.guard,5);
  assert.equal(p.alive,true);
  assert.equal(p.score,0);
  assert.equal(p.active,false);
});

test('Movement normalises directions, enforces cooldown and stops stale input',()=>{
  const {world,p}=setup();
  world.fish=[];
  command(p,{type:'move',x:Infinity,y:0,score:999,length:999});
  assert.equal(p.active,false);
  command(p,{type:'move',x:9000,y:-9000,dash:true,score:999,length:999});
  assert.equal(p.length,START);
  assert.equal(p.score,0);
  assert.ok(Math.hypot(p.dx,p.dy)<=1);
  assert.equal(p.cooldown,COOLDOWN);
  advance(world,.5);
  command(p,{type:'move',x:0,y:1,dash:true});
  assert.equal(p.dash,0);
  advance(world,2.5);
  assert.equal(p.cooldown,0);
  assert.ok(Math.abs(p.vy)<.01);
  command(p,{type:'move',x:0,y:0,dash:true});
  assert.ok(p.dash>0);
});

test('Automatic feeding, replenishment, combo expiry, level and size ceiling',()=>{
  const {world,p}=setup();
  const food=world.fish[0];
  world.fish=[food];
  p.active=true;
  function bite() {
    Object.assign(food,{x:p.x+44,y:p.y,length:60});
    tick(world);
    assert.equal(world.fish.length,1);
    assert.ok(Math.hypot(food.x-p.x,food.y-p.y)>450);
  }
  bite();
  assert.equal(p.eaten,1);
  assert.equal(p.score,12);
  assert.ok(p.length>START);
  bite();
  assert.equal(p.score,36);
  for(let i=0;i<5;i++) bite();
  assert.equal(p.combo,5);
  assert.equal(level(p.length),2);
  advance(world,3.3);
  bite();
  assert.equal(p.combo,1);
  p.length=MAX-1;
  bite();
  assert.equal(p.length,MAX);
});

test('An NPC predator can kill an active fish only after protection ends',()=>{
  const {world,p}=setup();
  const shark=world.fish.find(a=>a.kind===9);
  world.fish=[shark];
  p.active=true;
  Object.assign(shark,{x:p.x,y:p.y});
  tick(world);
  assert.equal(p.alive,true);
  p.guard=0;
  tick(world);
  assert.equal(p.alive,false);
  assert.equal(p.killer,'黑鰭鯊');
  command(p,{type:'respawn'});
  assert.equal(p.alive,true);
  assert.equal(p.guard,5);
  assert.equal(p.active,false);
});

test('Each game has its own fish, profile and score, and snapshots stay independent',()=>{
  const {world,p}=setup();
  const other=createWorld();
  command(p,{type:'profile',name:'  海星  ',skin:133});
  assert.equal(p.kind,0);
  assert.equal(p.name,'海星');
  const frame=snapshot(world);
  command(p,{type:'move',x:1,y:0,dash:true});
  advance(world,.6);
  assert.ok(p.score>0);
  assert.equal(other.player.score,0);
  assert.equal(other.player.name,'小橘');
  assert.equal(frame.me.score,0);
  assert.notEqual(frame.me.x,p.x);
});

test('Sharks hunt nearby prey independently of players, then rest',()=>{
  const {world,p}=setup();
  const shark=world.fish.find(a=>a.kind===9);
  const prey=world.fish[0];
  world.fish=[shark,prey];
  Object.assign(shark,{x:400,y:500,turn:1,vx:20,shift:100});
  Object.assign(prey,{x:452,y:500});
  p.active=true;
  tick(world);
  assert.ok(shark.rest>3);
  assert.ok(Math.hypot(prey.x-452,prey.y-500)>100);
  assert.equal(p.score,0);
});

test('A new life gets the original opening shoal after a player dies',()=>{
  const {world,p}=setup();
  p.active=true;
  const prey=world.fish[8];
  const home=prey.homeX;
  p.x=home-38;
  tick(world);
  assert.ok(p.eaten);
  p.alive=false;
  command(p,{type:'respawn'});
  tick(world);
  assert.ok(Math.abs(prey.x-home)<22);
});
