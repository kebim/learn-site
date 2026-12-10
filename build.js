// Generates one static page per lesson (lessons/<id>.html), search.json and sitemap.xml
// from content.js. Run after editing content:   node build.js
const fs=require("fs"),vm=require("vm"),path=require("path");
const fail=m=>{console.error("\nERROR: "+m+"\n");process.exit(1)};
// ---- read lessons from content/*.html ----
function fm(txt,file){const m=txt.replace(/^\uFEFF/,"").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);if(!m)fail(file+": the file must start with a header block between two --- lines. See content/README.md.");const h={};m[1].split(/\r?\n/).forEach(l=>{const i=l.indexOf(":");if(i>0)h[l.slice(0,i).trim()]=l.slice(i+1).trim()});return{h,body:m[2].trim()}}
const extra=[],nes={},seenIds=new Set(),CDIR=path.join(__dirname,"content");
if(fs.existsSync(CDIR)){const files=fs.readdirSync(CDIR).filter(f=>f.endsWith(".html")).map(f=>({f,...fm(fs.readFileSync(path.join(CDIR,f),"utf8"),"content/"+f)}));
 files.filter(x=>x.f.endsWith(".ne.html")).forEach(x=>{if(!x.h.id||!x.h.title)fail("content/"+x.f+": a Nepali file needs id: and title: in its header.");nes[x.h.id]={title:x.h.title,html:x.body}});
 files.filter(x=>!x.f.endsWith(".ne.html")).sort((a,b)=>(+a.h.order||999)-(+b.h.order||999)||a.f.localeCompare(b.f)).forEach(x=>{const h=x.h,F="content/"+x.f;
  for(const k of ["id","course","title"])if(!h[k])fail(F+": missing '"+k+":' in the header.");
  if(!/^[a-z0-9-]+$/.test(h.id))fail(F+": id '"+h.id+"' may only use lowercase letters, numbers and hyphens.");
  if(seenIds.has(h.id))fail(F+": id '"+h.id+"' is used by another file. Each lesson needs a unique id.");seenIds.add(h.id);
  const l={id:h.id,title:h.title,html:x.body};if(h.topic)l.topic=h.topic;if(h.before)l.before=h.before;if(h.after)l.after=h.after;
  if(h.quiz){const o=(h.options||"").split("|").map(s=>s.trim()).filter(Boolean),a=parseInt(h.answer);if(o.length<2)fail(F+": quiz needs 'options:' with at least two choices separated by |.");if(!(a>=1&&a<=o.length))fail(F+": quiz 'answer:' must be a number from 1 to "+o.length+".");l.quiz={q:h.quiz,o,a:a-1,why:h.why||""}}
  let c=extra.find(c=>c.title===h.course);if(!c){c={title:h.course,lessons:[]};extra.push(c)}c.lessons.push(l)});
 extra.forEach(c=>c.lessons.forEach(l=>{if(nes[l.id])l.ne=nes[l.id]}))}
