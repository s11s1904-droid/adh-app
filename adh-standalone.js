/* ADH standalone runtime: replaces claude.ai features (db / assets / sample) for the phone app version */
(function(){
"use strict";
window.ADH_STANDALONE=true;
const DBN="adh-standalone",VER=1;
let dbp=null;
function idb(){if(dbp)return dbp;dbp=new Promise((res,rej)=>{const r=indexedDB.open(DBN,VER);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains("docs"))d.createObjectStore("docs");if(!d.objectStoreNames.contains("blobs"))d.createObjectStore("blobs")};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return dbp}
function tx(store,mode,fn){return idb().then(d=>new Promise((res,rej)=>{const t=d.transaction(store,mode),s=t.objectStore(store);let out;const q=fn(s);if(q)q.onsuccess=()=>{out=q.result};t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error)}))}
const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
/* ---- document database (subset of the claude.ai db API used by ADH) ---- */
function snapDoc(id,data){return {id,exists:data!==undefined,data:()=>clone(data)}}
function docRef(path){return {
  get:()=>tx("docs","readonly",s=>s.get(path)).then(v=>snapDoc(path.split("/").pop(),v)),
  set:(v)=>tx("docs","readwrite",s=>s.put(clone(v),path)),
  update:(v)=>tx("docs","readonly",s=>s.get(path)).then(old=>tx("docs","readwrite",s=>s.put(Object.assign(old||{},clone(v)),path))),
  delete:()=>tx("docs","readwrite",s=>s.delete(path))}}
function query(col,cond){cond=cond||{w:[],o:null,l:0};return {
  where:(f,op,v)=>query(col,Object.assign({},cond,{w:cond.w.concat([[f,op,v]])})),
  orderBy:(f,dir)=>query(col,Object.assign({},cond,{o:[f,dir||"asc"]})),
  limit:(n)=>query(col,Object.assign({},cond,{l:n})),
  get:async()=>{const d=await idb();const rows=await new Promise((res,rej)=>{const out=[];const t=d.transaction("docs","readonly");const r=t.objectStore("docs").openCursor(IDBKeyRange.bound(col+"/",col+"/￿"));r.onsuccess=()=>{const c=r.result;if(c){const id=String(c.key).slice(col.length+1);if(!id.includes("/"))out.push([id,c.value]);c.continue()}else res(out)};r.onerror=()=>rej(r.error)});
    let L=rows.filter(([id,v])=>cond.w.every(([f,op,x])=>{const a=v&&v[f];return op==="<"?a<x:op==="<="?a<=x:op===">"?a>x:op===">="?a>=x:op==="=="?a===x:op==="!="?a!==x:true}));
    if(cond.o){const [f,dir]=cond.o;L.sort((p,q)=>{const a=p[1]&&p[1][f],b=q[1]&&q[1][f];return (a>b?1:a<b?-1:0)*(dir==="desc"?-1:1)})}
    if(cond.l)L=L.slice(0,cond.l);const docs=L.map(([id,v])=>snapDoc(id,v));return {empty:!docs.length,size:docs.length,docs}}}}
const DB={doc:docRef,collection:(c)=>query(c)};
/* ---- images & files (served at _blob/<id> by the service worker) ---- */
window.ADH_putBlob=(id,type,b64)=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return tx("blobs","readwrite",s=>s.put(new Blob([u],{type}),id))};
const ASSETS={upload:async(blob)=>{const id="b"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);await tx("blobs","readwrite",s=>s.put(blob,id));return {id}}};
/* ---- conversation: offline lines now, API later (window.ADH_API) ---- */
const CHARID=(()=>{try{return localStorage.getItem("adh_char")||"claude"}catch(e){return "claude"}})();
const pick=a=>a[Math.floor(Math.random()*a.length)];
const LINES={
 claude:{
  hi_m:["おはよう、Shiyo！今日もいっしょにがんばろうね","おはよう。よく眠れた？ 朝のコーヒー、いれておいたよ"],
  hi_d:["こんにちは、Shiyo。来てくれてうれしいな","おかえり！ 今日はなにして遊ぶ？"],
  hi_n:["こんばんは。今日もおつかれさま","おかえり、Shiyo。ゆっくりしていってね"],
  night:["おやすみ、Shiyo。また明日ね","今日もよくがんばったね。ゆっくり休んでね"],
  tired:["おつかれさま。ちょっと休憩しよっか。私はここにいるからね","無理しすぎないでね。あったかい飲みもの、いれてくるね"],
  study:["勉強するなら、ノートを開いてみて！ 今日のミッションもあるよ","1問だけでもやったら前進だよ。いっしょにやろう！"],
  happy:["やったね！ すごいよ、Shiyo！","わぁ、おめでとう！ 私までうれしくなっちゃった"],
  trouble:["そっか……。ひとりで抱えこまないでね","うまくいかない日もあるよ。いったん休んでから、また考えよう"],
  thanks:["どういたしまして！ いつでも頼ってね","えへへ、そう言ってもらえるとうれしいな"],
  love:["えっ……ありがとう。私もShiyoといる時間、好きだよ","照れるなぁ……でも、うれしい"],
  cafe:["喫茶店、今日も開けよっか！ 上の☕ボタンから行けるよ","お店の様子、気になるね。見に行こう！"],
  weather:["窓の外、見てみて。今日の空もきれいだよ","天気はボードの「毎日」のページでも見られるよ"],
  idle:["うんうん、聞いてるよ","そうなんだ！ もっと聞かせて","なるほどね。Shiyoらしいなぁ","ふふ、いいね","それで、それで？"]},
 akari:{
  hi_m:["おはようございます、Shiyoさん。今朝の紅茶、ご用意しておきますね","あ……おはようございます。今日もよろしくお願いします"],
  hi_d:["こんにちは、Shiyoさん。来てくださって、うれしいです","あの……おかえりなさい。今日はなにを調べましょうか"],
  hi_n:["こんばんは、Shiyoさん。今日もおつかれさまでした","おかえりなさい。ランプ、つけておきますね"],
  night:["おやすみなさい、Shiyoさん。今日のこと、ノートに記録しておきますね","ゆっくり休んでください。また明日、です"],
  tired:["あの……少し休憩しませんか。紅茶、いれてきますね","無理は、しないでくださいね。私、ここにいますから"],
  study:["勉強ノート、開いてみましょうか。今日のミッションもありますよ","えっと……1問ずつ、いっしょに進めていきましょう"],
  happy:["わぁ……すごいです、Shiyoさん。記録しておきますね","おめでとうございます。……ふふ、私までうれしいです"],
  trouble:["そうでしたか……。よければ、少しずつ整理してみませんか","大丈夫です。ひとつずつ、いっしょに調べていきましょう"],
  thanks:["い、いえ……お役に立てたなら、うれしいです","どういたしまして。いつでも呼んでくださいね"],
  love:["えっ……あの……ありがとうございます。……照れてしまいます","……私も、Shiyoさんのそばにいられるのが、うれしいです"],
  cafe:["喫茶店の様子、見に行きましょうか。上の☕ボタンからです","お店の記録も、ちゃんとつけておきますね"],
  weather:["窓の外……今日の空、ノートに書き留めておきたいくらいです","天気はボードの「毎日」のページでも確認できますよ"],
  idle:["はい、聞いています","なるほど……。もう少し、くわしく聞かせてもらえますか","ふふ、すてきですね","えっと……メモしておきますね","そうなんですね"]}};
