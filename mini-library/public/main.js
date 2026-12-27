const categories={
  flame:{label:'炎の魔法',tag:'炎属性',icon:'🔥',book:'📕',rune:'ᚠ',titles:['紅蓮の詠唱','灰燼の魔導書','火竜の契約','太陽炉の記録','燃ゆる星の書']},
  tide:{label:'水の魔法',tag:'水属性',icon:'💧',book:'📘',rune:'〰',titles:['深海の祈り','蒼波の秘術','月影の水鏡','氷晶の年代記','雨呼びの書']},
  grove:{label:'森の魔法',tag:'森属性',icon:'🌿',book:'📗',rune:'❋',titles:['古樹の言葉','翠玉の薬草誌','精霊の庭園','蔦巻く予言','若葉の魔法陣']}
};
const STORAGE_KEY='mini-library-best-score';
const ROUND_SECONDS=60;
const $=id=>document.getElementById(id);
const ui={
  best:$('bestScore'),score:$('score'),time:$('time'),combo:$('combo'),lives:$('lives'),
  icon:$('bookIcon'),tag:$('bookTag'),title:$('bookTitle'),clue:$('bookClue'),rune:$('bookRune'),
  status:$('status'),feedback:$('feedback'),sorted:$('sortedCount'),progress:$('progress'),
  overlay:$('overlay'),modalTitle:$('modalTitle'),modalText:$('modalText'),result:$('result'),
  start:$('startBtn'),book:document.querySelector('.open-book'),shelves:[...document.querySelectorAll('.shelf')]
};
let state={active:false,score:0,combo:0,maxCombo:0,lives:3,sorted:0,time:ROUND_SECONDS,category:null};
let bestScore=Number(localStorage.getItem(STORAGE_KEY))||0;
let endTime=0;
let timerFrame=0;

function chooseBook(){
  const keys=Object.keys(categories);
  const key=keys[Math.floor(Math.random()*keys.length)];
  const category=categories[key];
  state.category=key;
  ui.icon.textContent=category.book;
  ui.tag.textContent=category.tag;
  ui.title.textContent=category.titles[Math.floor(Math.random()*category.titles.length)];
  ui.rune.textContent=category.rune;
  ui.clue.textContent=`表紙の紋章「${category.rune}」が示す属性の書架へ。`;
}
function render(){
  ui.best.textContent=bestScore.toLocaleString();
  ui.score.textContent=state.score.toLocaleString();
  ui.time.textContent=Math.ceil(state.time);
  ui.combo.textContent=state.combo;
  ui.lives.textContent=Array.from({length:3},(_,i)=>i<state.lives?'♥':'♡').join(' ');
  ui.sorted.textContent=`${state.sorted} 冊`;
  ui.progress.style.width=`${Math.min(100,state.sorted%20/20*100)}%`;
  ui.status.textContent=state.active?'整理中':state.lives===0||state.time<=0?'閉館':'準備中';
}
function startGame(){
  state={active:true,score:0,combo:0,maxCombo:0,lives:3,sorted:0,time:ROUND_SECONDS,category:null};
  ui.overlay.classList.remove('active');
  ui.result.classList.add('hidden');
  ui.start.textContent='もう一度挑戦';
  chooseBook();
  endTime=performance.now()+ROUND_SECONDS*1000;
  render();
  cancelAnimationFrame(timerFrame);
  timerFrame=requestAnimationFrame(updateTimer);
}
function updateTimer(now){
  if(!state.active)return;
  state.time=Math.max(0,(endTime-now)/1000);
  render();
  if(state.time<=0){finishGame();return}
  timerFrame=requestAnimationFrame(updateTimer);
}
function chooseShelf(key){
  if(!state.active)return;
  const correct=key===state.category;
  const shelf=ui.shelves.find(item=>item.dataset.category===key);
  shelf.classList.remove('correct','wrong');
  void shelf.offsetWidth;
  shelf.classList.add(correct?'correct':'wrong');
  setTimeout(()=>shelf.classList.remove('correct','wrong'),230);
  if(correct){
    state.combo++;
    state.maxCombo=Math.max(state.maxCombo,state.combo);
    state.sorted++;
    state.score+=10+Math.min(state.combo-1,10)*2;
    ui.feedback.textContent=state.combo%5===0?'連続正解！時間ボーナス +3秒':'正解！書架に収めた';
    if(state.combo%5===0){endTime+=3000;state.time+=3}
    ui.book.classList.remove('correct','wrong');
    void ui.book.offsetWidth;
    ui.book.classList.add('correct');
    setTimeout(()=>ui.book.classList.remove('correct'),180);
    chooseBook();
  }else{
    state.lives--;
    state.combo=0;
    ui.feedback.textContent='違う書架だ。紋章を確認して！';
    ui.book.classList.remove('wrong');
    void ui.book.offsetWidth;
    ui.book.classList.add('wrong');
    if(state.lives<=0){render();finishGame();return}
  }
  render();
}
function finishGame(){
  state.active=false;
  cancelAnimationFrame(timerFrame);
  const newRecord=state.score>bestScore;
  if(newRecord){
    bestScore=state.score;
    localStorage.setItem(STORAGE_KEY,String(bestScore));
  }
  render();
  ui.modalTitle.textContent=state.lives===0?'図書館は閉館です':'整理終了！';
  ui.modalText.textContent=newRecord?'新しい知識記録を達成した！':`${state.sorted}冊の魔法書を整理した。`;
  ui.result.innerHTML=`${state.score.toLocaleString()}<small>知識点 · 最大コンボ ${state.maxCombo}</small>`;
  ui.result.classList.remove('hidden');
  ui.start.textContent='もう一度挑戦';
  ui.overlay.classList.add('active');
}
ui.shelves.forEach(shelf=>shelf.addEventListener('click',()=>chooseShelf(shelf.dataset.category)));
ui.start.addEventListener('click',startGame);
window.addEventListener('keydown',event=>{
  if(!state.active)return;
  const key={Digit1:'flame',Digit2:'tide',Digit3:'grove'}[event.code];
  if(key){event.preventDefault();chooseShelf(key)}
});
chooseBook();
render();
