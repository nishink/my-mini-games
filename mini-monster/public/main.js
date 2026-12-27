const species = [
  { name:'モスドラ', sprite:'🐲', type:'forest', hp:28, atk:7, speed:5, skill:'森の息吹', evolved:'古代モスドラ' },
  { name:'クリッパ', sprite:'🦔', type:'forest', hp:24, atk:8, speed:7, skill:'針トゲ', evolved:'キングクリッパ' },
  { name:'バッファ', sprite:'🐞', type:'forest', hp:22, atk:6, speed:9, skill:'羽音ブレイク', evolved:'レインバッファ' },
  { name:'ロックン', sprite:'🪨', type:'cave', hp:34, atk:7, speed:3, skill:'岩の重圧', evolved:'メガロックン' },
  { name:'バットアイ', sprite:'🦇', type:'cave', hp:21, atk:9, speed:10, skill:'超音波', evolved:'ナイトバット' },
  { name:'クリスタル', sprite:'💎', type:'cave', hp:26, atk:8, speed:6, skill:'プリズムビーム', evolved:'プリズムドラゴン' },
  { name:'ヒートラ', sprite:'🦎', type:'volcano', hp:25, atk:10, speed:8, skill:'火炎舌', evolved:'ヘルヒートラ' },
  { name:'マグマウル', sprite:'🐛', type:'volcano', hp:30, atk:8, speed:4, skill:'溶岩噴射', evolved:'マグマロード' },
  { name:'バーンバード', sprite:'🐦', type:'volcano', hp:22, atk:11, speed:11, skill:'フェニックス', evolved:'レッドフェニックス' }
];

const $ = id => document.getElementById(id);
const els = {
  scene:$('scene'), areaName:$('areaName'), day:$('dayValue'), weather:$('weatherValue'),
  enemyCard:$('enemyCard'), enemySprite:$('enemySprite'), enemyName:$('enemyName'),
  enemyLevel:$('enemyLevel'), enemyHpBar:$('enemyHpBar'), enemyHpText:$('enemyHpText'),
  playerCard:$('playerCard'), playerSprite:$('playerSprite'), playerName:$('playerName'),
  playerLevel:$('playerLevel'), playerHpBar:$('playerHpBar'), playerHpText:$('playerHpText'),
  log:$('logBubble'), party:$('party'), captureCount:$('captureCount'),
  exploreControls:$('exploreControls'), battleControls:$('battleControls'),
  toast:$('toast'), restBtn:$('restBtn'), rosterBtn:$('rosterBtn'),
  labOverlay:$('labOverlay'), labContent:$('labContent'), labTitle:$('labTitle'),
  closeLabBtn:$('closeLabBtn')
};

let area = 'forest';
let day = 1;
let enemy = null;
let battleLock = false;
let discovered = new Set(['モスドラ']);
let reserve = [];
let party = [{
  ...species[0], level:1, xp:0, xpNeed:24,
  maxHp:28, hp:28
}];
let activeIndex = 0;

const areaInfo = {
  forest:{ name:'セロリの森', weather:'うるわしの森', types:['forest','forest','forest','cave'] },
  cave:{ name:'星くず洞窟', weather:'静かな鍾乳洞', types:['cave','cave','cave','forest'] },
  volcano:{ name:'紅蓮火山', weather:'灼熱の風', types:['volcano','volcano','volcano','cave'] }
};

function makeWild(type) {
  const choices = species.filter(s => s.type === type);
  const base = choices[Math.floor(Math.random()*choices.length)];
  const level = Math.max(1, day + Math.floor(Math.random()*3)-1);
  const maxHp = base.hp + (level-1)*5;
  return {
    ...base, level, maxHp, hp:maxHp,
    atk:base.atk+(level-1)*2,
    xp:0
  };
}

function setPartyActive(index) {
  if (index >= party.length) return;
  if (party[index].hp <= 0) {
    const replacement = party.findIndex((m,i) => i !== index && m.hp > 0);
    if (replacement < 0) { endAdventure(); return; }
    index = replacement;
  }
  activeIndex = index;
  render();
}

