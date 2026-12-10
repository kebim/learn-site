(()=>{
const $=s=>document.querySelector(s),root=document.documentElement,body=document.body;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
if(LS.get("theme",""))root.dataset.theme=LS.get("theme","");
$("#theme").onclick=()=>{const dk=root.dataset.theme?root.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;root.dataset.theme=dk?"light":"dark";LS.set("theme",root.dataset.theme)};
$(".burger").onclick=e=>{const o=$("#menu").classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",o)};
document.querySelectorAll(".has-sub>button").forEach(b=>b.onclick=()=>{const o=b.parentNode.classList.toggle("open");b.setAttribute("aria-expanded",o)});
document.addEventListener("click",e=>{if(!e.target.closest(".has-sub"))document.querySelectorAll(".has-sub.open").forEach(x=>{x.classList.remove("open");x.firstChild.setAttribute("aria-expanded","false")});if(e.target.closest(".menu a")){document.querySelectorAll(".has-sub.open").forEach(x=>x.classList.remove("open"));const m=document.getElementById("menu");if(m)m.classList.remove("open")}});
const bar=document.createElement("div");bar.className="progress";body.prepend(bar);
addEventListener("scroll",()=>{const h=root;bar.style.width=(h.scrollTop/((h.scrollHeight-h.clientHeight)||1)*100)+"%"});
// completion
const DONE=LS.get("done",[]),id=body.dataset.id,dn=$("#dn");
const paint=()=>{dn.innerHTML=DONE.includes(id)?"Completed &#10003; (click to undo)":"Mark as complete";document.querySelectorAll("aside a[data-id]").forEach(a=>{const t=a.textContent.replace(/^\u2713 /,"");a.textContent=(DONE.includes(a.dataset.id)?"\u2713 ":"")+t})};
LS.set("last",id);dn.onclick=()=>{const k=DONE.indexOf(id);k<0?DONE.push(id):DONE.splice(k,1);LS.set("done",DONE);paint()};paint();
// language
const ne=$("#b-ne"),T=$("#t");
function lang(l){const useNe=l==="ne"&&ne;$("#b-en").hidden=!!useNe;if(ne)ne.hidden=!useNe;T.textContent=useNe?T.dataset.ne:T.dataset.en;$("#nn").hidden=!(l==="ne"&&!ne);document.querySelectorAll(".lang button").forEach(b=>b.classList.toggle("on",b.dataset.l===l));LS.set("lang",l);toc();copy()}
document.querySelectorAll(".lang button").forEach(b=>b.onclick=()=>{if(!b.disabled||b.dataset.l==="en")lang(b.dataset.l)});
$(".lang button[data-l=ne]").addEventListener("click",()=>{if(!ne)lang("ne")});
function toc(){const vis=ne&&!ne.hidden?ne:$("#b-en"),hs=[...vis.querySelectorAll("h3")];hs.forEach((h,k)=>h.id="s"+k);$("#toc").innerHTML=hs.length>1?"<b>On this page</b>"+hs.map((h,k)=>`<a href="#s${k}" data-s="s${k}">${h.textContent}</a>`).join(""):""}
$("#toc").onclick=e=>{const s=e.target.dataset.s;if(s){e.preventDefault();document.getElementById(s).scrollIntoView({behavior:"smooth"})}};
function copy(){document.querySelectorAll("article pre:not([data-c])").forEach(p=>{p.dataset.c=1;const t=p.textContent,b=document.createElement("button");b.className="cp";b.textContent="Copy";b.onclick=()=>{if(navigator.clipboard)navigator.clipboard.writeText(t);b.textContent="Copied";setTimeout(()=>b.textContent="Copy",1200)};p.append(b)})}
lang(LS.get("lang","en"));
// interactive widgets used inside lessons: <div data-widget="convert"></div> and <div data-widget="practice"></div>
const DG="0123456789ABCDEF";
function wConvert(el){el.classList.add("wg");el.innerHTML=`<div class="g"><div><label>Number</label><input class="wi" value="45" autocomplete="off" spellcheck="false"></div><div><label>It is written in</label><select class="wb"><option value="10">Decimal</option><option value="2">Binary</option><option value="8">Octal</option><option value="16">Hexadecimal</option></select></div><div><label>Show division steps to</label><select class="wt"><option value="2">Binary</option><option value="8">Octal</option><option value="16">Hexadecimal</option></select></div></div><p class="err"></p><div class="wo"></div>`;
const re={2:/^[01]+$/,8:/^[0-7]+$/,10:/^\d+$/,16:/^[0-9A-F]+$/},$$=s=>el.querySelector(s);
const run=()=>{const v=$$(".wi").value.trim().toUpperCase().replace(/^0[XBO]/,""),b=+$$(".wb").value,t=+$$(".wt").value,e=$$(".err"),o=$$(".wo");e.textContent="";o.innerHTML="";if(!v)return;
if(!re[b].test(v)||v.length>40){e.textContent="That is not a valid base-"+b+" number.";return}
const n=BigInt((b===10?"":b===16?"0x":b===8?"0o":"0b")+v),T=BigInt(t);
let h=`<table><tr><th>Binary</th><th>Octal</th><th>Decimal</th><th>Hex</th></tr><tr><td>${n.toString(2)}</td><td>${n.toString(8)}</td><td>${n}</td><td>${n.toString(16).toUpperCase()}</td></tr></table>`;
if(b!==10){const d=[...v];h+=`<p class="result">${v}<sub>${b}</sub> = ${d.map((c,i)=>`${DG.indexOf(c)}\u00d7${b}<sup>${d.length-1-i}</sup>`).join(" + ")} = ${n}<sub>10</sub></p>`}
let q=n;const st=[];if(!n)st.push("0 / "+t+" = 0 remainder 0");while(q>0n){st.push(`${q} / ${t} = ${q/T} remainder ${DG[Number(q%T)]}`);q/=T}
h+=`<p><b>Decimal to base ${t}:</b> divide repeatedly and read the remainders from the bottom up.</p><pre>${st.join("\n")}</pre><p class="result">${n}<sub>10</sub> = ${n.toString(t).toUpperCase()}<sub>${t}</sub></p>`;o.innerHTML=h};
el.addEventListener("input",run);run()}
function wPractice(el){el.classList.add("wg");const P=[[2,10],[10,2],[2,16],[16,2],[2,8],[8,2],[16,10],[10,16],[8,10],[10,8]],nm={2:"binary",8:"octal",10:"decimal",16:"hexadecimal"},r=n=>Math.floor(Math.random()*n);let cur,ok=0,tot=0,done=0;
el.innerHTML=`<p class="wq"><b></b></p><input class="wa" placeholder="Type your answer" autocomplete="off" spellcheck="false"><p><button class="go wc">Check</button> <button class="go alt wh">Show answer</button> <button class="go alt wn">New problem</button></p><p class="wf" role="status"></p><p class="d wsc"></p>`;
const $$=s=>el.querySelector(s),norm=s=>s.trim().toUpperCase().replace(/^0+(?=.)/,"");
const mk=()=>{const[f,t]=P[r(P.length)],n=2+r(254);cur={ans:n.toString(t).toUpperCase()};done=0;$$(".wq b").textContent="Convert "+n.toString(f).toUpperCase()+" ("+nm[f]+") to "+nm[t]+".";$$(".wa").value="";$$(".wf").textContent="";$$(".wa").focus()};
const sc=()=>$$(".wsc").textContent=tot?"Score: "+ok+" / "+tot:"";
const chk=()=>{const a=norm($$(".wa").value);if(!a)return;if(done)return mk();tot++;if(a===cur.ans){ok++;done=1;$$(".wf").textContent="\u2713 Correct!"}else $$(".wf").textContent="Not quite. Try again, or press Show answer.";sc()};
$$(".wc").onclick=chk;$$(".wn").onclick=mk;$$(".wh").onclick=()=>{$$(".wf").textContent="Answer: "+cur.ans;done=1};$$(".wa").addEventListener("keydown",e=>{if(e.key==="Enter")chk()});mk()}
document.querySelectorAll("[data-widget]").forEach(el=>{if(el.dataset.widget==="convert")wConvert(el);else if(el.dataset.widget==="practice")wPractice(el)});
// quiz
const qz=$(".quiz");if(qz)qz.querySelectorAll("button").forEach(b=>b.onclick=()=>{const k=+b.dataset.k,a=+qz.dataset.a;qz.querySelectorAll("button").forEach(x=>{x.disabled=true;x.classList.toggle("right",+x.dataset.k===a)});if(k!==a)b.classList.add("wrong");$("#qa").textContent=(k===a?"Correct. ":"Not quite. ")+qz.dataset.why});
// search
let idx=null;const qi=$("#q"),sr=$("#sr");
qi.oninput=async()=>{const v=qi.value.trim().toLowerCase();if(!v){sr.hidden=true;return}if(!idx){try{idx=await (await fetch("../search.json")).json()}catch(e){idx=[]}}const r=idx.filter(x=>x.t.includes(v)).slice(0,6);sr.innerHTML=r.length?r.map(x=>`<a href="${x.id}.html"><b>${x.title}</b><small>${x.course}</small></a>`).join(""):"<p>No lessons match.</p>";sr.hidden=false};
sr.onclick=()=>{sr.hidden=true;qi.value=""};
addEventListener("keydown",e=>{if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();qi.focus()}if(e.key==="Escape"){sr.hidden=true;qi.blur()}});
// visitor counter
(async()=>{const el=$("#vc"),s=el.dataset.ns,url=el.dataset.url||(window.SITE_CONFIG||{}).counterUrl;if(!s||!url)return;try{const k="v-"+s,h=sessionStorage.getItem(k)?"":"&hit=1",j=await(await fetch(url+"?site="+s+h)).json();sessionStorage.setItem(k,"1");if(Number.isFinite(j.count))el.textContent="Visitors: "+j.count.toLocaleString()}catch(e){}})();
})();
