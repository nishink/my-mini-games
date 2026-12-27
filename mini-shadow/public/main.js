(() => {
  const items = [
    {name:'ねこ',shape:'cat',emoji:'🐈'}, {name:'ちょう',shape:'butterfly',emoji:'🦋'},
    {name:'木',shape:'tree',emoji:'🌳'}, {name:'かさ',shape:'umbrella',emoji:'☂️'},
    {name:'飛行機',shape:'plane',emoji:'✈️'}, {name:'魚',shape:'fish',emoji:'🐟'},
    {name:'ロケット',shape:'rocket',emoji:'🚀'}, {name:'きのこ',shape:'mushroom',emoji:'🍄'}
  ];
  const canvas=document.querySelector('#shadow'),ctx=canvas.getContext('2d');
  let order=[],index=0,score=0,locked=false;
  const shuffle=a=>a.sort(()=>Math.random()-.5);
  function silhouette(shape) {
    ctx.clearRect(0,0,360,220); ctx.fillStyle='#f1effb';ctx.fillRect(0,0,360,220);
    ctx.save();ctx.translate(180,115);ctx.fillStyle='#242438';ctx.strokeStyle='#242438';ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';
    const path=(d)=>{ctx.beginPath();d();ctx.fill();};
    switch(shape){
      case 'cat':
        path(()=>{ctx.ellipse(0,20,68,39,0,0,Math.PI*2);ctx.arc(51,-5,35,0,Math.PI*2);ctx.moveTo(26,-26);ctx.lineTo(31,-68);ctx.lineTo(57,-34);ctx.moveTo(64,-34);ctx.lineTo(91,-66);ctx.lineTo(88,-16);ctx.fill();});
        ctx.beginPath();ctx.moveTo(-48,24);ctx.quadraticCurveTo(-100,8,-79,-27);ctx.stroke();break;
      case 'butterfly':
        path(()=>{ctx.ellipse(-47,-16,45,32,-.5,0,7);ctx.ellipse(46,-16,45,32,.5,0,7);ctx.ellipse(-42,28,35,24,.5,0,7);ctx.ellipse(42,28,35,24,-.5,0,7);ctx.roundRect(-7,-48,14,105,7);});
        ctx.beginPath();ctx.moveTo(-2,-42);ctx.quadraticCurveTo(-24,-68,-39,-59);ctx.moveTo(2,-42);ctx.quadraticCurveTo(24,-68,39,-59);ctx.stroke();break;
      case 'tree':
        ctx.fillRect(-13,10,26,77);path(()=>{ctx.arc(0,-25,62,0,7);ctx.arc(-43,4,38,0,7);ctx.arc(44,5,38,0,7);});break;
      case 'umbrella':
        path(()=>{ctx.arc(0,-2,78,Math.PI,Math.PI*2);ctx.lineTo(78,-2);ctx.quadraticCurveTo(58,19,39,-2);ctx.quadraticCurveTo(19,20,0,-2);ctx.quadraticCurveTo(-20,20,-39,-2);ctx.quadraticCurveTo(-58,19,-78,-2);});
        ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(0,59);ctx.quadraticCurveTo(0,80,20,80);ctx.stroke();break;
      case 'plane':
        path(()=>{ctx.moveTo(-98,4);ctx.lineTo(-27,-9);ctx.lineTo(-2,-67);ctx.lineTo(16,-70);ctx.lineTo(8,-7);ctx.lineTo(83,-21);ctx.lineTo(101,-8);ctx.lineTo(13,13);ctx.lineTo(8,55);ctx.lineTo(32,68);ctx.lineTo(28,78);ctx.lineTo(0,68);ctx.lineTo(-23,78);ctx.lineTo(-28,68);ctx.lineTo(-8,54);ctx.lineTo(-10,12);ctx.closePath();});break;
      case 'fish':
        path(()=>{ctx.ellipse(-12,0,66,42,0,0,7);ctx.moveTo(48,0);ctx.lineTo(99,-38);ctx.lineTo(95,38);ctx.closePath();ctx.moveTo(-7,-39);ctx.lineTo(20,-67);ctx.lineTo(34,-34);ctx.closePath();});break;
      case 'rocket':
        path(()=>{ctx.moveTo(0,-83);ctx.quadraticCurveTo(49,-47,39,25);ctx.lineTo(0,52);ctx.lineTo(-39,25);ctx.quadraticCurveTo(-49,-47,0,-83);ctx.moveTo(-37,1);ctx.lineTo(-66,35);ctx.lineTo(-41,38);ctx.moveTo(37,1);ctx.lineTo(66,35);ctx.lineTo(41,38);});
        ctx.beginPath();ctx.arc(0,-22,13,0,7);ctx.fill();ctx.moveTo(-15,48);ctx.lineTo(-25,72);ctx.lineTo(-7,60);ctx.moveTo(15,48);ctx.lineTo(25,72);ctx.lineTo(7,60);ctx.fill();break;
      case 'mushroom':
        path(()=>{ctx.moveTo(-30,69);ctx.lineTo(-23,7);ctx.quadraticCurveTo(-75,-3,-72,-30);ctx.quadraticCurveTo(-65,-83,0,-79);ctx.quadraticCurveTo(65,-83,72,-30);ctx.quadraticCurveTo(75,-3,23,7);ctx.lineTo(30,69);ctx.closePath();});break;
    }
    ctx.restore();
  }
  function show() {
    if(index>=order.length){document.querySelector('.card').classList.add('hidden');document.querySelector('.scorebar').classList.add('hidden');document.querySelector('#finalScore').textContent=score;document.querySelector('#result').classList.remove('hidden');return;}
    locked=false;document.querySelector('#progress').textContent=`${index+1} / ${order.length} 問`;document.querySelector('#score').textContent=score;
    const answer=order[index];silhouette(answer.shape);
    const opts=shuffle([answer,...shuffle(items.filter(x=>x!==answer)).slice(0,3)]);
    const box=document.querySelector('#choices');box.replaceChildren();document.querySelector('#feedback').textContent='';
    opts.forEach(opt=>{const b=document.createElement('button');b.className='choice';b.textContent=`${opt.emoji}  ${opt.name}`;b.addEventListener('click',()=>choose(opt===answer));box.append(b);});
  }
  function choose(correct){if(locked)return;locked=true;const f=document.querySelector('#feedback');
    if(correct){score++;f.textContent='正解！ すごい！';f.classList.remove('wrong');}else{f.textContent=`おしい！ 正解は「${order[index].name}」`;f.classList.add('wrong');}
    document.querySelectorAll('.choice').forEach(b=>b.disabled=true);document.querySelector('#score').textContent=score;
    setTimeout(()=>{index++;show();},850);
  }
  function start(){order=shuffle([...items]);index=0;score=0;document.querySelector('.card').classList.remove('hidden');document.querySelector('.scorebar').classList.remove('hidden');document.querySelector('#result').classList.add('hidden');show();}
  document.querySelector('#again').addEventListener('click',start);start();
})();
