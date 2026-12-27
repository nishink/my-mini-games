(() => {
  const countries=[
    {name:'日本',kind:'japan',colors:['#bc002d']},{name:'アメリカ',kind:'usa',colors:['#b22234','#fff','#3c3b6e']},
    {name:'フランス',kind:'france',colors:['#002395','#fff','#ed2939']},{name:'イタリア',kind:'italy',colors:['#009246','#fff','#ce2b37']},
    {name:'ドイツ',kind:'germany',colors:['#111','#d00','#ffce00']},{name:'ブラジル',kind:'brazil',colors:['#009739','#ffdf00','#002776']},
    {name:'カナダ',kind:'canada',colors:['#d80621','#fff']},{name:'スウェーデン',kind:'sweden',colors:['#006aa7','#fecc00']}
  ];
  const canvas=document.querySelector('#flag'),ctx=canvas.getContext('2d');let questions=[],index=0,score=0,locked=false;
  function paint(country){
    const w=300,h=190;ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
    switch(country.kind){
      case 'japan':ctx.fillStyle='#bc002d';ctx.beginPath();ctx.arc(150,95,39,0,Math.PI*2);ctx.fill();break;
      case 'france':case 'italy':{
        const c=country.colors;ctx.fillStyle=c[0];ctx.fillRect(0,0,100,h);ctx.fillStyle=c[1];ctx.fillRect(100,0,100,h);ctx.fillStyle=c[2];ctx.fillRect(200,0,100,h);break;}
      case 'germany':ctx.fillStyle='#111';ctx.fillRect(0,0,w,63);ctx.fillStyle='#d00';ctx.fillRect(0,63,w,64);ctx.fillStyle='#ffce00';ctx.fillRect(0,127,w,63);break;
      case 'usa':ctx.fillStyle='#b22234';ctx.fillRect(0,0,w,h);ctx.fillStyle='#fff';for(let y=14;y<h;y+=29)ctx.fillRect(0,y,w,14);ctx.fillStyle='#3c3b6e';ctx.fillRect(0,0,125,102);ctx.fillStyle='#fff';for(let y=10;y<95;y+=14)for(let x=9;x<118;x+=19){ctx.beginPath();ctx.arc(x+(Math.floor(y/14)%2)*8,y,2,0,7);ctx.fill();}break;
      case 'brazil':ctx.fillStyle='#009739';ctx.fillRect(0,0,w,h);ctx.fillStyle='#ffdf00';ctx.beginPath();ctx.moveTo(150,27);ctx.lineTo(272,95);ctx.lineTo(150,163);ctx.lineTo(28,95);ctx.closePath();ctx.fill();ctx.fillStyle='#002776';ctx.beginPath();ctx.arc(150,95,42,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(150,95,39,.25,2.8);ctx.stroke();break;
      case 'canada':ctx.fillStyle='#d80621';ctx.fillRect(0,0,75,h);ctx.fillRect(225,0,75,h);ctx.fillStyle='#fff';ctx.fillRect(75,0,150,h);ctx.fillStyle='#d80621';ctx.beginPath();ctx.moveTo(150,47);ctx.lineTo(162,75);ctx.lineTo(181,66);ctx.lineTo(174,88);ctx.lineTo(190,98);ctx.lineTo(165,101);ctx.lineTo(170,132);ctx.lineTo(150,116);ctx.lineTo(130,132);ctx.lineTo(135,101);ctx.lineTo(110,98);ctx.lineTo(126,88);ctx.lineTo(119,66);ctx.lineTo(138,75);ctx.closePath();ctx.fill();break;
      case 'sweden':ctx.fillStyle='#006aa7';ctx.fillRect(0,0,w,h);ctx.fillStyle='#fecc00';ctx.fillRect(90,0,24,h);ctx.fillRect(0,83,w,24);break;
    }
    ctx.strokeStyle='#dce1e6';ctx.lineWidth=2;ctx.strokeRect(1,1,w-2,h-2);
  }
  const shuffle=a=>a.sort(()=>Math.random()-.5);
  function show(){
    if(index>=10){document.querySelector('.card').classList.add('hidden');document.querySelector('.scorebar').classList.add('hidden');document.querySelector('#finalScore').textContent=score;document.querySelector('#result').classList.remove('hidden');return;}
    locked=false;const answer=questions[index];paint(answer);document.querySelector('#progress').textContent=`${index+1} / 10 問`;document.querySelector('#score').textContent=score;document.querySelector('#feedback').textContent='';
    const options=shuffle([answer,...shuffle(countries.filter(c=>c!==answer)).slice(0,3)]),box=document.querySelector('#choices');box.replaceChildren();
    options.forEach(c=>{const b=document.createElement('button');b.className='choice';b.textContent=c.name;b.addEventListener('click',()=>choose(c===answer));box.append(b);});
  }
  function choose(correct){
    if(locked)return;locked=true;const f=document.querySelector('#feedback');
    if(correct){score++;f.textContent='正解！ すばらしい！';f.classList.remove('wrong');}else{f.textContent=`おしい！ 正解は「${questions[index].name}」`;f.classList.add('wrong');}
    document.querySelector('#score').textContent=score;document.querySelectorAll('.choice').forEach(b=>b.disabled=true);setTimeout(()=>{index++;show();},850);
  }
  function start(){questions=shuffle([...countries]).slice(0,10); // Expand to ten by sampling without repeating adjacent rounds.
    while(questions.length<10){const next=shuffle([...countries]).find(c=>c!==questions[questions.length-1]);questions.push(next);}
    index=0;score=0;document.querySelector('.card').classList.remove('hidden');document.querySelector('.scorebar').classList.remove('hidden');document.querySelector('#result').classList.add('hidden');show();}
  document.querySelector('#again').addEventListener('click',start);start();
})();
