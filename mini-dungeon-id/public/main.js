const $=id=>document.getElementById(id);
const FINAL_FLOOR=25;
const els={
  gold:$('goldValue'),relic:$('relicValue'),heroLevel:$('heroLevel'),
  zone:$('zoneName'),floor:$('floorValue'),heroHpBar:$('heroHpBar'),heroHpText:$('heroHpText'),
  enemyHpBar:$('enemyHpBar'),enemyHpText:$('enemyHpText'),enemyName:$('enemyName'),
  enemySprite:$('enemySprite'),heroSprite:$('heroSprite'),battleLog:$('battleLog'),
  progressText:$('progressText'),progressBar:$('progressBar'),upgradeList:$('upgradeList'),
  explore:$('exploreBtn'),retreat:$('retreatBtn'),speed:$('speedBtn'),offline:$('offlineText'),toast:$('toast'),
  reset:$('resetBtn'),clearOverlay:$('clearOverlay'),clearFloor:$('clearFloor'),
  clearLevel:$('clearLevel'),continue:$('continueBtn')
};

const SAVE_KEY='mini-dungeon-id-save';
const enemyTypes=[
  {name:'スケルトン',sprite:'💀',hp:40,atk:5,coin:8},
  {name:'苔スライム',sprite:'🟢',hp:30,atk:4,coin:7},
  {name:'ゴブリン',sprite:'👺',hp:55,atk:7,coin:11},
  {name:'闇の騎士',sprite:'🧙',hp:90,atk:10,coin:18},
  {name:'竜骨',sprite:'🐉',hp:150,atk:15,coin:30}
];
const upgrades=[
  {id:'weapon',name:'聖剣',icon:'⚔️',base:25,growth:1.55,desc:'攻撃力'},
  {id:'armor',name:'鉄の鎧',icon:'🛡️',base:30,growth:1.58,desc:'最大HP'},
  {id:'speed',name:'疾風の靴',icon:'👟',base:40,growth:1.62,desc:'攻撃速度'}
];

let state={
  gold:0,relic:0,heroXp:0,heroLevel:1,floor:1,
  progress:0,runKills:0,exploring:false,
  weapon:0,armor:0,speed:0,
  heroHp:100,enemy:null,bestFloor:1,cleared:false,lastSave:Date.now()
};
let speedIndex=0;
const speeds=[1,2,4];
let lastTick=performance.now();

function heroMaxHp(){return 100+state.armor*18+state.heroLevel*8}
function heroAtk(){return 12+state.weapon*5+Math.floor(state.heroLevel*1.5)}
function attackInterval(){return Math.max(300,1100-state.speed*90)/speeds[speedIndex]}

function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(SAVE_KEY));
    if(saved){
      state={...state,...saved};
      state.bestFloor=Math.max(state.bestFloor||1,state.floor||1);
      const away=Math.min(8*60*60,Math.max(0,(Date.now()-(state.lastSave||Date.now()))/1000));
      if(away>10){
        const goldPerSecond=2+state.weapon*2+state.heroLevel;
        const gained=Math.floor(away*goldPerSecond*.4);
        const relic=Math.floor(away/3600*2+state.relic*.05);
        state.gold+=gained;
        state.relic+=relic;
        els.offline.textContent=`オフライン ${formatTime(away)}：+${gained}G`;
        if(gained>0) setTimeout(()=>toast(`オフライン報酬 +${gained}G`),500);
      }else{
        els.offline.textContent='自動探索に対応';
      }
    }
  }catch(e){console.error('Failed to load idle dungeon',e)}
  state.heroHp=heroMaxHp();
  spawnEnemy();
  render();
}

function save(){
  state.lastSave=Date.now();
  localStorage.setItem(SAVE_KEY,JSON.stringify(state));
}

function formatTime(seconds){
  if(seconds<60)return `${Math.floor(seconds)}秒`;
  if(seconds<3600)return `${Math.floor(seconds/60)}分`;
  return `${Math.floor(seconds/3600)}時間`;
}

function zoneName(){
  if(state.floor<6)return '苔むす迷宮';
  if(state.floor<11)return '忘れられた水路';
  if(state.floor<21)return '炎獄の階段';
  if(state.floor===FINAL_FLOOR)return '竜王の玉座';
  return '竜骨の王城';
}

