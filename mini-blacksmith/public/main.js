const SAVE_KEY='mini-blacksmith-save-v1';
const TOTAL_STRIKES=6;
const $=id=>document.getElementById(id);
const ui={
  coins:$('coins'),forged:$('forgedCount'),bestRank:$('bestRank'),hammerLevel:$('hammerLevel'),
  round:$('roundLabel'),hammer:$('hammer'),scene:document.querySelector('.anvil-scene'),
  hitLabel:$('hitLabel'),needle:$('needle'),hint:$('timingHint'),strikeCount:$('strikeCount'),
  progress:$('progressBar'),strikeBtn:$('strikeBtn'),strikeText:$('strikeText'),
  recentIcon:$('recentIcon'),recentName:$('recentName'),recentQuality:$('recentQuality'),
  upgradeBtn:$('upgradeBtn'),upgradeCost:$('upgradeCost'),overlay:$('overlay'),
  modalTitle:$('modalTitle'),modalText:$('modalText'),modalBtn:$('modalBtn'),
  rankResult:$('rankResult'),toast:$('toast'),weapon:$('weapon')
};
let state={coins:0,forged:0,bestRank:'—',hammerLevel:1,roundActive:false,strikes:0,scores:[],recent:null};
let pointer=0;
let pointerDirection=1;
let lastFrame=performance.now();
let animationFrame;

try{
  const saved=JSON.parse(localStorage.getItem(SAVE_KEY));
  if(saved)state={...state,...saved,roundActive:false,strikes:0,scores:[]};
}catch(error){console.error('Failed to load blacksmith save',error)}

