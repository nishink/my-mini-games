const width=9,height=6,kitchen={x:1,y:4},tables=[{x:7,y:1,order:"🍛 カレーライス"},{x:7,y:3,order:"🍰 いちごケーキ"},{x:1,y:1,order:"🍜 きつねうどん"}],walls=new Set(["3,0","3,1","3,2","5,1","5,2","5,4","2,3","6,5"]);
const $=id=>document.getElementById(id);let player={x:1,y:5},delivered=0,carrying=false;
function cell(x,y){if(x===player.x&&y===player.y)return"🧑‍🍽️";if(x===kitchen.x&&y===kitchen.y)return"🍳";const table=tables.find((t,i)=>t.x===x&&t.y===y&&i>=delivered);if(table)return"🪑";return walls.has(`${x},${y}`)?"🧱":"";}
function render(){const map=$("map");map.innerHTML="";for(let y=0;y<height;y++)for(let x=0;x<width;x++){const item=document.createElement("div");item.className=`cell${walls.has(`${x},${y}`)?" wall":""}${x===kitchen.x&&y===kitchen.y?" kitchen":""}${tables.some((t,i)=>t.x===x&&t.y===y&&i>=delivered)?" seat":""}${x===player.x&&y===player.y?" player":""}`;item.setAttribute("role","gridcell");item.textContent=cell(x,y);map.appendChild(item);}
 if(delivered===tables.length){$("order").textContent="ご注文をすべてお届け！";$("score").textContent="3 / 3";$("message").textContent="お見事！今日の配達は完了です。";$("interact").textContent="配達完了";$("interact").disabled=true;return;}
 $("order").textContent=tables[delivered].order;$("score").textContent=`${delivered} / ${tables.length}`;const atKitchen=player.x===kitchen.x&&player.y===kitchen.y,atSeat=player.x===tables[delivered].x&&player.y===tables[delivered].y;
 $("interact").textContent=carrying?"🪑 注文を届ける":atKitchen?"🍳 料理を受け取る":"🍽️ 注文を確認";$("interact").disabled=!carrying&&!atKitchen;
 if(carrying&&atSeat)$("message").textContent=`${tables[delivered].order}をお待ちです！配膳しよう。`;else if(carrying)$("message").textContent=`${tables[delivered].order}を運んでいます。席まで届けよう。`;else if(atKitchen)$("message").textContent="厨房に着いたよ。ボタンで料理を受け取ろう。";else $("message").textContent="厨房へ移動して料理を受け取ろう。";
}
function move(dx,dy){if(delivered>=tables.length)return;const x=player.x+dx,y=player.y+dy;if(x<0||x>=width||y<0||y>=height||walls.has(`${x},${y}`))return;player={x,y};render();}
document.addEventListener("keydown",event=>{const moves={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(moves[event.key]){event.preventDefault();move(...moves[event.key]);}});
document.querySelectorAll("[data-move]").forEach(button=>button.addEventListener("click",()=>{const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};move(...directions[button.dataset.move]);}));
$("interact").addEventListener("click",()=>{if(carrying){if(player.x===tables[delivered].x&&player.y===tables[delivered].y){carrying=false;delivered++;}}else if(player.x===kitchen.x&&player.y===kitchen.y)carrying=true;render();});
$("restart").addEventListener("click",()=>{player={x:1,y:5};delivered=0;carrying=false;$("interact").disabled=false;render();});render();
