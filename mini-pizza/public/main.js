const orders=[
 {name:"マルゲリータ",items:["🍅","🧀","🌿","🍅"]},
 {name:"にぎやかミックス",items:["🫑","🍄","🧀","🫒","🌽"]},
 {name:"お肉たっぷり",items:["🥓","🧀","🍄","🌶️","🥓","🌿"]}
];
const $=id=>document.getElementById(id);let order=0,placed=[];
function render(){
 const data=orders[order],next=data.items[placed.length];$("order-name").textContent=data.name;$("round").textContent=`注文 ${order+1} / ${orders.length}`;$("placed").textContent=`${placed.length} / ${data.items.length}`;
 $("recipe").innerHTML=data.items.map((item,i)=>`<li class="${i<placed.length?"done":i===placed.length?"current":""}">${item} ${["トマト","チーズ","バジル","オリーブ","コーン","ベーコン","ピーマン","きのこ","唐辛子"][["🍅","🧀","🌿","🫒","🌽","🥓","🫑","🍄","🌶️"].indexOf(item)]||"具材"}</li>`).join("");
 $("next-topping").textContent=next?`次に置く具材：${next}`:"具材は全部そろった！";
 $("pizza").innerHTML=placed.map(({item,x,y})=>`<span class="topping" style="left:${x}%;top:${y}%" aria-label="${item}">${item}</span>`).join("");
 $("undo").disabled=!placed.length;$("bake").disabled=placed.length!==data.items.length;
}
$("pizza").addEventListener("click",event=>{if(placed.length>=orders[order].items.length)return;const rect=$("pizza").getBoundingClientRect(),item=orders[order].items[placed.length];placed.push({item,x:(event.clientX-rect.left)/rect.width*100,y:(event.clientY-rect.top)/rect.height*100});$("message").textContent=`${item}を置いたよ！次の具材をどうぞ。`;render();});
$("undo").addEventListener("click",()=>{placed.pop();$("message").textContent="最後の具材を戻したよ。";render();});
$("bake").addEventListener("click",()=>{if(placed.length!==orders[order].items.length)return;if(order===orders.length-1){$("message").textContent="焼き上がり！3枚のピザをすべて完成させたよ。";$("bake").textContent="完成！";$("bake").disabled=true;return;}order++;placed=[];$("message").textContent="次のご注文です。順番にトッピングしよう！";$("bake").textContent="🔥 焼き上げる";render();});
render();
