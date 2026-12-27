const puzzles=[
  {name:"こぐま座",points:[[18,31],[34,19],[51,24],[62,42],[77,49],[67,69]]},
  {name:"はくちょう座",points:[[14,50],[31,43],[48,34],[66,24],[84,14],[50,57],[50,78]]},
  {name:"いるか座",points:[[19,61],[34,46],[51,38],[68,45],[82,35],[60,62],[43,73]]}
];
const $=id=>document.getElementById(id);let stage=0,route=[],cleared=false;
function draw(){
 const puzzle=puzzles[stage];$("name").textContent=puzzle.name;$("stage").textContent=`${stage+1} / ${puzzles.length}`;$("count").textContent=`${route.length} / ${puzzle.points.length} 星`;
 $("lines").innerHTML=route.slice(1).map((point,i)=>{const a=puzzle.points[route[i]],b=puzzle.points[point];return `<line class="star-line" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`}).join("");
 $("stars").innerHTML=puzzle.points.map(([x,y],i)=>`<button class="star${route.includes(i)?" done":""}${!cleared&&i===route.length?" next":""}" style="left:${x}%;top:${y}%" data-star="${i}" aria-label="星 ${i+1}">${i+1}</button>`).join("");
 $("stars").querySelectorAll("button").forEach(button=>button.addEventListener("click",()=>choose(Number(button.dataset.star))));
 $("guide").innerHTML=`<svg class="guide-svg" viewBox="0 0 100 38" aria-hidden="true">${puzzle.points.map(([x,y],i)=>i?`<line x1="${puzzle.points[i-1][0]}" y1="${puzzle.points[i-1][1]*.38}" x2="${x}" y2="${y*.38}" stroke="#a7b8ff" stroke-width="1.5"/>`:"").join("")}${puzzle.points.map(([x,y])=>`<circle cx="${x}" cy="${y*.38}" r="2.2" fill="#ffda7b"/>`).join("")}</svg>`;
 $("reset").disabled=cleared;$("next").hidden=!cleared||stage===puzzles.length-1;
}
function choose(i){if(cleared)return;if(i===route.length){route.push(i);if(route.length===puzzles[stage].points.length){cleared=true;$("message").textContent=stage===puzzles.length-1?"全ての星座が完成！夜空のマスターです。":"星座が完成！見事な星のつなぎ方です。"}else $("message").textContent="いい調子！光る星を次につないでね。";}else $("message").textContent=`次は ${route.length+1} 番の星だよ。順番を確かめよう。`;draw();}
function reset(){route=[];cleared=false;$("message").textContent="番号の順に星をつないでね。";draw();}
$("reset").addEventListener("click",reset);$("next").addEventListener("click",()=>{if(stage<puzzles.length-1){stage++;reset();}});reset();
