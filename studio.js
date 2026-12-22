"use strict";
const guests=$("#guests"),drop=$("#drop");
function compare(){
  guests.value=f.convidados.value;
  document.querySelectorAll(".cards a").forEach(card=>{
    card.querySelector("p").innerHTML=!guests.validity.valid?"Informe de 1 a 10.000 convidados":kits[card.dataset.kit].map(i=>{
      const n=Math.ceil(Number((guests.value*porPessoa[i]*(i?1:10)).toFixed(5)))/(i?1:10);
      return br(n)+[" kg de bolo"," docinhos"," coxinhas"][i];
    }).map(item=>"<span>"+item+"</span>").join("");
  });
}
guests.oninput=()=>{
  f.convidados.value=guests.value;
  f.convidados.dispatchEvent(new Event("input",{bubbles:true}));
};
document.querySelectorAll(".party button").forEach((b,i)=>b.onclick=()=>{
  guests.stepUp(i?1:-1);guests.oninput();
});
f.convidados.addEventListener("input",compare);
$("#history").addEventListener("click",compare);
compare();
document.querySelectorAll(".cards a").forEach(a=>a.addEventListener("click",e=>{
  if(!guests.reportValidity()){e.preventDefault();e.stopImmediatePropagation()}
},true));
document.querySelectorAll("[data-item]").forEach(a=>a.onclick=()=>{
  start();f.kit.value="Livre";recalc();const i=Number(a.dataset.item);
  qty[i].value=i===3?1:100;edited.add(qty[i]);track("categoria",produtos[i]);update();
});
document.addEventListener("click",e=>{if(!e.target.closest("#drop summary"))drop.open=false});
document.addEventListener("keydown",e=>{if(e.key==="Escape")drop.open=false});
form.addEventListener("invalid",e=>{const details=e.target.closest("details");if(details)details.open=true},true);
function scrollState(){$("#back").hidden=scrollY<600 || (innerWidth<930 && $('#orcamento').getBoundingClientRect().top<innerHeight && $('#orcamento').getBoundingClientRect().bottom>0)}
addEventListener("scroll",scrollState,{passive:true});scrollState();
const motion=matchMedia("(prefers-reduced-motion:no-preference) and (hover:hover) and (pointer:fine)");
for(const el of document.querySelectorAll(".stage,.cards a,.actions .cta,.top .cta")){
  el.addEventListener("pointermove",e=>{
    if(!motion.matches||e.pointerType!=="mouse")return;
    const r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const dx=x/r.width-.5,dy=y/r.height-.5;
    if(el.matches(".stage")){
      el.style.setProperty("--x",x+"px");el.style.setProperty("--y",y+"px");
    }else if(el.matches(".cta"))el.style.translate=dx*10+"px "+dy*7+"px";
    else{el.style.setProperty("--rx",-dy*6+"deg");el.style.setProperty("--ry",dx*6+"deg")}
  });
  el.onpointerleave=()=>{for(const k of ["--x","--y","--rx","--ry","translate"])el.style.removeProperty(k)};
}
if("IntersectionObserver" in window){
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add("appear");reveal.unobserve(e.target)}
  }));
  document.querySelectorAll(".block h2,.gallery,#empresas>div,.cards,#orcamento h2").forEach(el=>reveal.observe(el));
}