function render() {
  const active = party[activeIndex];
  if (active) {
    els.playerSprite.textContent = active.sprite;
    els.playerName.textContent = active.name;
    els.playerLevel.textContent = `LV.${active.level}`;
    els.playerHpText.textContent = `${active.hp} / ${active.maxHp}`;
    els.playerHpBar.style.width = `${active.hp/active.maxHp*100}%`;
  }

  if (enemy) {
    els.enemyCard.style.opacity = '1';
    els.enemySprite.textContent = enemy.sprite;
    els.enemyName.textContent = enemy.name;
    els.enemyLevel.textContent = `LV.${enemy.level}`;
    els.enemyHpText.textContent = `${enemy.hp} / ${enemy.maxHp}`;
    els.enemyHpBar.style.width = `${enemy.hp/enemy.maxHp*100}%`;
  } else {
    els.enemyCard.style.opacity = '.18';
  }

  els.areaName.textContent = areaInfo[area].name;
  els.weather.textContent = areaInfo[area].weather;
  els.day.textContent = day;
  els.captureCount.textContent = `${discovered.size} / ${species.length} 図鑑`;
  els.restBtn.disabled = Boolean(enemy);
  renderParty();
}

function renderParty() {
  els.party.innerHTML = '';
  for (let i=0;i<3;i++) {
    const slot=document.createElement('button');
    slot.type='button';
    if (!party[i]) {
      slot.className='party-slot empty';
      slot.textContent='空き';
    } else {
      const m=party[i];
      slot.className=`party-slot${i===activeIndex?' active':''}`;
      slot.innerHTML=`<span class="mini">${m.sprite}</span><span class="info"><strong>${m.name}</strong><span>LV.${m.level}</span><span class="mini-hp"><i style="width:${m.hp/m.maxHp*100}%"></i></span></span>`;
      slot.addEventListener('click',()=>switchMonster(i));
    }
    els.party.appendChild(slot);
  }
}

function toast(message) {
  els.toast.textContent=message;
  els.toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>els.toast.classList.remove('show'),1400);
}

function startBattle() {
  battleLock=false;
  els.exploreControls.classList.add('hidden');
  els.battleControls.classList.remove('hidden');
  els.log.textContent=`野生の${enemy.name}が現れた！`;
}

function explore() {
  if (battleLock) return;
  const types=areaInfo[area].types;
  enemy=makeWild(types[Math.floor(Math.random()*types.length)]);
  els.scene.className=`scene ${area}`;
  els.enemyCard.classList.remove('capture','hit');
  els.playerCard.classList.remove('capture','hit');
  startBattle();
  render();
}

function damageMonster(card, amount) {
  card.classList.remove('hit');
  void card.offsetWidth;
  card.classList.add('hit');
  setTimeout(()=>card.classList.remove('hit'),300);
}

function battleAction(action) {
  if (!enemy || battleLock) return;
  const active=party[activeIndex];
  if (!active || active.hp<=0) { switchAliveMonster(); return; }
  battleLock=true;

  if (action==='run') {
    els.log.textContent='うまく逃げ切った。';
    finishBattle();
    return;
  }

  if (action==='capture') {
    const hpRatio=enemy.hp/enemy.maxHp;
    const chance=Math.min(.85,.18+(1-hpRatio)*.72);
    if (Math.random()<chance) {
      damageMonster(els.enemyCard,0);
      els.enemyCard.classList.add('capture');
      const caught={...enemy,xp:0,xpNeed:24+(enemy.level*4)};
      if (party.length<3) {
        party.push(caught);
        toast(`${enemy.name}を仲間にした！`);
      } else {
        reserve.push(caught);
        toast(`${enemy.name}は控えポケットへ！`);
      }
      discovered.add(enemy.name);
      day++;
      els.log.textContent=`捕獲成功！${enemy.name}が仲間になった。`;
      setTimeout(finishBattle,650);
    } else {
      els.log.textContent='捕獲に失敗。もう一度狙おう。';
      setTimeout(enemyTurn,420);
    }
    return;
  }

  let damage;
  if (action==='skill') {
    damage=active.atk*2+Math.floor(Math.random()*5);
    els.log.textContent=`${active.name}の「${active.skill}！」${damage}ダメージ！`;
  } else {
    damage=active.atk+Math.floor(Math.random()*4)-1;
    els.log.textContent=`${active.name}の攻撃！${damage}ダメージ！`;
  }
  enemy.hp=Math.max(0,enemy.hp-damage);
  damageMonster(els.enemyCard,damage);
  render();

  if (enemy.hp<=0) {
    setTimeout(winBattle,450);
  } else {
    setTimeout(enemyTurn,650);
  }
}