fs.writeFileSync(path.join(__dirname,"extra.js"),"window.EXTRA_COURSES="+JSON.stringify(extra)+";\n");
// ---- run content.js with friendly error messages ----
const ctx={EXTRA_COURSES:extra};vm.createContext(ctx);
try{vm.runInContext(fs.readFileSync(path.join(__dirname,"content.js"),"utf8")+";this.D={SITE,COURSES,MENU,FOOTER,QUIZ,HOME};",ctx,{filename:"content.js"})}
catch(e){const ln=(String(e.stack).match(/content\.js:(\d+)/)||[])[1];fail("content.js has a typing error: "+e.message+(ln?" (near line "+ln+")":"")+".\nCheck commas between items, matching brackets { } [ ] and backticks near that line. Tip: add new lessons with write.html instead of editing content.js.")}
const {SITE,COURSES,MENU,FOOTER,QUIZ,HOME}=ctx.D;
const e=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;"),strip=h=>h.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
const tp=(a,f)=>{let p="";return a.map(x=>{const h=x.topic&&x.topic!==p?`<span class="tp">${x.topic}</span>`:"";p=x.topic||"";return h+f(x)}).join("")};
const flat=COURSES.flatMap(c=>c.lessons.map(l=>Object.assign({},l,{c}))),ids=new Set(flat.map(l=>l.id));
if(ids.size!==flat.length){const d=flat.map(l=>l.id).filter((x,i,a)=>a.indexOf(x)!==i);fail("Duplicate lesson id: "+[...new Set(d)].join(", ")+". Every lesson id must be unique.")}
Object.keys(nes).forEach(id=>{if(!ids.has(id))fail("content/"+id+".ne.html: there is no English lesson with id '"+id+"'.")});
const href=m=>m.href?(/^(https?:|\/\/)/.test(m.href)?m.href:"../"+m.href):(ids.has(m.id)?m.id+".html":"../index.html#"+m.id);
const A=m=>`<a href="${href(m)}">${m.title}</a>`;
const item=m=>m.children?`<div class="has-sub"><button type="button" aria-expanded="false">${m.title} &#9662;</button><div class="sub">${m.children.map(c=>c.children?`<div class="grp"><b>${c.title}</b>${tp(c.children,A)}</div>`:A(c)).join("")}</div></div>`:A(m);
fs.mkdirSync(path.join(__dirname,"lessons"),{recursive:true});
flat.forEach((l,i)=>{const q=QUIZ[l.id],ne=l.ne,text=strip(l.html),desc=text.slice(0,155).replace(/\s\S*$/,"")+"...",mins=Math.max(1,Math.round(text.split(" ").length/180)),url=`${SITE.learn}/lessons/${l.id}.html`;
const ld=JSON.stringify({"@context":"https://schema.org","@type":"Article",headline:l.title,description:desc,url,inLanguage:ne?["en","ne"]:"en",author:{"@type":"Person",name:"Mibek Pandey"},isPartOf:{"@type":"Course",name:l.c.title}});
const prev=flat[i-1],next=flat[i+1];
const page=`<!DOCTYPE html>
<html lang="en" data-site="learn"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests"><meta name="referrer" content="strict-origin-when-cross-origin"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(l.title)} | Learn / Tech</title><meta name="description" content="${e(desc)}"><link rel="canonical" href="${url}">
<link rel="stylesheet" href="../style.css"><link rel="icon" href="../assets/logo.svg">
<script type="application/ld+json">${ld}</script>
<!-- AdSense: paste your script here after approval -->
</head><body data-id="${l.id}">
<header class="mast"><a class="brand" href="../index.html"><img src="../assets/logo.svg" alt="" onerror="this.remove()"><span><b>LEARN</b><i>/</i>TECH</span></a><nav class="menu" id="menu" aria-label="Primary">${MENU.map(item).join("")}</nav><div class="search"><input id="q" type="search" placeholder="Search lessons  ( / )" aria-label="Search lessons" autocomplete="off"><div id="sr" hidden></div></div><button id="theme" class="ib" aria-label="Toggle light or dark theme">&#9680;</button><a class="xlink" href="${SITE.tech}">Open Tech &#8599;</a><button class="burger" aria-label="Toggle navigation" aria-expanded="false">&#9776;</button></header>
<main><div class="wrap page"><aside aria-label="${e(l.c.title)}"><b>${l.c.title}</b>${tp(l.c.lessons,x=>`<a href="${x.id}.html" data-id="${x.id}" class="${x.id===l.id?"on":""}">${x.title}</a>`)}<div id="toc"></div></aside>
<article><p class="crumb"><a href="../index.html">Learn</a> &rsaquo; ${l.c.title} &middot; about ${mins} min read</p>
<div class="lang" role="group" aria-label="Language"><button data-l="en" class="on">English</button><button data-l="ne" ${ne?"":'disabled title="Nepali version coming soon"'}>नेपाली</button></div>
<p class="note2" id="nn" hidden>नेपाली संस्करण छिट्टै आउँदैछ। Nepali version coming soon; showing English.</p>
<h1 id="t" data-en="${e(l.title)}" data-ne="${ne?e(ne.title):""}">${l.title}</h1>
<div id="b-en" lang="en">${l.html}</div>${ne?`<div id="b-ne" lang="ne" hidden>${ne.html}</div>`:""}
${q?`<section class="quiz" data-a="${q.a}" data-why="${e(q.why)}"><h3>Check yourself</h3><p>${q.q}</p>${q.o.map((o,k)=>`<button data-k="${k}">${o}</button>`).join("")}<p id="qa" role="status"></p></section>`:""}
<button id="dn" class="go" data-id="${l.id}">Mark as complete</button>
<div class="pn"><span>${prev?`<a href="${prev.id}.html">&larr; ${prev.title}</a>`:""}</span><span>${next?`<a href="${next.id}.html">${next.title} &rarr;</a>`:""}</span></div></article></div></main>
<footer>${FOOTER.map(A).join("")}<p>${HOME.footer}</p><p id="vc" data-ns="${SITE.counter}" data-url="${SITE.counterUrl}"></p></footer>
<script src="../site-config.js"></script><script src="../boot.js"></script><script src="../lesson.js"></script></body></html>`;
fs.writeFileSync(path.join(__dirname,"lessons",l.id+".html"),page)});
fs.writeFileSync(path.join(__dirname,"search.json"),JSON.stringify(flat.map(l=>({id:l.id,title:l.title,course:l.c.title,t:(l.title+" "+strip(l.html)).toLowerCase()}))));
const pages=["index.html","about.html","contact.html","privacy.html","terms.html",...flat.map(l=>"lessons/"+l.id+".html")];
fs.writeFileSync(path.join(__dirname,"sitemap.xml"),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p=>`<url><loc>${SITE.learn}/${p==="index.html"?"":p}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log("Built",flat.length,"lesson pages");

if(/YOUR-EMAIL/.test(fs.readFileSync(path.join(__dirname,"contact.html"),"utf8")))console.warn("\nWARNING: contact.html still has the placeholder email. Replace it before applying for AdSense.\n");