function spawnEnemy(){
  let base;
  if(state.floor===FINAL_FLOOR){
    base={name:'竜王・アズラ',sprite:'🐲',hp:420,atk:24,coin:500};
  }
  else if(state.floor%5===0)base=enemyTypes[4];
  else if(state.floor>=11&&Math.random()<.28)base=enemyTypes[3];
  else if(state.floor>=6&&Math.random()<.35)base=enemyTypes[2];
  else base=enemyTypes[Math.floor(Math.random()*2)];
  const bossBattle=state.floor===FINAL_FLOOR;
  const scale=bossBattle?1:1+(state.floor-1)*.16;
  state.enemy={
    name:base.name,sprite:base.sprite,
    maxHp:Math.round(base.hp*scale),
    hp:Math.round(base.hp*scale),
    atk:Math.round(base.atk*(1+(state.floor-1)*.12)),
    coin:Math.round(base.coin*(1+(state.floor-1)*.1))
  };
}

function tick(timestamp){
  const delta=timestamp-lastTick;
  lastTick=timestamp;
  if(state.exploring){
    if(!tick.heroTimer||tick.heroTimer>attackInterval())tick.heroTimer=0;
    tick.heroTimer=(tick.heroTimer||0)+delta;
    if(tick.heroTimer>=attackInterval()){
      tick.heroTimer=0;
      heroAttack();
    }
  }
  requestAnimationFrame(tick);
}

function heroAttack(){
  if(!state.enemy)return;
  const damage=Math.max(1,heroAtk()+Math.floor(Math.random()*5)-2);
  state.enemy.hp=Math.max(0,state.enemy.hp-damage);
  animate(els.enemySprite);
  els.battleLog.textContent=`勇者の攻撃！${damage}ダメージ`;
  if(state.enemy.hp<=0)winEnemy();
  else enemyAttack();
  render();
}

function enemyAttack(){
  const damage=Math.max(1,state.enemy.atk-Math.floor(state.armor*1.2)+Math.floor(Math.random()*3)-1);
  state.heroHp=Math.max(0,state.heroHp-damage);
  animate(els.heroSprite);
  els.battleLog.textContent=`${state.enemy.name}の反撃！${damage}ダメージ`;
  if(state.heroHp<=0){
    heroDefeat();
  }
  render();
}

function winEnemy(){
  if(state.floor===FINAL_FLOOR && state.enemy.name==='竜王・アズラ'){
    const coin=state.enemy.coin;
    state.gold+=coin;
    state.relic+=10;
    state.cleared=true;
    state.exploring=false;
    els.explore.textContent='探索開始';
    els.clearFloor.textContent=`地下${FINAL_FLOOR}階`;
    els.clearLevel.textContent=state.heroLevel;
    els.clearOverlay.classList.add('active');
    els.battleLog.textContent=`竜王を討伐！+${coin}G`;
    spawnEnemy();
    save();
    render();
    return;
  }
  state.gold+=state.enemy.coin;
  state.heroXp+=7+state.floor*2;
  state.progress++;
  state.runKills++;
  if(state.heroXp>=heroXpNeed()){
    state.heroXp-=heroXpNeed();
    state.heroLevel++;
    state.heroHp=heroMaxHp();
    toast(`勇者がレベル${state.heroLevel}になった！`);
  }
  if(state.progress>=5){
    state.progress=0;
    state.floor++;
    state.bestFloor=Math.max(state.bestFloor||1,state.floor);
    state.relic+=state.floor%5===0?3:1;
    state.heroHp=heroMaxHp();
    toast(`地下${state.floor}階へ到達！遺物を獲得`);
  }
  els.battleLog.textContent=`${state.enemy.name}を撃破！+${state.enemy.coin}G`;
  spawnEnemy();
  save();
}

function heroXpNeed(){return 20+state.heroLevel*14}

function heroDefeat(){
  state.exploring=false;
  els.explore.textContent='探索開始';
  const previousFloor=state.floor;
  const safeFloor=previousFloor>1
    ? Math.max(1,Math.min(previousFloor-1,state.bestFloor||1))
    : 1;
  const rescueGold=25+state.heroLevel*10+safeFloor*5;
  state.floor=safeFloor;
  state.progress=0;
  state.gold+=rescueGold;
  state.bestFloor=Math.max(state.bestFloor||1,safeFloor);
  state.heroHp=heroMaxHp();
  els.battleLog.textContent=`強敵に敗北。地下${previousFloor}階から地下${safeFloor}階へ退避。救援 +${rescueGold}G`;
  toast(`安全階層へ退避：+${rescueGold}G`);
  spawnEnemy();
  save();
}

function animate(el){
  el.classList.remove('hit');
  void el.offsetWidth;
  el.classList.add('hit');
  setTimeout(()=>el.classList.remove('hit'),260);
}