function enemyTurn() {
  if (!enemy) return;
  const active=party[activeIndex];
  if (!active) return;
  const damage=Math.max(1,enemy.atk+Math.floor(Math.random()*3)-2);
  active.hp=Math.max(0,active.hp-damage);
  els.log.textContent=`${enemy.name}の反撃！${damage}ダメージ！`;
  damageMonster(els.playerCard,damage);
  render();
  if (active.hp<=0) {
    toast(`${active.name}は倒れた`);
    const next=party.findIndex(m=>m.hp>0);
    if (next>=0) setTimeout(()=>{ setPartyActive(next); battleLock=false; els.log.textContent=`${party[next].name}が出てきた！`; },700);
    else setTimeout(endAdventure,700);
  } else {
    battleLock=false;
  }
}

function winBattle() {
  const gain=14+enemy.level*5;
  const active=party[activeIndex];
  active.xp+=gain;
  els.log.textContent=`${enemy.name}を観察できた！経験値 +${gain}`;
  while (active.xp>=active.xpNeed) levelUp(active);
  if (Math.random()<.18) {
    active.hp=Math.min(active.maxHp,active.hp+8);
    toast('森の力でHP回復');
  }
  day++;
  party.forEach(m=>{
    if (m.hp<=0) m.hp=Math.ceil(m.maxHp*.25);
  });
  render();
  setTimeout(finishBattle,900);
}

function levelUp(monster) {
  monster.xp-=monster.xpNeed;
  monster.level++;
  monster.xpNeed+=18+monster.level*2;
  monster.maxHp+=5;
  monster.hp=monster.maxHp;
  monster.atk+=2;
  toast(`${monster.name}はレベル${monster.level}になった！`);

  if (monster.level>=10 && monster.evolved && !monster.name.includes('進化')) {
    const originalName=monster.name;
    monster.name=monster.evolved;
    monster.maxHp+=12;
    monster.hp=monster.maxHp;
    monster.atk+=4;
    monster.sprite=monster.type==='forest'?'🌳':monster.type==='cave'?'👹':'🔥';
    monster.skill='究極'+monster.skill;
    toast(`${originalName}が進化！`);
  }
}

function switchMonster(index) {
  if (index===activeIndex) return;
  if (party[index].hp<=0) { toast('ひんしのモンスターには交代できない'); return; }
  activeIndex=index;
  if (!enemy) {
    els.log.textContent=`${party[index].name}をバトルに出す準備をした。`;
    render();
    return;
  }
  if (battleLock) return;
  els.log.textContent=`${party[index].name}をバトルに出した！`;
  render();
  battleLock=true;
  setTimeout(enemyTurn,500);
}

function switchAliveMonster() {
  const index=party.findIndex(m=>m.hp>0);
  if (index>=0) setPartyActive(index);
  else endAdventure();
}

function finishBattle() {
  enemy=null;
  battleLock=false;
  els.battleControls.classList.add('hidden');
  els.exploreControls.classList.remove('hidden');
  els.log.textContent='探索の準備ができた。';
  render();
}

function endAdventure() {
  enemy=null;
  battleLock=true;
  els.log.textContent='パーティが全滅した。研究所へ帰還します。';
  party.forEach(m=>{m.hp=Math.ceil(m.maxHp*.5)});
  reserve.forEach(m=>{m.hp=Math.ceil(m.maxHp*.5)});
  els.battleControls.classList.add('hidden');
  els.exploreControls.classList.remove('hidden');
  day++;
  render();
  setTimeout(()=>{battleLock=false;els.log.textContent='回復したモンスターたちが待っている。'},700);
}

function restAll() {
  if (enemy) {
    toast('バトル中は研究所へ戻れません');
    return;
  }
  party.forEach(m=>{m.hp=m.maxHp});
  reserve.forEach(m=>{m.hp=m.maxHp});
  day++;
  els.log.textContent='研究所で全モンスターを回復した。';
  toast('パーティと控えが全回復！');
  render();
  if (els.labOverlay.classList.contains('active')) openLab();
}

