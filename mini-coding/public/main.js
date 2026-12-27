(() => {
  const cols=7,rows=6,start={x:0,y:5},goal={x:6,y:0};
  const walls=new Set(['1,5','3,5','4,5','5,5','6,5','1,3','3,3','4,3','5,3','6,3','0,2','1,2','5,2','6,2','0,1','1,1','2,1','3,1','5,1','6,1','1,0','2,0','3,0']);
  const dirs={up:{x:0,y:-1,label:'⬆️ 上へ',key:'ArrowUp'},right:{x:1,y:0,label:'➡️ 右へ',key:'ArrowRight'},down:{x:0,y:1,label:'⬇️ 下へ',key:'ArrowDown'},left:{x:-1,y:0,label:'⬅️ 左へ',key:'ArrowLeft'}};
  let program=[],pos={...start},busy=false,won=false;
  const board=document.querySelector('#board');
  function render(active=-1){
    board.replaceChildren();
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const c=document.createElement('div');c.className='cell';
      if(walls.has(`${x},${y}`))c.classList.add('wall');
      if(x===start.x&&y===start.y)c.classList.add('start');
      if(x===goal.x&&y===goal.y){c.classList.add('goal');c.textContent='🏁';}
      if(x===pos.x&&y===pos.y){c.classList.add('robot');c.textContent='🤖';}
      board.append(c);
    }
    const list=document.querySelector('#program');list.replaceChildren();
    if(!program.length){const li=document.createElement('li');li.className='empty';li.textContent='命令を追加しよう';list.append(li);}
    program.forEach((d,i)=>{const li=document.createElement('li');li.textContent=`${String(i+1).padStart(2,'0')}　${dirs[d].label}`;if(i===active)li.classList.add('active');list.append(li);});
    document.querySelector('#amount').textContent=`${program.length} / 20`;
  }
  function add(d){if(busy||won||program.length>=20)return;program.push(d);document.querySelector('#message').textContent='プログラムを組み立て中';render();}
  async function run(){
    if(busy||won)return;if(!program.length){document.querySelector('#message').textContent='まず命令ブロックを追加してね';return;}
    busy=true;document.querySelector('#message').textContent='実行中…';
    for(let i=0;i<program.length;i++){
      render(i);await new Promise(r=>setTimeout(r,380));
      const d=dirs[program[i]],next={x:pos.x+d.x,y:pos.y+d.y};
      if(next.x<0||next.x>=cols||next.y<0||next.y>=rows||walls.has(`${next.x},${next.y}`)){
        document.querySelector('#message').textContent=`${i+1}手目で壁にぶつかった！`;busy=false;render();return;
      }
      pos=next;render(i);
      if(pos.x===goal.x&&pos.y===goal.y){won=true;document.querySelector('#message').textContent=`ゴール！ ${i+1}手で到着 🎉`;busy=false;render(i);return;}
      await new Promise(r=>setTimeout(r,210));
    }
    busy=false;document.querySelector('#message').textContent='まだゴールできていないよ。命令を追加しよう';render();
  }
  document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>add(b.dataset.dir)));
  document.querySelector('#run').addEventListener('click',run);
  document.querySelector('#undo').addEventListener('click',()=>{if(!busy&&!won){program.pop();render();}});
  document.querySelector('#clear').addEventListener('click',()=>{if(!busy&&!won){program=[];render();}});
  document.querySelector('#retry').addEventListener('click',()=>{if(busy)return;program=[];pos={...start};won=false;document.querySelector('#message').textContent='命令を作ってね';render();});
  document.addEventListener('keydown',e=>{const entry=Object.entries(dirs).find(([,v])=>v.key===e.key);if(entry){e.preventDefault();add(entry[0]);}});
  render();
})();