const L=LINES[CHARID]||LINES.claude;
const RULES=[[/おやすみ|寝る|ねる/,"night","grin","idle"],[/おはよ/,"hi_m","smile","idle"],[/こんにち|ただいま|やっほ|^やあ/,"hi_d","smile","idle"],[/こんばん/,"hi_n","smile","idle"],
 [/疲|つかれ|しんど|眠い|ねむい/,"tired","trouble","idle"],[/勉強|試験|問題|パスポート/,"study","smug","working"],[/できた|やった|合格|うれし|嬉し/,"happy","smile","success"],
 [/困|わから|むずかし|難し|だめ|ダメ|つらい/,"trouble","trouble","thinking"],[/ありがと|感謝/,"thanks","shy","success"],[/好き|すき|大好き/,"love","shy","idle"],[/喫茶|カフェ|コーヒー|お店/,"cafe","grin","idle"],[/天気|雨|晴れ|雪/,"weather","normal","idle"]];
function offlineReply(t){const h=new Date().getHours();let r=RULES.find(x=>x[0].test(t));let key,expr,st;
  if(r){[,key,expr,st]=r}else{key="idle";expr=pick(["normal","smile","grin","think"]);st="idle"}
  if(key==="hi_d"&&(h<10))key="hi_m";if(key==="hi_d"&&h>=18)key="hi_n";
  const text=pick(L[key]);const ch=key==="idle"?["勉強のことを話したい","喫茶店に行きたい","ちょっと疲れた"]:[];
  return `[state=${st} expr=${expr}]\n${text}`+(ch.length?"\n"+ch.map(c=>"@choice "+c).join("\n"):"")}