function monsterCard(m, active=false, reserveIndex=-1) {
  const card=document.createElement('button');
  card.type='button';
  card.className=`lab-card${active?' active':''}`;
  card.innerHTML=`
    <div class="lab-card-head">
      <span class="lab-sprite">${m.sprite}</span>
      <div><strong>${m.name}</strong><span>LV.${m.level} / ${m.type==='forest'?'森':m.type==='cave'?'洞窟':'火山'}</span></div>
    </div>
    <div class="lab-hp"><i style="width:${m.hp/m.maxHp*100}%"></i></div>
    <small>${m.hp} / ${m.maxHp} HP / ATK ${m.atk}</small>
  `;
  return card;
}

function openLab() {
  els.labOverlay.classList.add('active');
  els.labTitle.textContent='図鑑・編成';
  els.labContent.innerHTML='';

  const partyTitle=document.createElement('div');
  partyTitle.className='lab-section-title';
  partyTitle.innerHTML=`<span>バトルパーティ</span><span>${party.length} / 3</span>`;
  els.labContent.appendChild(partyTitle);

  const partyGrid=document.createElement('div');
  partyGrid.className='lab-grid';
  party.forEach((m,index)=>{
    const card=monsterCard(m,index===activeIndex);
    card.disabled=Boolean(enemy);
    card.addEventListener('click',()=>{
      activeIndex=index;
      els.log.textContent=`${m.name}をバトルに出す準備をした。`;
      render();
      openLab();
    });
    partyGrid.appendChild(card);
  });
  els.labContent.appendChild(partyGrid);

  const reserveTitle=document.createElement('div');
  reserveTitle.className='lab-section-title';
  reserveTitle.innerHTML=`<span>控えモンスター</span><span>${reserve.length}匹</span>`;
  els.labContent.appendChild(reserveTitle);

  const reserveGrid=document.createElement('div');
  reserveGrid.className='lab-grid';
  if (!reserve.length) {
    const empty=document.createElement('div');
    empty.className='dex-card';
    empty.textContent='控えはいません';
    reserveGrid.appendChild(empty);
  } else {
    reserve.forEach((m,index)=>{
      const card=monsterCard(m);
      card.disabled=Boolean(enemy);
      card.addEventListener('click',()=>swapWithReserve(index));
      reserveGrid.appendChild(card);
    });
  }
  els.labContent.appendChild(reserveGrid);

  const dexTitle=document.createElement('div');
  dexTitle.className='lab-section-title';
  dexTitle.innerHTML=`<span>モンスター図鑑</span><span>${discovered.size} / ${species.length}</span>`;
  els.labContent.appendChild(dexTitle);

  const dexGrid=document.createElement('div');
  dexGrid.className='dex-grid';
  species.forEach(m=>{
    const found=discovered.has(m.name);
    const card=document.createElement('div');
    card.className=`dex-card${found?'':' unknown'}`;
    card.innerHTML=`<div><span>${found?m.sprite:'?'}</span><strong>${found?m.name:'？？？'}</strong></div>`;
    dexGrid.appendChild(card);
  });
  els.labContent.appendChild(dexGrid);
}

function swapWithReserve(index) {
  if (enemy) {
    toast('バトル中は編成できません');
    return;
  }
  if (!party.length) return;
  const reserveMonster=reserve[index];
  const partyMonster=party[activeIndex];
  party[activeIndex]=reserveMonster;
  reserve[index]=partyMonster;
  els.log.textContent=`${partyMonster.name}と${reserveMonster.name}を入れ替えた。`;
  toast('パーティ編成を更新');
  render();
  openLab();
}

function closeLab() {
  els.labOverlay.classList.remove('active');
}

document.querySelectorAll('.area-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    if (enemy) return;
    area=btn.dataset.area;
    document.querySelectorAll('.area-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    els.scene.className=`scene ${area}`;
    render();
  });
});
$('exploreBtn').addEventListener('click',explore);
document.querySelectorAll('[data-action]').forEach(btn=>{
  btn.addEventListener('click',()=>battleAction(btn.dataset.action));
});
$('soundBtn').addEventListener('click',()=>toast('サウンドON'));
els.restBtn.addEventListener('click',restAll);
els.rosterBtn.addEventListener('click',openLab);
els.closeLabBtn.addEventListener('click',closeLab);
els.labOverlay.addEventListener('click',(event)=>{
  if (event.target===els.labOverlay) closeLab();
});
window.addEventListener('keydown',(event)=>{
  if (event.key==='Escape') closeLab();
});

render();