function save(){
  const {roundActive,strikes,scores,...persistent}=state;
  localStorage.setItem(SAVE_KEY,JSON.stringify(persistent));
}
function updateMeter(delta){
  const speed=0.1+(state.hammerLevel-1)*0.003;
  pointer+=pointerDirection*delta*speed;
  if(pointer>=100){pointer=100;pointerDirection=-1}
  if(pointer<=0){pointer=0;pointerDirection=1}
  ui.needle.style.left=`${pointer}%`;
}
function loop(now){
  updateMeter(Math.min(now-lastFrame,50));
  lastFrame=now;
  animationFrame=requestAnimationFrame(loop);
}
function showToast(message){
  ui.toast.textContent=message;
  ui.toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer=setTimeout(()=>ui.toast.classList.remove('show'),1300);
}
function upgradePrice(){return Math.round(25*Math.pow(1.7,state.hammerLevel-1))}
function render(){
  ui.coins.textContent=state.coins.toLocaleString();
  ui.forged.textContent=state.forged;
  ui.bestRank.textContent=state.bestRank;
  ui.hammerLevel.textContent=`Lv.${state.hammerLevel}`;
  ui.upgradeCost.textContent=upgradePrice().toLocaleString();
  ui.upgradeBtn.disabled=state.coins<upgradePrice();
  ui.strikeCount.textContent=`${state.strikes} / ${TOTAL_STRIKES} 打`;
  ui.progress.style.width=`${state.strikes/TOTAL_STRIKES*100}%`;
  ui.strikeBtn.disabled=false;
  ui.strikeText.textContent=state.roundActive?'ハンマーを振る':'鍛造を始める';
  ui.round.textContent=state.roundActive?`鍛造中 · ${state.strikes+1}打目`:'鍛造の準備';
  if(state.recent){
    ui.recentIcon.textContent=state.recent.icon;
    ui.recentName.textContent=state.recent.name;
    ui.recentQuality.textContent=`ランク ${state.recent.rank} · +${state.recent.reward} 🪙`;
  }
}
function startRound(){
  if(state.roundActive)return;
  state.roundActive=true;
  state.strikes=0;
  state.scores=[];
  ui.hitLabel.textContent='ゲージを見て、中央で叩こう！';
  ui.hint.textContent='極上ゾーンに近いほど高ランク';
  render();
}
function timingScore(){
  const distance=Math.abs(pointer-50);
  const perfectWidth=Math.max(2,5+state.hammerLevel*1.5);
  if(distance<=perfectWidth)return {score:100,label:'PERFECT',className:'perfect'};
  if(distance<=15+state.hammerLevel)return {score:Math.round(85-(distance-perfectWidth)*1.5),label:'GREAT',className:'great'};
  if(distance<=31)return {score:Math.round(60-(distance-15)*1.3),label:'GOOD',className:'good'};
  return {score:Math.max(5,Math.round(30-distance*.35)),label:'MISS',className:'miss'};
}
function strike(){
  if(!state.roundActive)return;
  const result=timingScore();
  state.scores.push(result.score);
  state.strikes++;
  ui.hammer.classList.remove('strike');
  ui.scene.classList.remove('sparks');
  void ui.hammer.offsetWidth;
  ui.hammer.classList.add('strike');
  ui.scene.classList.add('sparks');
  ui.hitLabel.textContent=result.label;
  ui.hitLabel.dataset.judge=result.className;
  ui.hint.textContent=`${result.label}！精度 ${result.score}%`;
  render();
  if(state.strikes>=TOTAL_STRIKES)setTimeout(finishRound,380);
}
const weapons=[
  {name:'鉄のショートソード',icon:'🗡️'},
  {name:'鋼のロングソード',icon:'⚔️'},
  {name:'炎紋のブレード',icon:'🔥'},
  {name:'月光の聖剣',icon:'🌙'},
  {name:'竜王殺し',icon:'🐉'}
];
const ranks=[
  {min:0,rank:'C',label:'駆け出しの鍛冶',multiplier:1},
  {min:58,rank:'B',label:'実用的な一本',multiplier:1.4},
  {min:74,rank:'A',label:'名工の逸品',multiplier:2},
  {min:88,rank:'S',label:'伝説の名剣',multiplier:3.5},
  {min:97,rank:'SS',label:'神話級の至宝',multiplier:6}
];
function finishRound(){
  const average=Math.round(state.scores.reduce((sum,value)=>sum+value,0)/TOTAL_STRIKES);
  const tier=[...ranks].reverse().find(item=>average>=item.min);
  const baseReward=8+state.forged*2+state.hammerLevel*3;
  const reward=Math.round(baseReward*tier.multiplier);
  const weapon=weapons[Math.min(weapons.length-1,Math.floor((tier.rank==='SS'?4:tier.rank==='S'?3:tier.rank==='A'?2:tier.rank==='B'?1:0)))];
  state.coins+=reward;
  state.forged++;
  if(ranks.findIndex(item=>item.rank===tier.rank)>ranks.findIndex(item=>item.rank===state.bestRank))state.bestRank=tier.rank;
  state.recent={...weapon,rank:tier.rank,reward};
  state.roundActive=false;
  save();
  render();
  ui.modalTitle.textContent=`武器が完成！`;
  ui.modalText.textContent=`6回の鍛造を終えた。平均判定は ${average}%！`;
  ui.rankResult.innerHTML=`<span class="rank">${tier.rank}</span><strong>${weapon.name}</strong><small>${tier.label} · 報酬 +${reward}コイン</small>`;
  ui.rankResult.classList.remove('hidden');
  ui.modalBtn.textContent='次の武器を鍛える';
  ui.overlay.classList.add('active');
  ui.hitLabel.textContent=`${tier.rank}ランク完成！`;
}
function buyUpgrade(){
  const cost=upgradePrice();
  if(state.coins<cost)return;
  state.coins-=cost;
  state.hammerLevel++;
  save();render();
  showToast(`ハンマーをLv.${state.hammerLevel}に強化！`);
}
ui.strikeBtn.addEventListener('click',()=>{
  if(!state.roundActive)startRound();
  else strike();
});
ui.modalBtn.addEventListener('click',()=>{
  ui.overlay.classList.remove('active');
  ui.rankResult.classList.add('hidden');
  startRound();
});
ui.upgradeBtn.addEventListener('click',buyUpgrade);
window.addEventListener('keydown',event=>{
  if(event.code==='Space'||event.code==='Enter'){
    event.preventDefault();
    if(ui.overlay.classList.contains('active'))return;
    if(!state.roundActive)startRound();
    else strike();
  }
});
window.addEventListener('resize',()=>{lastFrame=performance.now()});
render();
animationFrame=requestAnimationFrame(loop);