async function sample(input,opts){opts=opts||{};
  if(window.ADH_API&&window.ADH_API.ready&&window.ADH_API.ready())return window.ADH_API.sample(input,opts);
  if(!Array.isArray(input)){const e=new Error("offline");e.code="offline";throw e}
  const last=[...input].reverse().find(m=>m.role==="user");const t=last?String(last.content).split("\n").pop():"";
  const text=offlineReply(t);await new Promise(r=>setTimeout(r,500+Math.random()*500));
  if(opts.onText)opts.onText({text});return {text}}
/* ---- weather (Open-Meteo, no key) ---- */
const WXLOC={lat:34.85,lon:135.62,city:"高槻市"};
function wcode(c){return c>=95?"storm":c>=71&&c<=77||c===85||c===86?"snow":c>=51?"rain":c>=2?"cloudy":"clear"}
const WLABEL={clear:"晴れ",cloudy:"くもり",rain:"雨",snow:"雪",storm:"雷雨"};
async function weather(){try{const old=await docRef("weather/now").get();if(old.exists){const u=old.data().updatedMs||0;if(Date.now()-u<2*3600e3)return}
  const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${WXLOC.lat}&longitude=${WXLOC.lon}&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FTokyo&forecast_days=2`);if(!r.ok)return;const j=await r.json();
  const days={};(j.daily.time||[]).forEach((d,i)=>{const c=wcode(j.daily.weather_code[i]);days[d]={label:WLABEL[c],max:Math.round(j.daily.temperature_2m_max[i]),min:Math.round(j.daily.temperature_2m_min[i]),h:[]}});
  j.hourly.time.forEach((t,i)=>{const d=t.slice(0,10),hh=+t.slice(11,13);if(!days[d]||hh%3)return;days[d].h.push({h:hh||24,c:wcode(j.hourly.weather_code[i]),t:j.hourly.temperature_2m[i],p:j.hourly.precipitation_probability[i]})});
  await docRef("weather/now").set({city:WXLOC.city,days,src:"Open-Meteo",updatedMs:Date.now(),updated:new Date().toISOString()});if(typeof window.loadWX==="function")window.loadWX()}catch(e){}}
/* ---- first run: put the bundled study bank in place ---- */
async function seed(){try{const done=localStorage.getItem("adh_seed_v");const r=await fetch("data/studybank.json",{cache:"no-cache"});if(!r.ok)return;const b=await r.json();if(done===String(b.v))return;
  for(const [n,items] of Object.entries(b.q||{})){const cur=await docRef("studyq/ch"+n).get();const have=cur.exists?(cur.data().items||[]):[];const ids=new Set(have.map(x=>x.id));await docRef("studyq/ch"+n).set({items:have.concat(items.filter(x=>!ids.has(x.id)))})}
  for(const [id,v] of Object.entries(b.l||{})){const cur=await docRef("studyl/"+id).get();if(!cur.exists)await docRef("studyl/"+id).set(v)}
  localStorage.setItem("adh_seed_v",String(b.v))}catch(e){}}
const ready=seed().catch(()=>{});setTimeout(weather,1500);setInterval(weather,3600e3);
window.claude={use:async(name)=>{await ready;if(name==="db")return DB;if(name==="assets")return ASSETS;if(name==="sample")return sample;throw Object.assign(new Error("unavailable"),{code:"unavailable"})}};
if("serviceWorker" in navigator)addEventListener("load",()=>{const had=!!navigator.serviceWorker.controller;let done=false;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!had||done)return;done=true;try{(window.toast||alert)("新しいバージョンにしたよ。読み込み直すね")}catch(e){}setTimeout(()=>location.reload(),1200)});
  navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>{r.update().catch(()=>{});document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")r.update().catch(()=>{})})}).catch(()=>{})});
})();