function retreat(){
  state.exploring=false;
  els.explore.textContent='探索開始';
  state.heroHp=heroMaxHp();
  if(state.floor>1){
    state.floor=Math.max(1,state.floor-1);
    state.progress=0;
    state.heroHp=heroMaxHp();
    els.battleLog.textContent=`安全な地下${state.floor}階へ帰還した。装備を強化できる。`;
    toast(`安全階層へ帰還：地下${state.floor}階`);
  }else{
    els.battleLog.textContent='拠点へ安全に帰還した。';
    toast('帰還成功');
  }
  spawnEnemy();
  save();
  render();
}

function render(){
  const maxHp=heroMaxHp();
  if(state.heroHp>maxHp)state.heroHp=maxHp;
  els.gold.textContent=formatNumber(state.gold);
  els.relic.textContent=formatNumber(state.relic);
  els.heroLevel.textContent=state.heroLevel;
  els.zone.textContent=zoneName();
  els.floor.textContent=state.floor;
  els.heroHpText.textContent=`${state.heroHp} / ${maxHp}`;
  els.heroHpBar.style.width=`${state.heroHp/maxHp*100}%`;
  els.enemyName.textContent=state.enemy.name;
  els.enemySprite.textContent=state.enemy.sprite;
  els.enemyHpText.textContent=`${state.enemy.hp} / ${state.enemy.maxHp}`;
  els.enemyHpBar.style.width=`${state.enemy.hp/state.enemy.maxHp*100}%`;
  els.progressText.textContent=`${state.progress} / 5`;
  els.progressBar.style.width=`${state.progress*20}%`;
  renderUpgrades();
}

function formatNumber(n){
  if(n>=1000000)return `${(n/1000000).toFixed(1)}M`;
  if(n>=10000)return `${(n/1000).toFixed(1)}K`;
  return Math.floor(n).toLocaleString();
}

function upgradeCost(upgrade){
  return Math.round(upgrade.base*Math.pow(upgrade.growth,state[upgrade.id]));
}

function renderUpgrades(){
  els.upgradeList.innerHTML='';
  upgrades.forEach(upgrade=>{
    const cost=upgradeCost(upgrade);
    const card=document.createElement('button');
    card.type='button';
    card.className='upgrade-card';
    card.disabled=state.gold<cost;
    card.innerHTML=`<span class="icon">${upgrade.icon}</span><div><strong>${upgrade.name} Lv.${state[upgrade.id]}</strong><span>${upgrade.desc}</span><span>${cost}G</span></div>`;
    card.addEventListener('click',()=>buyUpgrade(upgrade));
    els.upgradeList.appendChild(card);
  });
}

function buyUpgrade(upgrade){
  const cost=upgradeCost(upgrade);
  if(state.gold<cost)return;
  state.gold-=cost;
  state[upgrade.id]++;
  if(upgrade.id==='armor')state.heroHp=heroMaxHp();
  toast(`${upgrade.name}を強化！`);
  save();
  render();
}

function toast(message){
  els.toast.textContent=message;
  els.toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>els.toast.classList.remove('show'),1400);
}

els.explore.addEventListener('click',()=>{
  state.exploring=!state.exploring;
  els.explore.textContent=state.exploring?'探索中...':'探索開始';
  if(state.exploring)els.battleLog.textContent='ダンジョン探索を再開した。';
  save();
});
els.retreat.addEventListener('click',retreat);
els.speed.addEventListener('click',()=>{
  speedIndex=(speedIndex+1)%speeds.length;
  els.speed.textContent=`×${speeds[speedIndex]}`;
  toast(`探索速度 ×${speeds[speedIndex]}`);
});
els.continue.addEventListener('click',()=>{
  els.clearOverlay.classList.remove('active');
  toast('クリア後の無限探索を開始できます');
});
els.reset.addEventListener('click',()=>{
  if(!window.confirm('すべての進行状況をリセットして、最初からやり直しますか？'))return;
  localStorage.removeItem(SAVE_KEY);
  state={
    gold:0,relic:0,heroXp:0,heroLevel:1,floor:1,
    progress:0,runKills:0,exploring:false,
    weapon:0,armor:0,speed:0,
    heroHp:100,enemy:null,bestFloor:1,cleared:false,lastSave:Date.now()
  };
  speedIndex=0;
  tick.heroTimer=0;
  els.speed.textContent='×1';
  els.explore.textContent='探索開始';
  els.clearOverlay.classList.remove('active');
  els.offline.textContent='自動探索に対応';
  els.battleLog.textContent='最初の状態へリセットしました。';
  spawnEnemy();
  state.heroHp=heroMaxHp();
  save();
  render();
  toast('ゲームをリセットしました');
});

window.addEventListener('beforeunload',save);
load();
requestAnimationFrame(tick);
setInterval(save,10000);
