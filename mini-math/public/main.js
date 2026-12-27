(() => {
  const duration=45,total=10;
  let score=0,elapsed=0,answer=0,locked=false,timer=null;
  const $=s=>document.querySelector(s);
  function problem(){
    const op=Math.floor(Math.random()*4);let a,b,symbol;
    if(op===0){a=rand(3,30);b=rand(2,25);answer=a+b;symbol='＋';}
    else if(op===1){a=rand(8,40);b=rand(2,a);answer=a-b;symbol='−';}
    else if(op===2){a=rand(2,12);b=rand(2,12);answer=a*b;symbol='×';}
    else{b=rand(2,12);answer=rand(2,12);a=b*answer;symbol='÷';}
    $('#question').textContent=`${a} ${symbol} ${b} = ?`;
    const choices=new Set([answer]);while(choices.size<4){const delta=rand(-Math.max(6,Math.ceil(answer*.4)),Math.max(8,Math.ceil(answer*.4)));if(answer+delta>=0)choices.add(answer+delta);}
    const opts=[...choices].sort(()=>Math.random()-.5),box=$('#answers');box.replaceChildren();
    opts.forEach((n,i)=>{const button=document.createElement('button');button.className='answer';button.textContent=n;button.dataset.value=n;button.setAttribute('aria-label',`選択肢 ${i+1}: ${n}`);button.addEventListener('click',()=>choose(n));box.append(button);});
    box.classList.remove('hidden');$('#round').textContent=`${score} / ${total}`;locked=false;
  }
  function rand(min,max){return Math.floor(Math.random()*(max-min+1))+min;}
  function choose(n){
    if(locked||!timer)return;locked=true;
    if(n===answer){score++;$('#feedback').textContent='正解！';$('#feedback').className='feedback ok';}
    else{$('#feedback').textContent=`おしい！ 答えは ${answer}`;$('#feedback').className='feedback no';}
    $('#score').textContent=score;$('#round').textContent=`${score} / ${total}`;
    $('#answers').classList.add('hidden');
    if(score>=total){finish(true);return;}
    setTimeout(()=>{if(timer){$('#feedback').textContent='';$('#feedback').className='feedback';problem();}},450);
  }
  function tick(){elapsed++;const left=Math.max(0,duration-elapsed);$('#time').textContent=left;$('#timerBar').style.width=`${left/duration*100}%`;if(left<=10)$('#timerBar').style.background='#ef8b6d';if(left<=0)finish(false);}
  function finish(cleared){
    clearInterval(timer);timer=null;$('#answers').classList.add('hidden');$('#question').textContent=cleared?'クリア！ 🎉':'タイムアップ！';
    $('#feedback').textContent=cleared?'すばやい計算、すごい！':'次はもっといけるよ。';$('#feedback').className='feedback';
    $('#result').textContent=`${duration-elapsed}秒で ${score} 問正解！`;$('#result').classList.remove('hidden');$('#start').textContent='↻ もう一度';$('#start').classList.remove('hidden');
  }
  function start(){clearInterval(timer);score=elapsed=0;$('#score').textContent='0';$('#time').textContent=duration;$('#timerBar').style.width='100%';$('#timerBar').style.background='';$('#result').classList.add('hidden');$('#start').classList.add('hidden');$('#feedback').textContent='';$('#feedback').className='feedback';problem();timer=setInterval(tick,1000);}
  $('#start').addEventListener('click',start);
  document.addEventListener('keydown',e=>{if(!timer||locked||!['1','2','3','4'].includes(e.key))return;const button=$$('#answers .answer')[Number(e.key)-1];if(button)choose(Number(button.dataset.value));});
  function $$(s){return document.querySelectorAll(s);}
})();
