const plan = [
 {day:"TER",name:"Terça-feira",title:"Superior A",focus:"Peito, costas e braços",items:[["Supino máquina",2,"10–12"],["Puxada frontal",2,"10–12"],["Supino inclinado",2,"10–12"],["Remada baixa",2,"10–12"],["Rosca direta",2,"10–12"],["Tríceps na polia",2,"10–12"]]},
 {day:"QUA",name:"Quarta-feira",title:"Inferior A",focus:"Quadríceps e panturrilhas",items:[["Leg press",2,"10–12"],["Cadeira extensora",2,"10–12"],["Mesa flexora",2,"10–12"],["Agachamento guiado",2,"8–10"],["Panturrilha",2,"12–15"]]},
 {day:"QUI",name:"Quinta-feira",title:"Condicionamento",focus:"Cardio, abdômen e mobilidade",items:[["Esteira ou bicicleta leve/moderada",1,"15–20 min"],["Abdominal máquina",2,"12–15"],["Prancha",2,"15–25 s"],["Mobilidade confortável",1,"5–10 min"]]},
 {day:"SEX",name:"Sexta-feira",title:"Superior B",focus:"Ombros, peito e costas",items:[["Supino inclinado máquina",2,"10–12"],["Remada articulada",2,"10–12"],["Desenvolvimento máquina",2,"10–12"],["Elevação lateral",2,"12–15"],["Rosca alternada",2,"10–12"],["Tríceps corda",2,"10–12"]]},
 {day:"SÁB",name:"Sábado",title:"Inferior B",focus:"Posteriores, glúteos e pernas",items:[["Mesa flexora",2,"10–12"],["Leg press",2,"10–12"],["Cadeira extensora",2,"10–12"],["Elevação pélvica",2,"10–12"],["Panturrilha",2,"12–15"]]}
];
const meals=[
 ["Pós-treino / café da manhã","2 ovos, cuscuz ou pão, uma banana e café sem açúcar, se desejar."],
 ["Almoço","Arroz, feijão, frango ou sardinha, salada e legumes."],
 ["Lanche da tarde","Fruta com aveia e ovos cozidos; ajuste conforme sua fome."],
 ["Jantar","Peixe, frango ou ovos, macaxeira/batata e legumes."]
];
const $=s=>document.querySelector(s);
const storageKey="treinoFacilDataV1";
let data=JSON.parse(localStorage.getItem(storageKey)||'{"weights":[{"date":"'+new Date().toISOString().slice(0,10)+'","value":90}],"measures":[]}');
function save(){localStorage.setItem(storageKey,JSON.stringify(data));renderHistory()}
function renderPlan(){
 $("#weekOverview").innerHTML=plan.map(p=>`<div class="week-item"><div class="day-badge">${p.day}</div><div><strong>${p.title}</strong><small>${p.focus}</small></div></div>`).join("");
 $("#workoutDays").innerHTML=plan.map((p,i)=>`<details class="workout-day" ${i===0?"open":""}><summary>${p.name} · ${p.title}<span>${p.items.length} exercícios⌄</span></summary><table class="exercise-table"><thead><tr><th>Exercício</th><th>Séries</th><th>Repetições</th><th>Feito</th></tr></thead><tbody>${p.items.map((it,j)=>`<tr><td>${it[0]}</td><td>${it[1]}</td><td>${it[2]}</td><td><input type="checkbox" aria-label="Concluir ${it[0]}"></td></tr>`).join("")}</tbody></table></details>`).join("");
 $("#mealList").innerHTML=meals.map(m=>`<article class="meal-card"><h3>${m[0]}</h3><p>${m[1]}</p></article>`).join("");
}
function renderHistory(){
 const sorted=[...data.weights].sort((a,b)=>b.date.localeCompare(a.date));
 $("#weightHistory").innerHTML=sorted.length?sorted.map(w=>`<div class="history-row"><span>${new Date(w.date+"T12:00:00").toLocaleDateString("pt-BR")}</span><strong>${Number(w.value).toFixed(1).replace(".",",")} kg</strong></div>`).join(""):'<p class="muted small">Nenhum registro ainda.</p>';
 const latest=sorted[0]?.value??90;$("#currentWeight").innerHTML=`${Number(latest).toFixed(1).replace(".",",")} <small>kg</small>`;
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.go)));
function showTab(id){document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===id));document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id===id));window.scrollTo({top:0,behavior:"smooth"})}
$("#weightForm").addEventListener("submit",e=>{e.preventDefault();const v=Number($("#weightInput").value);if(v<30||v>300)return alert("Informe um peso válido.");data.weights.push({date:new Date().toISOString().slice(0,10),value:v});save();$("#weightInput").value="";alert("Peso registrado!")});
$("#measureForm").addEventListener("submit",e=>{e.preventDefault();const m={date:new Date().toISOString().slice(0,10),waist:$("#waistInput").value,chest:$("#chestInput").value,hip:$("#hipInput").value};if(!m.waist&&!m.chest&&!m.hip)return alert("Preencha ao menos uma medida.");data.measures.push(m);save();e.target.reset();alert("Medidas salvas!")});
$("#exportBtn").addEventListener("click",()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="treino-facil-backup.json";a.click();URL.revokeObjectURL(a.href)});
$("#importInput").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d.weights)||!Array.isArray(d.measures))throw Error();data=d;save();alert("Backup importado com sucesso.")}catch{alert("Não foi possível importar esse arquivo de backup.")}e.target.value=""});
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false});$("#installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("#installBtn").hidden=true});
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
renderPlan();renderHistory();
