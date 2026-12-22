"use strict";
const $ = selector => document.querySelector(selector);
const {produtos,unidades,kits,porPessoa} = CONFIG;
const events = ["Aniversário","Casamento","Chá de bebê","Chá revelação","Noivado","Confraternização","Empresa","Outra celebração"];
const options = values => values.map(v=>`<option>${v}</option>`).join("");
const today = () => new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Sao_Paulo"}).format(new Date());
const rows = produtos.map((p,i)=>`<div class="product">
  <label id="label${i}" for="qtd${i}">${["Bolo","Docinhos","Coxinhas","Doces no pote"][i]}<small id="unit${i}"></small></label>
  <button type="button" data-step="-1" aria-label="Diminuir ${p}">−</button>
  <input id="qtd${i}" name="qtd${i}" type="number" inputmode="${i?'numeric':'decimal'}" min="0" max="100000" step="${i?1:0.1}" value="0" required aria-describedby="unit${i}">
  <button type="button" data-step="1" aria-label="Adicionar ${p}">+</button>
  ${i===1||i===2?'<button type="button" class="cento" aria-labelledby="label'+i+' unit'+i+' plus'+i+'" id="plus'+i+'" data-step="10">+ 1 cento</button>':""}</div>`).join("");
$("#orcamento").innerHTML = `<div class="wrap">
<p class="kicker">Monte sua festa</p>
<h2>Personalize seu pedido</h2>
<form id="quote-form">
<div class="fields">
<label>Ocasião<select name="evento">${options(events)}</select></label>
<label>Convidados<input name="convidados" type="number" inputmode="numeric" required value="20" min="1" max="10000"></label>
<div class="wide" id="business" hidden>
<label>Encontro<input name="encontro" maxlength="70" placeholder="Aniversariantes do mês"></label>
<label>Frequência<select name="frequencia">${options(["Pontual","Mensal","Quinzenal","Semanal","A combinar"])}</select></label></div>
<label class="wide">Combinação<select name="kit">${options(["Premium","Completo","Essencial","Livre"])}</select></label>
<div class="wide products">
${rows}
<button type="button" class="minor" id="resetQty">Recalcular</button>
<details class="rule"><summary>Como calculamos?</summary><p id="hint"></p></details></div><details class="wide preferences"><summary>Data, entrega e personalização</summary><div class="fields"><label>Data (opcional)<input type="date" min="${today()}" name="data"></label>
<label>Bairro ou cidade<input name="regiao" placeholder="A definir" maxlength="70"></label>

<label class="wide">Sabores, tema ou outros itens
<textarea name="detalhes" maxlength="400" placeholder="Ex. bolo de chocolate, tema jardim, docinhos em caixas individuais"></textarea></label>
<label class="wide check"><input type="checkbox" name="lembrete">Quero pedir à equipe um lembrete anual pelo WhatsApp. Posso cancelar pelo mesmo canal.</label></div></details></div><div class="order"><h3>Seu pedido</h3><p id="occasion"></p><div id="summary" role="status"></div>
<p>A equipe confirma valores e disponibilidade antes da reserva.</p>
<label class="customer">Seu nome<input name="nome" autocomplete="name" required pattern=".*\\S.*" maxlength="80" placeholder="Como podemos chamar você?"></label>
<button class="cta" type="submit">Revisar orçamento →</button>
<div id="preview" hidden>
<label>Mensagem para a Sugar Rush<textarea readonly rows="9" id="message"></textarea></label>
<button type="button" id="copy" class="minor">Copiar mensagem</button>
<p id="destination"></p><a class="minor" id="alternate" href="https://www.instagram.com/sugar.rushdoces/" target="_blank" rel="noopener noreferrer">Abrir Instagram da loja</a>
<a id="wa" target="_blank" rel="noopener noreferrer" class="cta">Abrir WhatsApp</a>
</div></div>
</form>
<div class="extras"><button id="save">Salvar neste aparelho</button><button id="share">Indicar a Sugar Rush</button></div>
<div id="history"></div><p id="feedback" role="status"></p></div>`;
const form=$("#quote-form"), f=form.elements;
const qty=produtos.map((_,i)=>f["qtd"+i]);
const edited=new Set();
let started=false,finished=false;
function track(event,item=""){
  if(typeof CONFIG.medir!=="function") return;
  try { CONFIG.medir({event,item}); } catch {}
}
function start(){
  if(!started || finished) track("orcamento_iniciado");
  started=true; finished=false;
}
window.addEventListener("pagehide",()=>{if(started&&!finished) track("simulador_abandonado")});
track("origem", !document.referrer?"direta":/instagram|facebook|google|bing/.exec(new URL(document.referrer).hostname)?.[0]||"outra");
const br=n=>n.toLocaleString("pt-BR",{maximumFractionDigits:2});
const money=n=>n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
function chosen(){return qty.map(q=>Number(q.value)||0)}
function summary(){
  const amounts=chosen();
  const selected=amounts.flatMap((n,i)=>n>0?[i]:[]);
  const kit=Object.keys(kits).find(k=>kits[k].join()===selected.join())||"Livre";
  const lines=selected.map(i=>produtos[i]+" — "+br(amounts[i])+" "+unidades[i]);
  if(selected.length && selected.every(i=>CONFIG.precos[i]>0)){
    const base=selected.reduce((sum,i)=>sum+amounts[i]*CONFIG.precos[i],0);
    const off=CONFIG.desconto[kit];
    lines.push(off>0&&off<100 ? "Avulsos "+money(base)+" · Kit "+money(base*(1-off/100)) : "Estimativa "+money(base));
  }
  return lines;
}
function update(){
  $("#copy").textContent="Copiar mensagem";
  $("#preview").hidden=true;form.querySelector("[type=submit]").hidden=false;
  $("#wa").removeAttribute("href");
  $("#business").hidden=f.evento.value!=="Empresa";
  chosen().forEach((n,i)=>$("#unit"+i).textContent=i===1||i===2 ? (n>0&&n%100===0?br(n/100)+(n===100?" cento":" centos"):"unidades") : unidades[i]);
  $("#occasion").textContent=[f.evento.value, f.convidados.value+" convidados", f.data.value.split("-").reverse().join("/")].filter(Boolean).join(" · ");
  $("#summary").replaceChildren(...summary().map(line=>{const row=document.createElement("div");const [name,value]=line.split(" — ");row.textContent=name; if(value){const b=document.createElement("b");b.textContent=value;row.append(b)}return row}));
  if(!summary().length)$("#summary").textContent="Adicione um produto para começar.";
  $("#resetQty").textContent=f.kit.value==="Livre"?"Limpar itens":"Recalcular";
  $("#hint").textContent="Estimativa por pessoa: "+br(porPessoa[0]*1000)+" g de bolo, "+porPessoa[1]+" doces e "+porPessoa[2]+" coxinhas. Quantidades editadas ficam fixas ao mudar o público.";
}
function recalc(keep=false){ if(!keep)edited.clear();
  if(f.convidados.validity.valid){
    qty.forEach((q,i)=>{if(edited.has(q))return; q.value=kits[f.kit.value].includes(i)?Math.ceil(Number((porPessoa[i]*f.convidados.value*(i?1:10)).toFixed(5)))/(i?1:10):0});
  }
  update();
}
form.oninput=e=>{
  start();
  if(qty.includes(e.target))edited.add(e.target);
  if(e.target===f.kit||e.target===f.convidados) recalc(e.target===f.convidados);
  else update();
};
$("#resetQty").onclick=()=>{start();recalc()};
form.querySelectorAll("[data-step]").forEach(b=>b.onclick=()=>{
  const q=b.parentElement.querySelector("input");
  
  const n=qty.indexOf(q);
  edited.add(q);q.stepUp(Number(b.dataset.step)*[5,10,10,1][n]);
  start();track("categoria",produtos[n]);update();
});
document.querySelectorAll("[data-kit],[data-evento],[data-empresa]").forEach(a=>{
  const {kit,evento,empresa}=a.dataset;
  a.addEventListener("click",()=>{
    start();track("categoria",kit||empresa||evento);
    if(kit){f.kit.value=kit;recalc()}
    if(evento||empresa) f.evento.value=empresa?"Empresa":evento;
    if(empresa){
      f.encontro.value=empresa;
      f.frequencia.value=/mensal|aniversari|mês|periódic/i.test(empresa)?"Mensal":"Pontual";
    }
    update();
  });
});
form.onsubmit=e=>{
  e.preventDefault();
  f.data.min=today();
  if(!form.reportValidity())return;
  if(!summary().length){$("#summary").textContent="Escolha pelo menos um produto com o botão +.";qty[0].focus();return}
  const kit = f.kit.value === "Livre" ? "Montagem personalizada" : "Kit " + f.kit.value;
  const evento = [
    "*Dados do evento*",
    "Ocasião: " + f.evento.value,
    !$("#business").hidden && f.encontro.value.trim() && "Encontro: " + f.encontro.value.trim(),
    !$("#business").hidden && "Frequência: " + f.frequencia.value,
    "Data: " + (f.data.value.split("-").reverse().join("/") || "A definir"),
    "Convidados: " + f.convidados.value,
    "Bairro ou cidade: " + (f.regiao.value.trim() || "A definir")
  ].filter(Boolean).join("\n");
  const msg = [
    "Olá, Sugar Rush! Gostaria de solicitar um orçamento.",
    "*Cliente:* " + f.nome.value.trim(),
    evento,
    "*Encomenda: " + kit + "*\n" + summary().map(item=>"• " + item).join("\n"),
    f.detalhes.value.trim() && "*Sabores e personalização*\n" + f.detalhes.value.trim(),
    "Podem confirmar a disponibilidade e o valor total da encomenda?",
    f.lembrete.checked && "Autorizo um lembrete anual pelo WhatsApp. Posso cancelar por aqui."
  ].filter(Boolean).join("\n\n");
  $("#message").value=msg;
  const number=/^55\d{10,11}$/.test(CONFIG.whatsapp)?CONFIG.whatsapp:"";
  $("#destination").textContent=number?"Ao abrir o WhatsApp, a mensagem será compartilhada com o aplicativo. Confirme o envio por lá.":"Selecione a Sugar Rush no WhatsApp ou copie o texto para o Instagram.";
  $("#alternate").hidden=Boolean(number);
  $("#wa").href="https://wa.me/"+number+"?text="+encodeURIComponent(msg);
  $("#preview").hidden=false;form.querySelector("[type=submit]").hidden=true;
  $("#message").focus({preventScroll:true});
  $("#preview").scrollIntoView({block:"start"});
  finished=true;track("orcamento_preparado");
};
$("#wa").onclick=()=>track("whatsapp_clique");
$("#copy").onclick=async()=>{
  try{await navigator.clipboard.writeText($("#message").value);$("#copy").textContent="Mensagem copiada"}
  catch{$("#message").select();$("#copy").textContent="Texto selecionado para copiar"}
};
const key="sugar.combinacoes.v1";
function historyList(){
  try{return JSON.parse(localStorage.getItem(key)||"[]").filter(r=>Array.isArray(r.q)&&r.q.length===4&&kits[r.k])}catch{return []}
}
function showHistory(){
  const box=$("#history");box.replaceChildren();
  historyList().forEach((r,i)=>{
    const button=document.createElement("button");
    button.textContent="Repetir "+(i+1)+" · "+r.n+" pessoas · "+r.q.map((n,j)=>n?produtos[j]:null).filter(Boolean).join(", ");
    button.onclick=()=>{start();f.convidados.value=r.n;f.kit.value=r.k;qty.forEach((q,j)=>{edited.add(q);q.value=r.q[j]});update();form.scrollIntoView();track("combinacao_reutilizada")};
    box.append(button);
  });
  if(box.children.length){
    const clear=document.createElement("button");clear.textContent="Apagar histórico";
    clear.onclick=()=>{localStorage.removeItem(key);showHistory();$("#feedback").textContent="Histórico apagado."};
    box.append(clear);
  }
}
$("#save").onclick=()=>{
  if(![f.convidados,...qty].every(input=>input.reportValidity()))return;
  if(!summary().length){$("#feedback").textContent="Adicione produtos antes de salvar.";return}
  try{
    localStorage.setItem(key,JSON.stringify([{n:f.convidados.value,k:f.kit.value,q:chosen()},...historyList()].slice(0,3)));
    showHistory();$("#feedback").textContent="Salvamos apenas a combinação e as quantidades. As três últimas ficam aqui até você apagar.";
  }catch{$("#feedback").textContent="O navegador não permitiu salvar."}
};
$("#share").onclick=async()=>{
  const url="https://sugarrushdoces.com.br/";
  try{if(navigator.share) await navigator.share({title:"Sugar Rush",url});
  else{await navigator.clipboard.writeText(url);$("#feedback").textContent="Link copiado para compartilhar."}}
  catch(e){if(e.name!=="AbortError")$("#feedback").textContent=url}
};
showHistory();recalc();
const menu=$("#menu"), toggle=$("#toggle");
function setOpen(open){
  menu.classList.toggle("open",open);
  toggle.setAttribute("aria-expanded",String(open));
}
toggle.onclick=()=>setOpen(!menu.classList.contains("open"));
document.addEventListener("click",e=>{if(!toggle.contains(e.target)&&!e.target.closest("#drop summary"))setOpen(false)});
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&menu.classList.contains("open")){setOpen(false);toggle.focus()}
});
if(CONFIG.rotas.length){
  const select=document.createElement("select"), result=document.createElement("p");
  select.setAttribute("aria-label","Dia de entrega");
  CONFIG.rotas.forEach((r,i)=>select.add(new Option(r.nome,i)));
  select.onchange=()=>result.textContent=CONFIG.rotas[select.value].bairros.join(", ")+" • "+CONFIG.horario;
  select.onchange();$("#rotas").append(select,result);
}
CONFIG.depoimentos.forEach(d=>{
  if(!d.verificada||!d.autorizada||!/^https:\/\//.test(d.fonte))return;
  const quote=document.createElement("blockquote"), link=document.createElement("a");
  quote.textContent=d.texto+" — ";link.textContent=d.nome;link.href=d.fonte;
  quote.append(link);$("#provas").append(quote);
});
if("IntersectionObserver" in window){
  const watcher=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){track("produto_visto",e.target.dataset.kit||e.target.alt);watcher.unobserve(e.target)}
  }),{threshold:.5});
  document.querySelectorAll(".cards [data-kit],.gallery img").forEach(el=>watcher.observe(el));
}




