const wanted=["🔑","🧸","📕","🍎","🧦"],clutter=["🪴","🧹","🛋️","🪟","🧺","🕰️","🖼️","🪑","🧸","🍎","📕","🧦","🔑","🧩","🧤","🧢","🧴","📦","🪞","🪜","🎈","🧸","🍎","📕","🧦","🔑","🌂","🧸","🔑","📕"];
const $=id=>document.getElementById(id);let remaining=60,found=new Set(),ended=false,timerId;
function finish(success){ended=true;clearInterval(timerId);$("message").textContent=success?"ぜんぶ見つけた！お部屋探しの名人だね！":"時間切れ！見つけた分はそのままだよ。もう一度挑戦しよう。";$("room").querySelectorAll("button").forEach(button=>button.disabled=true);}
function render(){ $("targets").innerHTML=wanted.map((item,i)=>`<span class="target${found.has(item)?" done":""}" aria-label="探すもの ${i+1}">${item}</span>`).join("");$("found").textContent=`みつけた：${found.size} / ${wanted.length}`;$("timer").textContent=remaining;}
function start(){clearInterval(timerId);remaining=60;found=new Set();ended=false;$("message").textContent="部屋の中からアイテムを見つけてタップ！";
 const shuffled=clutter.map((item,index)=>({item,index})).sort((a,b)=>((a.index*17+11)%31)-((b.index*17+11)%31));
 $("room").innerHTML=shuffled.map(({item},i)=>`<button class="item" data-item="${item}" style="grid-area:${Math.floor(i/6)+1}/${i%6+1}" aria-label="部屋の中のもの">${item}</button>`).join("");
 $("room").querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>{if(ended||button.classList.contains("found"))return;const item=button.dataset.item;if(wanted.includes(item)&&!found.has(item)){found.add(item);button.classList.add("found");$("message").textContent=`${item}を発見！あと${wanted.length-found.size}個。`;render();if(found.size===wanted.length)finish(true);}else{remaining=Math.max(0,remaining-4);$("message").textContent="これは探しものじゃないみたい。4秒減っちゃった！";render();if(remaining===0)finish(false);}}));
 render();timerId=setInterval(()=>{if(ended)return;remaining--;render();if(remaining<=0)finish(false);},1000);}
$("restart").addEventListener("click",start);start();
