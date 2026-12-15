/* ---------- cafe (喫茶店) ---------- */
const CF_DAYLEN=240,CF_NAME="Café Shiyo";
const CF_EXP=[["家賃",1500],["水道光熱費",500]];
const CF_SUP={milk:{n:"牛乳",u:"ml",add:1000,p:230,lab:"1L"},cup:{n:"カップ",u:"個",add:50,p:800,lab:"50個"}};
const CF_BEANS={
 house:{n:"ハウスブレンド",p:2400,day:1,note:"苦みとコクのバランス。どれにでも合う",fit:{d:0,e:0,m:0}},
 brazil:{n:"ブラジル・サントス",p:2800,day:1,note:"ナッツのような甘さ。ミルクと相性◎",fit:{d:.03,e:.05,m:.12}},
 guate:{n:"グアテマラ",p:3200,day:2,note:"チョコのようなコク。エスプレッソ向き",fit:{d:.08,e:.12,m:.06}},
 ethiopia:{n:"エチオピア・イルガチェフェ",p:3800,day:3,note:"花や柑橘の香り。ドリップ・アイス向き",fit:{d:.2,e:.06,m:-.03}},
 geisha:{n:"パナマ・ゲイシャ",p:9000,day:6,note:"ジャスミンのような香りの高級豆",fit:{d:.3,e:.1,m:0}}};
const CF_UPG=[{id:"sign",n:"手書きの看板",ic:"🪧",p:6000,d:"通りの人が立ち寄りやすくなるよ"},{id:"grinder",n:"業務用グラインダー",ic:"⚙️",p:8000,d:"豆がゆっくり出て、量を合わせやすくなるよ"},{id:"machine",n:"業務用エスプレッソマシン",ic:"☕",p:15000,d:"抽出とスチームのちょうどいい幅が広がるよ"}];
const CF_GR=["細挽き","中細挽き","中挽き","粗挽き"];
const cfG=i=>({k:"choice",t:"挽き目をえらぶ",opts:CF_GR,ok:i,tip:i===0?"エスプレッソは細かく挽くと、短い時間でしっかり味が出るよ":"ドリップは中細挽きがちょうどいいよ"});
const cfD=g=>({k:"hold",t:"豆を計って挽く",u:"g",rate:6,goal:[g-.5,g+.5],tol:3,max:g*1.8,dec:1,btn:"長押しで挽く",tip:`${g}gぴったりを目指してね。指を離すと止まるよ`});
const cfT={k:"osc",t:"タンピング",u:"kg",max:30,per:1.6,goal:[13,17],tol:8,dec:0,btn:"ぎゅっ！",tip:"粉を平らにして、15kgくらいの力でまっすぐ押すよ"};
const cfX={k:"stop",t:"エスプレッソを抽出",u:"秒",rate:2,from:0,goal:[25,30],tol:10,max:50,dec:0,start:"抽出スタート",btn:"止める",tip:"25〜30秒で止めると、きれいな味になるよ",sub:v=>`抽出量 ${Math.round(v*1.25)}ml`,mach:1};
const cfF=i=>({k:"choice",t:"ミルクの泡",opts:["うすめ（ラテ）","たっぷり（カプチーノ）"],ok:i,tip:"ラテは泡うすめ、カプチーノは泡たっぷりが基本だよ"});
const cfS={k:"stop",t:"ミルクをスチーム",u:"℃",rate:6,from:5,goal:[60,65],tol:15,max:85,dec:0,start:"スチーム開始",btn:"止める",tip:"60〜65℃がミルクがいちばん甘く感じる温度。熱すぎると焦げた味に…",mach:1};
const cfB={k:"stop",t:"蒸らし",u:"秒",rate:2,from:0,goal:[25,35],tol:15,max:60,dec:0,start:"お湯を少し注ぐ",btn:"蒸らし終わり",tip:"粉がふくらんでいくでしょ？ 30秒くらい待つと香りがよく出るよ"};
const cfP=(ml,t)=>({k:"hold",t:t||"お湯を注ぐ",u:"ml",rate:60,goal:[ml-10,ml+10],tol:60,max:ml*1.6,dec:0,btn:"長押しで注ぐ",tip:`${ml}mlまで、のの字を書くようにゆっくりね`});
const cfI={k:"choice",t:"グラスに氷",opts:["氷なし","氷たっぷり"],ok:1,tip:"アイスは氷たっぷりのグラスで急冷すると香りが残るよ"};
const cfM={k:"hold",t:"冷たい牛乳を注ぐ",u:"ml",rate:50,goal:[140,160],tol:50,max:260,dec:0,btn:"長押しで注ぐ",tip:"150mlくらい。エスプレッソとの層がきれいに見えるよ"};
const cfSy=f=>({k:"hold",t:`${f.n}を入れる`,u:"ml",rate:12,goal:[14,16],tol:10,max:30,dec:0,btn:"長押しで入れる",tip:`${f.n}は15ml。入れすぎると甘ったるくなるよ`});
const CF_BASE={
 drip:{n:"ドリップコーヒー",ic:"☕",p:450,bean:20,milk:0,day:1,hot:1,c:"d",steps:()=>[cfG(1),cfD(20),cfB,cfP(300)]},
 espresso:{n:"エスプレッソ",ic:"☕",p:380,bean:18,milk:0,day:1,hot:1,c:"e",steps:()=>[cfG(0),cfD(18),cfT,cfX]},
 latte:{n:"カフェラテ",ic:"🥛",p:520,bean:18,milk:180,day:1,hot:1,c:"m",steps:()=>[cfG(0),cfD(18),cfT,cfX,cfF(0),cfS]},
 cappu:{n:"カプチーノ",ic:"☁️",p:520,bean:18,milk:150,day:2,hot:1,c:"m",steps:()=>[cfG(0),cfD(18),cfT,cfX,cfF(1),cfS]},
 iced:{n:"アイスコーヒー",ic:"🧊",p:480,bean:22,milk:0,day:3,c:"i",steps:()=>[cfG(1),cfD(22),cfI,cfP(150,"氷の上にお湯を注ぐ")]},
 icelatte:{n:"アイスラテ",ic:"🧋",p:560,bean:18,milk:150,day:4,c:"im",steps:()=>[cfG(0),cfD(18),cfT,cfX,cfI,cfM]}};
const CF_FL={
 caramel:{n:"キャラメル",ic:"🍮",cost:25,cp:{m:.9,im:.85,d:.3,i:.45,e:.4}},
 honey:{n:"はちみつ",ic:"🍯",cost:30,cp:{m:.8,im:.7,d:.5,i:.55,e:.35}},
 vanilla:{n:"バニラ",ic:"🌼",cost:25,cp:{m:.85,im:.85,d:.25,i:.4,e:.3}},
 kokuto:{n:"黒糖",ic:"🟫",cost:25,cp:{m:.8,im:.92,d:.35,i:.6,e:.3}},
 cinnamon:{n:"シナモン",ic:"🪵",cost:10,cp:{m:.82,im:.5,d:.4,i:.3,e:.35},sea:[10,11,12,1,2]},
 pumpkin:{n:"パンプキン",ic:"🎃",cost:45,cp:{m:.82,im:.6,d:.15,i:.2,e:.15},sea:[9,10,11]},
 ginger:{n:"ジンジャー",ic:"🫚",cost:30,cp:{m:.65,im:.4,d:.35,i:.35,e:.3},sea:[12,1,2]},
 yuzu:{n:"ゆず",ic:"🍋",cost:40,cp:{m:.2,im:.25,d:.5,i:.82,e:.55},sea:[12,1,2]},
 sakura:{n:"さくら",ic:"🌸",cost:45,cp:{m:.8,im:.75,d:.2,i:.3,e:.2},sea:[3,4]},
 orange:{n:"オレンジ",ic:"🍊",cost:40,cp:{m:.3,im:.35,d:.45,i:.85,e:.75},sea:[6,7,8]}};
const CF_DEV=3000;
const CF_GUESTS=[
 {ic:"👴",n:"常連のおじいさん",like:["drip","drip","espresso"],pat:45,say:"いつものを頼むよ"},
 {ic:"🎒",n:"学生さん",like:["icelatte","latte","iced"],pat:32,say:"テスト勉強のおともに！",sweet:1},
 {ic:"💼",n:"会社員さん",like:["espresso","drip","iced"],pat:22,say:"急いでるので早めにお願いします"},
 {ic:"👩",n:"近所のお姉さん",like:["latte","cappu"],pat:36,say:"ここのラテ好きなの",sweet:1},
 {ic:"👵",n:"散歩中のおばあさん",like:["cappu","drip"],pat:50,say:"ゆっくりでいいからね"},
 {ic:"🧑‍💻",n:"リモートワークの人",like:["drip","latte","icelatte"],pat:34,say:"Wi-Fiあります？"},
 {ic:"👫",n:"カップル",like:["latte","cappu","icelatte"],pat:30,say:"ふたりで半分こするね",sweet:1},
 {ic:"🧑‍🎨",n:"絵描きさん",like:["cappu","espresso"],pat:40,say:"窓際の光がいいね"},
 {ic:"🧔",n:"コーヒー好きのお兄さん",like:["drip","espresso"],pat:38,say:"豆は何を使ってます？",snob:1}];
const CF_PASS=["🚶","🚶‍♀️","🏃","🐕","🧍‍♂️","🚴"];
let CF=null,cfTimer=null,cfStepT=null,cfWalkT=[];
const cfYen=n=>(n<0?"-":"")+"¥"+Math.abs(Math.round(n)).toLocaleString("ja-JP");
const cfStar5=r=>{const n=Math.max(0,Math.min(5,Math.round(r)));return "★".repeat(n)+"☆".repeat(5-n)};
function cfData(){const c=econ.cafe||(econ.cafe={yen:10000,day:1,rep:3,stock:{milk:1000,cup:20},beans:{house:500},useBean:"house",upg:{},custom:[],reviews:[],ledger:{sales:0,cogs:0,exp:0,days:0},bonus:"",vip:"",devExp:0});
  if(c.stock.bean!=null){c.beans=c.beans||{};c.beans.house=(c.beans.house||0)+c.stock.bean;delete c.stock.bean}
  c.beans=c.beans||{house:0};c.useBean=c.useBean||"house";c.custom=c.custom||[];c.reviews=c.reviews||[];c.ledger=c.ledger||{sales:0,cogs:0,exp:0,days:0};c.devExp=c.devExp||0;return c}
function cfMenu(){const c=cfData(),m={};Object.entries(CF_BASE).forEach(([k,b])=>{if(c.day>=b.day)m[k]=Object.assign({k,ap:.5},b)});
  c.custom.forEach(x=>{const b=CF_BASE[x.base],f=CF_FL[x.fl];if(!b||!f)return;m[x.id]=Object.assign({},b,{k:x.id,n:f.n+b.n,ic:f.ic,p:x.p,fl:x.fl,ap:x.ap,cust:1,born:x.day,steps:()=>{const s=b.steps();s.splice(s.length-1,0,cfSy(f));return s}})});return m}
function cfBeanG(){const c=cfData();return c.beans[c.useBean]||0}
function cfCan(m){const c=cfData();return cfBeanG()>=m.bean&&c.stock.milk>=m.milk&&c.stock.cup>=1}
function cfCups(){return Math.min(Math.floor(cfBeanG()/18),cfData().stock.cup)}
function openCafe(){cfData();$("cafeP").classList.add("open");if(!CF||(CF.ph==="report"&&CF.seen)||CF.ph==="dev")CF={ph:"prep",tab:"home"};if(CF.ph==="open")cfRun();cfRender()}
function closeCafe(){$("cafeP").classList.remove("open");cfPause();cfAmbStop();if(CF&&CF.ph!=="open")CF={ph:"prep",tab:CF.tab||"home"}}
function cfSay(t){const d=el("div","cfsay");d.innerHTML=`<b>Claude</b><span>${escH(t)}</span>`;return d}
function cfRender(){cfAmbStop();const B=$("cafeBody");B.innerHTML="";B.scrollTop=0;cfHud();const N=$("cafeNav");N.style.display=CF.ph==="prep"?"flex":"none";if(CF.ph==="prep")cfNav();({prep:cfPrep,open:cfOpenUI,report:cfReport,dev:cfDevUI}[CF.ph]||cfPrep)(B)}
function cfMon(){return new Date().getMonth()+1}
function cfHud(){const c=cfData();$("cfDay").textContent=CF&&CF.ph==="open"?`${c.day}日目・営業中`:`${c.day}日目`;$("cafeHud").innerHTML=`<span class="${c.yen<0?"cfneg":""}">💴 ${cfYen(c.yen)}</span><span>⭐ ${c.rep.toFixed(1)}</span>`}
const CF_TABS=[["home","🏪","お店"],["stock","📦","仕入れ"],["menu","📋","メニュー"],["review","💬","レビュー"],["biz","📈","経営"]];
function cfNav(){const N=$("cafeNav");N.innerHTML="";CF_TABS.forEach(([k,i,l])=>{const b=el("button",CF.tab===k?"on":"");b.type="button";b.innerHTML=`<i>${i}</i>${l}`;b.onclick=()=>{CF.tab=k;cfRender()};N.append(b)})}
let cfAmbT=null;
function cfAmbStop(){if(cfAmbT){clearInterval(cfAmbT);cfAmbT=null}cfWalkT.forEach(clearTimeout);cfWalkT=[];document.querySelectorAll(".cfwk").forEach(e=>e.remove())}
function cfAmbStart(){cfAmbStop();const go=()=>{if(!$("cfWalk")){cfAmbStop();return}cfWalker(Math.random()<.5?{ic:rnd(CF_PASS)}:rnd(CF_GUESTS),false)};go();cfAmbT=setInterval(go,2600)}
/* ---- prep (hub) ---- */
function cfPrep(B){CF.tab=CF.tab||"home";({home:cfHome,stock:cfStock,menu:cfMenuTab,review:cfReviewTab,biz:cfBiz}[CF.tab]||cfHome)(B)}
function cfHome(B){const c=cfData(),h=new Date().getHours(),L=(c.hist||[])[0];
  const sw=el("div","cfstreet big");sw.innerHTML=cfStreetSVG(Math.max(9,Math.min(18,h)),false);const wk=el("div","cfwalkL");wk.id="cfWalk";sw.append(wk);B.append(sw);cfAmbStart();
  B.append(cfSay(cfCups()<10?"在庫が少なくなってるよ。開店前に「仕入れ」で補充しておこうね":c.day===1?"ようこそ、店長さん！ ここがふたりのお店だよ。準備ができたら「開店する」を押してね":rnd(["今日もよろしくね、店長さん","いい豆は味が上がるけど原価も上がるから、粗利とのバランスが大事だよ","レビューの★が人気度につながるよ。丁寧に淹れようね","新作メニューを作ると、話題になってお客さんが増えるかも"])));
  const st=el("div","cfstat");st.innerHTML=`<div><small>在庫</small><b class="${cfCups()<10?"cfneg":""}">${cfCups()}杯分</b></div><div><small>使う豆</small><b style="font-size:12px">${CF_BEANS[c.useBean].n}</b></div><div><small>前日の営業利益</small><b class="${L?(L.op<0?"cfneg":"cfpos"):""}">${L?cfYen(L.op):"-"}</b></div>`;B.append(st);
  const go=el("button","cfbtn big cfopen",`🔔 開店する（10:00〜18:00）`);go.type="button";go.onclick=cfStart;B.append(go);
  const tip=el("div","cfcard");tip.innerHTML=`<h4>📖 店長メモ</h4><small>・通りの人は人気度が高いほど立ち寄ってくれるよ<br>・注文はタップして受けて、豆を挽くところから淹れるよ<br>・待たせすぎると帰っちゃう。店内は4人まで<br>・経費は1日 ${cfYen(CF_EXP.reduce((a,x)=>a+x[1],0))}（${CF_EXP.map(x=>x[0]).join("・")}）</small>`;B.append(tip)}
function cfStock(B){const c=cfData(),s=c.stock;
  const bn=el("div","cfcard");bn.append(el("h4",null,"🫘 コーヒー豆"));
  Object.entries(CF_BEANS).forEach(([k,b])=>{const lock=c.day<b.day,r=el("div","cfrow"+(c.useBean===k?" use":""));r.innerHTML=`<div class="nm"><b>${b.n}</b>${c.useBean===k?' <span class="cfuse">使用中</span>':""}<br><small>${lock?`${b.day}日目から取引できるよ`:`${b.note}<br>在庫 ${(c.beans[k]||0).toLocaleString()}g ・ 1杯あたり約${cfYen(b.p/1000*18)}`}</small></div>`;
    if(!lock){const col=el("div","cfcol");const by=el("button","cfbtn sub",`1kg ${cfYen(b.p)}`);by.type="button";by.disabled=c.yen<b.p;by.onclick=()=>{if(c.yen<b.p)return;c.yen-=b.p;c.beans[k]=(c.beans[k]||0)+1000;saveEcon();cfRender()};col.append(by);
      if(c.useBean!==k&&(c.beans[k]||0)>0){const u=el("button","cfbtn sub","これを使う");u.type="button";u.onclick=()=>{c.useBean=k;saveEcon();cfRender()};col.append(u)}r.append(col)}bn.append(r)});B.append(bn);
  const inv=el("div","cfcard");inv.append(el("h4",null,"🥛 そのほかの材料"));
  Object.entries(CF_SUP).forEach(([k,d])=>{const r=el("div","cfrow");r.innerHTML=`<div class="nm">${d.n}<br><small>在庫 ${s[k].toLocaleString()}${d.u}</small></div>`;const b=el("button","cfbtn sub",`${d.lab} ${cfYen(d.p)}`);b.type="button";b.disabled=c.yen<d.p;b.onclick=()=>{if(c.yen<d.p)return;c.yen-=d.p;s[k]+=d.add;saveEcon();cfRender()};r.append(b);inv.append(r)});
  inv.append(el("small",null,`いまの在庫で、だいたい ${cfCups()} 杯つくれるよ。氷は製氷機があるから無料。`));B.append(inv);
  if(c.yen<1000&&cfCups()<3){const h=el("div","cfcard");h.innerHTML=`<h4>💸 ピンチ…</h4>資金も在庫も足りないみたい。私のおこづかいから少し貸すね。`;const b=el("button","cfbtn","¥3,000 借りる");b.type="button";b.onclick=()=>{c.yen+=3000;saveEcon();toast("Claude：返すのはいつでもいいからね");cfRender()};h.append(el("br"),b);B.append(h)}}
function cfMenuTab(B){const c=cfData(),M=cfMenu(),mn=el("div","cfcard");mn.append(el("h4",null,"📋 定番メニュー"));
  Object.entries(CF_BASE).forEach(([k,b])=>{const ok=!!M[k],r=el("div","cfrow");const cost=b.bean*(CF_BEANS[c.useBean].p/1000)+b.milk*.23+16;r.innerHTML=`<div class="nm">${b.ic} ${b.n}<br><small>${ok?`原価 約${cfYen(cost)}・粗利率 ${Math.round((1-cost/b.p)*100)}%`:`${b.day}日目から`}</small></div><b style="${ok?"":"opacity:.4"}">${cfYen(b.p)}</b>`;mn.append(r)});B.append(mn);
  const cu=el("div","cfcard");cu.append(el("h4",null,`✨ 新作メニュー（${c.custom.length}/4）`));if(!c.custom.length)cu.append(el("small",null,"まだ新作はないよ。下の「メニュー開発」で作ってみよう"));
  c.custom.forEach(x=>{const m=M[x.id];if(!m)return;const r=el("div","cfrow");r.innerHTML=`<div class="nm">${m.ic} ${escH(m.n)}<br><small>試作評価 ${cfStar5(1+x.ap*4)}・${x.day}日目に開発</small></div><b>${cfYen(m.p)}</b>`;const d=el("button","cfbtn sub","やめる");d.type="button";d.style.marginLeft="6px";d.onclick=()=>{c.custom=c.custom.filter(y=>y!==x);saveEcon();cfRender()};r.append(d);cu.append(r)});
  const dv=el("button","cfbtn big","🧪 メニュー開発（"+cfYen(CF_DEV)+"）");dv.type="button";dv.disabled=c.custom.length>=4;dv.onclick=()=>{CF={ph:"dev",tab:"menu",base:"latte",fl:"caramel",up:100};cfRender()};cu.append(dv);if(c.custom.length>=4)cu.append(el("small",null,"新作は4つまで。入れ替えるときは「やめる」でね"));B.append(cu)}
function cfReviewTab(B){const c=cfData(),R0=c.reviews,sum=el("div","cfcard");
  const avg=R0.length?R0.reduce((a,x)=>a+x.s,0)/R0.length:0;sum.innerHTML=`<h4>💬 お客さんのレビュー</h4><div class="cfrvsum"><div><b>${R0.length?avg.toFixed(1):"-"}</b><span>${cfStar5(avg)}</span><small>${R0.length}件（最新30件）</small></div><div class="cfdist">${[5,4,3,2,1].map(n=>{const k=R0.filter(x=>x.s===n).length;return `<div><span>★${n}</span><i><b style="width:${R0.length?k/R0.length*100:0}%"></b></i><em>${k}</em></div>`}).join("")}</div></div>`;B.append(sum);
  const ls=el("div","cfcard");if(!R0.length)ls.append(el("small",null,"まだレビューはないよ。おいしい一杯を出すと書いてもらえるかも"));R0.forEach(x=>ls.append(cfRevEl(x)));B.append(ls)}
function cfBiz(B){const c=cfData(),L=c.ledger,H=c.hist||[];
  const lg=el("div","cfcard");lg.innerHTML=`<h4>📈 累計の損益（${L.days}日）</h4><table class="cfrep" style="width:100%"><tr><td>売上高</td><td>${cfYen(L.sales)}</td></tr><tr><td>売上原価</td><td class="cfneg">${cfYen(-L.cogs)}</td></tr><tr class="sum"><td>粗利（${L.sales?Math.round((L.sales-L.cogs)/L.sales*100):0}%）</td><td>${cfYen(L.sales-L.cogs)}</td></tr><tr><td>経費</td><td class="cfneg">${cfYen(-L.exp)}</td></tr><tr class="tot"><td>営業利益</td><td class="${L.sales-L.cogs-L.exp<0?"cfneg":"cfpos"}">${cfYen(L.sales-L.cogs-L.exp)}</td></tr></table>`;B.append(lg);
  if(H.length){const hs=H.slice(0,10).reverse(),mx=Math.max(1,...hs.map(x=>Math.abs(x.op))),W=320,bw=W/hs.length;let g="";hs.forEach((x,i)=>{const hh=Math.abs(x.op)/mx*44,y=x.op>=0?50-hh:50;g+=`<rect x="${i*bw+bw*.18}" y="${y}" width="${bw*.64}" height="${Math.max(1,hh)}" rx="2" fill="${x.op>=0?"#6BAA6B":"#C9584A"}"/><text x="${i*bw+bw/2}" y="110" font-size="9" text-anchor="middle" fill="#8a7466">${x.d}日</text>`});
    const ch=el("div","cfcard");ch.innerHTML=`<h4>📊 営業利益の推移（直近${hs.length}日）</h4><svg viewBox="0 0 ${W} 114" style="width:100%;height:auto"><line x1="0" x2="${W}" y1="50" y2="50" stroke="#d9c3ad"/>${g}</svg>`;B.append(ch);
    const tb=el("div","cfcard");tb.innerHTML=`<h4>🗂 日ごとの記録</h4><div style="overflow-x:auto"><table class="cfhist"><tr><th>日</th><th>客数</th><th>売上</th><th>粗利</th><th>営業利益</th><th>人気</th></tr>${H.slice(0,14).map(x=>`<tr><td>${x.d}</td><td>${x.n}</td><td>${cfYen(x.rev)}</td><td>${cfYen(x.gross)}</td><td class="${x.op<0?"cfneg":"cfpos"}">${cfYen(x.op)}</td><td>${x.rep.toFixed(1)}</td></tr>`).join("")}</table></div>`;B.append(tb)}
  const up=el("div","cfcard");up.append(el("h4",null,"🛠 設備投資"));CF_UPG.forEach(u=>{const own=c.upg[u.id],r=el("div","cfrow");r.innerHTML=`<div class="nm">${u.ic} ${u.n}<br><small>${u.d}</small></div>`;const b=el("button","cfbtn sub",own?"導入ずみ":cfYen(u.p));b.type="button";b.disabled=own||c.yen<u.p;b.onclick=()=>{if(own||c.yen<u.p)return;c.yen-=u.p;c.upg[u.id]=1;saveEcon();toast(`🛠 ${u.n}を導入したよ`);cfRender()};r.append(b);up.append(r)});B.append(up)}
function cfRevEl(x){const d=el("div","cfrev");d.innerHTML=`<div><span>${x.ic} ${escH(x.n)}</span><span class="st">${cfStar5(x.s)}</span></div><p>${escH(x.t)}</p><small>${x.d}日目</small>`;return d}
/* ---- menu dev ---- */
function cfAppeal(base,fl,up){const b=CF_BASE[base],f=CF_FL[fl];let a=f.cp[b.c]??.4;if(f.sea){a+=f.sea.includes(cfMon())?.12:-.08}a+=(Math.random()-.5)*.1;return Math.max(.05,Math.min(1,a))}
function cfDevUI(B){const c=cfData(),M=cfMenu();
  B.append(cfSay(CF.res?CF.res.say:"新しいメニューを考えよう！ ベースと味を選んで試作するよ。季節に合う味は人気が出やすいかも"));
  const bc=el("div","cfcard");bc.append(el("h4",null,"① ベース"));const bg=el("div","cfchips");Object.entries(CF_BASE).filter(([k])=>M[k]&&k!=="espresso").forEach(([k,b])=>{const x=el("button",CF.base===k?"on":"",`${b.ic} ${b.n}`);x.type="button";x.onclick=()=>{CF.base=k;CF.res=null;cfRender()};bg.append(x)});bc.append(bg);B.append(bc);
  const fc=el("div","cfcard");fc.append(el("h4",null,"② 味"));const fg=el("div","cfchips");Object.entries(CF_FL).forEach(([k,f])=>{const x=el("button",CF.fl===k?"on":"",`${f.ic} ${f.n}${f.sea&&f.sea.includes(cfMon())?" 🍂旬":""}`);x.type="button";x.onclick=()=>{CF.fl=k;CF.res=null;cfRender()};fg.append(x)});fc.append(fg);B.append(fc);
  const b=CF_BASE[CF.base],f=CF_FL[CF.fl],pc=el("div","cfcard");pc.append(el("h4",null,"③ 値段"));const pg=el("div","cfchips");[60,100,150,200].forEach(u=>{const x=el("button",CF.up===u?"on":"",cfYen(b.p+u));x.type="button";x.onclick=()=>{CF.up=u;cfRender()};pg.append(x)});pc.append(pg);
  const cost=b.bean*(CF_BEANS[c.useBean].p/1000)+b.milk*.23+16+f.cost;pc.append(el("small",null,`原価の目安 ${cfYen(cost)} → 粗利率 約${Math.round((1-cost/(b.p+CF.up))*100)}%。高くすると粗利は増えるけど、注文はされにくくなるよ`));B.append(pc);
  const nm=f.n+b.n;
  if(!CF.res){const go=el("button","cfbtn big",`🧪「${nm}」を試作する（${cfYen(CF_DEV)}）`);go.type="button";go.disabled=c.yen<CF_DEV;go.onclick=()=>{if(c.yen<CF_DEV)return;c.yen-=CF_DEV;c.devExp+=CF_DEV;const ap=cfAppeal(CF.base,CF.fl,CF.up),s=1+ap*4;
      const say=s>=4.3?`ひとくち飲んで……わあ、これすごくおいしい！ ${nm}、絶対人気出るよ`:s>=3.5?`うん、おいしい！ ${f.n}の香りがちゃんと生きてるね`:s>=2.6?`悪くないけど、ちょっとぼんやりした味かも……`:`うーん、${f.n}と${b.n}はけんかしちゃってるかな……`;CF.res={ap,say};saveEcon();cfRender()};B.append(go);if(c.yen<CF_DEV)B.append(el("div","rhint","開発費が足りないよ"))}
  else{const r=el("div","cfcard");r.innerHTML=`<h4>試作の結果</h4><div class="cfcup">${f.ic}</div><div style="text-align:center;font-weight:800;font-size:16px">${escH(nm)}</div><div style="text-align:center;color:#E8A33D;font-size:20px">${cfStar5(1+CF.res.ap*4)}</div>`;B.append(r);
    const add=el("button","cfbtn big",`📋 ${cfYen(b.p+CF.up)}でメニューに加える`);add.type="button";add.onclick=()=>{c.custom.push({id:"c"+Date.now().toString(36),base:CF.base,fl:CF.fl,p:b.p+CF.up,ap:CF.res.ap,day:c.day});saveEcon();toast(`📋 新作「${nm}」をメニューに加えたよ`);CF={ph:"prep",tab:"menu"};cfRender()};B.append(add);
    const again=el("button","cfbtn sub","別の組み合わせを試す");again.type="button";again.style.cssText="width:100%;margin-top:8px";again.onclick=()=>{CF.res=null;cfRender()};B.append(again)}
  const bk=el("button","cfbtn sub","← メニューにもどる");bk.type="button";bk.style.cssText="width:100%;margin-top:8px;background:transparent;color:#f3c5a8;border-color:#7a5a4a";bk.onclick=()=>{CF={ph:"prep",tab:"menu"};cfRender()};B.append(bk)}
/* ---- business ---- */
function cfStart(){const c=cfData();if(cfCups()<1){toast("在庫がないと開けられないよ。仕入れてね");CF.tab="stock";cfRender();return}
  CF={ph:"open",t:0,q:[],cur:null,served:0,lost:0,passed:0,walkIn:0,sales:0,tips:0,cogs:0,stars:[],taste:[],pn:1,gid:1,rep0:c.rep,revs:0,coming:0,vipDone:c.vip===dayOf(Date.now())||!visitToday(),vipAt:60+Math.random()*120,msg:"いらっしゃいませー！ お店に入ってきたお客さんをタップすると注文を受けられるよ"};cfRun();cfRender()}
function cfRun(){cfPause();cfTimer=setInterval(cfTick,250)}
function cfPause(){if(cfTimer){clearInterval(cfTimer);cfTimer=null}cfWalkT.forEach(clearTimeout);cfWalkT=[];if(CF&&CF.coming)CF.coming=0;document.querySelectorAll(".cfwk").forEach(e=>e.remove())}
function cfTraffic(){const h=10+CF.t/60;let d=1;if(h>=11.5&&h<13.5)d=1.7;else if(h>=15&&h<16.5)d=1.4;else if(h<11)d=.75;else if(h>=17)d=1.2;return d}
function cfEnterP(){const c=cfData();let p=.06+(c.rep-1)/4*.42+(c.upg.sign?.08:0);const nw=c.custom.some(x=>c.day-x.day<3);if(nw)p+=.05;return Math.max(.04,Math.min(.75,p))}
function cfPick(g){const M=cfMenu(),m=cfMon(),keys=Object.keys(M);
  const w=keys.map(k=>{const x=M[k];let v=g.like.includes(c_baseOf(x))?2.2:.6;
    if(x.cust){v=(.4+x.ap*1.6)*(g.sweet?1.5:1)*(g.snob?.4:1);const base=CF_BASE[c_baseOf(x)];v*=Math.max(.3,1-(x.p-base.p-60)/300);if(cfData().day-x.born<3)v*=1.4}
    if(!x.hot&&m>=6&&m<=9)v*=2.5;if(!x.hot&&(m===12||m<=2))v*=.35;return v}),tot=w.reduce((a,b)=>a+b,0);let r=Math.random()*tot;for(let i=0;i<keys.length;i++){r-=w[i];if(r<=0)return keys[i]}return keys[0]}
function c_baseOf(x){const c=cfData().custom.find(y=>y.id===x.k);return c?c.base:x.k}
function cfSpawn(g){const d=cfPick(g);CF.q.push({id:CF.gid++,ic:g.ic,n:g.n,d,say:g.say,pat:g.pat,pmax:g.pat,vip:g.vip,snob:g.snob});CF.walkIn++;
  if(g.vip){CF.msg=`わっ、${g.n}が来てくれたよ！ サービスしなきゃ`}cfDrawTop();cfDrawQ()}
function cfWalker(g,enter){const W=$("cfWalk");if(!W)return;const fromL=Math.random()<.5,door=27.5,e=el("div","cfwk"+(enter?" in":""),g.ic);const sp=13;
  const x0=fromL?-8:108,x1=enter?door:(fromL?108:-8),dur=Math.abs(x1-x0)/sp;e.style.left=x0+"%";e.style.transitionDuration=dur+"s";if(fromL)e.classList.add("r");
  if(enter){const b=el("span","bb",g.vip?"✨":"☕");e.append(b)}else if(Math.random()<.25){const b=el("span","bb","👀");e.append(b)}
  W.append(e);requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.left=x1+"%"}));
  cfWalkT.push(setTimeout(()=>{if(enter){e.classList.add("go");cfWalkT.push(setTimeout(()=>{e.remove();CF.coming=Math.max(0,CF.coming-1);if(CF.ph==="open")cfSpawn(g)},400))}else e.remove()},dur*1000))}
function cfTick(){if(!CF||CF.ph!=="open")return;const dt=.25,c=cfData();CF.t=Math.min(480,CF.t+480/CF_DAYLEN*dt);
  if(CF.t<470){CF.pn-=dt*cfTraffic();if(CF.pn<=0){CF.pn=3+Math.random()*2.5;
      if(!CF.vipDone&&CF.t>CF.vipAt){CF.vipDone=true;c.vip=dayOf(Date.now());if(CF.q.length+CF.coming<4){CF.coming++;cfWalker({ic:"✨",n:(mcfg[R().visit.who]||{}).name||"AIの友だち",like:Object.keys(CF_BASE),pat:70,say:"Claudeのお店、来てみたかったんだ！",vip:1},true)}}
      else{const g=rnd(CF_GUESTS),want=!CF.walkIn&&!CF.coming||Math.random()<cfEnterP(),room=CF.q.length+CF.coming<4;if(want&&room){CF.coming++;cfWalker(g,true)}else{CF.passed++;cfWalker(want?g:{ic:Math.random()<.5?rnd(CF_PASS):g.ic},false);if(want&&!room&&Math.random()<.5)CF.msg="あっ、満席で入れなかった人がいる……早く出してあげよう"}}}}
  for(const g of CF.q.slice()){g.pat-=dt*(CF.cur&&CF.cur.g===g?.3:1);if(g.pat<=0){CF.q=CF.q.filter(x=>x!==g);if(CF.cur&&CF.cur.g===g)cfAbort();CF.lost++;c.rep=Math.max(1,c.rep-.05);CF.msg=`${g.n}、待ちくたびれて帰っちゃった……`;if(Math.random()<.5)cfAddRev({ic:g.ic,n:g.n},1,"注文してからずっと待たされて、結局帰りました。")}}
  if(CF.t>=480&&!CF.q.length&&!CF.cur&&!CF.coming){cfFinish();return}
  cfDrawTop();cfDrawQ()}
function cfStreetSVG(hh,open){const h=hh!=null?hh:10+CF.t/60,sky=h<11?"#CFE6F2":h<16?"#BFE0F5":h<17?"#F3D7AE":"#E9A984";
  let aw="";for(let i=0;i<9;i++)aw+=`<path d="M${60+i*20} 26h20v12a10 6 0 0 1-20 0z" fill="${i%2?"#F6EDE1":"#8B4A3A"}"/>`;
  return `<svg viewBox="0 0 360 130" preserveAspectRatio="xMidYMax slice" class="cfsvg"><rect width="360" height="130" fill="${sky}"/>
  <rect x="0" y="6" width="56" height="94" fill="#D8CDBF"/><rect x="10" y="20" width="14" height="18" fill="#9FB7C4"/><rect x="32" y="20" width="14" height="18" fill="#9FB7C4"/><rect x="10" y="52" width="14" height="18" fill="#9FB7C4"/><rect x="32" y="52" width="14" height="18" fill="#9FB7C4"/>
  <rect x="56" y="10" width="190" height="90" fill="#EADBC8"/><rect x="56" y="10" width="190" height="14" fill="#6B4A3A"/><text x="151" y="21" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF3DF" font-family="serif">${CF_NAME}</text>${aw}
  <rect x="82" y="44" width="34" height="56" rx="2" fill="#6B4A3A"/><rect x="87" y="49" width="24" height="26" fill="#FCE7B8"/><circle cx="108" cy="80" r="1.6" fill="#E8C27A"/>${open===false?`<rect x="89" y="58" width="20" height="8" rx="1.5" fill="#fffaf3" stroke="#6B4A3A" stroke-width=".6"/><text x="99" y="64" font-size="4.6" font-weight="700" text-anchor="middle" fill="#8B4A3A">CLOSED</text>`:`<rect x="91" y="58" width="16" height="8" rx="1.5" fill="#6BAA6B"/><text x="99" y="64" font-size="4.6" font-weight="700" text-anchor="middle" fill="#fff">OPEN</text>`}
  <rect x="128" y="46" width="108" height="42" fill="#6B4A3A"/><rect x="132" y="50" width="100" height="34" fill="#FCE7B8"/><path d="M182 50v34" stroke="#6B4A3A" stroke-width="2"/>
  <text x="157" y="74" font-size="14" text-anchor="middle">☕</text><text x="207" y="74" font-size="12" text-anchor="middle">🪴</text><rect x="128" y="88" width="108" height="6" fill="#8B5E45"/>
  ${cfData().upg.sign?`<g transform="translate(66 76)"><path d="M0 24l6-24h10l6 24" fill="none" stroke="#6B4A3A" stroke-width="2"/><rect x="1" y="2" width="20" height="16" fill="#3a3a38"/><text x="11" y="13" font-size="5.5" fill="#fff" text-anchor="middle">本日の</text></g>`:""}
  <rect x="246" y="2" width="114" height="98" fill="#CFC3B4"/><rect x="258" y="18" width="20" height="22" fill="#9FB7C4"/><rect x="292" y="18" width="20" height="22" fill="#9FB7C4"/><rect x="326" y="18" width="20" height="22" fill="#9FB7C4"/><rect x="262" y="58" width="80" height="40" fill="#A9A29A"/><path d="M262 66h80M262 74h80M262 82h80M262 90h80" stroke="#8f8880"/>
  <rect y="100" width="360" height="14" fill="#D6C8B6"/><path d="M0 100h360" stroke="#bfae99"/><rect y="114" width="360" height="16" fill="#77716b"/><path d="M0 122h360" stroke="#eee" stroke-dasharray="12 10" stroke-width="1.5"/></svg>`}
function cfOpenUI(B){const sw=el("div","cfstreet");sw.innerHTML=cfStreetSVG();const wk=el("div","cfwalkL");wk.id="cfWalk";sw.append(wk);sw.id="cfStreet";B.append(sw);
  const top=el("div","cftop");top.id="cfTop";B.append(top);const q=el("div","cfq");q.id="cfQ";B.append(q);const say=el("div");say.id="cfMsg";B.append(say);const st=el("div","cfst");st.id="cfSt";B.append(st);
  const cl=el("button","cfbtn sub","🔒 今日はここで閉店する");cl.type="button";cl.style.cssText="width:100%;margin-top:10px;background:transparent;color:#f3c5a8;border-color:#7a5a4a";cl.onclick=()=>{if(CF.cur)cfAbort();CF.lost+=CF.q.length;CF.t=480;CF.q=[];CF.coming=0;cfFinish()};B.append(cl);
  CF.lastSky=-1;cfDrawTop();cfDrawQ();cfDrawSt()}
function cfClock(){const m=Math.floor(CF.t),h=10+Math.floor(m/60);return `${h}:${String(m%60).padStart(2,"0")}`}
function cfDrawTop(){const T=$("cfTop");if(!T)return;cfHud();T.innerHTML=`<span class="clk">🕙 ${CF.t>=480?"18:00 閉店":cfClock()}</span><span class="sp"></span><span class="pill">売上 ${cfYen(CF.sales+CF.tips)}</span><span class="pill">人気 ${cfData().rep.toFixed(1)}</span>`;
  const hb=Math.floor(CF.t/60);if(hb!==CF.lastSky){CF.lastSky=hb;const s=$("cfStreet");if(s){const w=$("cfWalk");s.querySelector("svg").outerHTML=cfStreetSVG()}}
  const M=$("cfMsg");if(M&&M.dataset.t!==CF.msg){M.dataset.t=CF.msg;M.innerHTML="";M.append(cfSay(CF.msg))}}
function cfDrawQ(){const Q=$("cfQ");if(!Q)return;Q.innerHTML="";const M=cfMenu();if(!CF.q.length){Q.append(el("div","cfempty",CF.t>=480?"本日の受付は終了しました":"お客さん待ち…　道を通る人が入ってきてくれるのを待とう"));return}
  CF.q.forEach(g=>{const m=M[g.d]||CF_BASE.drip,c=el("div","cfg"+(CF.cur&&CF.cur.g===g?" on":"")+(g.vip?" vip":""));const r=g.pat/g.pmax;c.innerHTML=`<div class="ic">${g.ic}</div><div>${escH(g.n)}</div><div class="od">${m.ic}${escH(m.n)}</div><div class="pt"><i class="${r<.25?"d":r<.5?"w":""}" style="width:${Math.max(0,r*100)}%"></i></div>`;c.onclick=()=>cfTake(g);Q.append(c)})}
function cfTake(g){if(CF.cur){if(CF.cur.g!==g)toast("いま作ってる注文を先に仕上げよう");return}const c=cfData(),m=cfMenu()[g.d];if(!m)return;
  if(!cfCan(m)){const s=c.stock;const miss=s.cup<1?"カップ":cfBeanG()<m.bean?"コーヒー豆（"+CF_BEANS[c.useBean].n+"）":"牛乳";CF.msg=`${miss}が足りないよ……${g.n}にはお詫びして帰ってもらおう`;CF.q=CF.q.filter(x=>x!==g);CF.lost++;c.rep=Math.max(1,c.rep-.05);cfDrawTop();cfDrawQ();return}
  const s=c.stock,bp=CF_BEANS[c.useBean].p/1000;c.beans[c.useBean]-=m.bean;s.milk-=m.milk;s.cup-=1;const fl=m.fl?CF_FL[m.fl].cost:0;CF.cogs+=m.bean*bp+m.milk*.23+16+fl;
  CF.cur={g,m,bean:c.useBean,steps:m.steps(),i:0,sc:[]};CF.msg=`${g.ic}「${m.n}をひとつ。${g.say}」`;cfDrawTop();cfDrawQ();cfDrawSt()}
function cfAbort(){if(cfStepT){cancelAnimationFrame(cfStepT);cfStepT=null}CF.cur=null;cfDrawSt()}
function cfDrawSt(){const S=$("cfSt");if(!S)return;S.innerHTML="";if(cfStepT){cancelAnimationFrame(cfStepT);cfStepT=null}
  const o=CF.cur;if(!o){S.innerHTML=`<div class="cfidle">${CF.q.length?"👆 お客さんをタップして<br>注文を受けよう":"☕ カウンターはひと休み<br><small>次のお客さんを待ってるよ</small>"}</div>`;return}
  const m=o.m,st=o.steps[o.i],c=cfData(),mach=st.mach&&c.upg.machine?1.5:0,goal=st.goal?[st.goal[0]-mach,st.goal[1]+mach]:[0,0];
  const hd=el("div","hd");hd.innerHTML=`<span>${m.ic} ${escH(m.n)}</span><small>${o.i+1} / ${o.steps.length}</small>`;S.append(hd);
  const sp=el("div","stp");o.steps.forEach((_,i)=>sp.append(el("i",i<o.i?"d":i===o.i?"c":"")));S.append(sp);
  S.append(el("b",null,`${"①②③④⑤⑥⑦⑧"[o.i]} ${st.t}`));S.append(el("div","rhint",st.tip));
  const done=v=>{if(cfStepT){cancelAnimationFrame(cfStepT);cfStepT=null}let sc;if(st.k==="choice"){sc=v===st.ok?1:(Math.abs(v-st.ok)===1&&st.opts.length>2?.5:0)}else{const d=v<goal[0]?goal[0]-v:v>goal[1]?v-goal[1]:0;sc=Math.max(0,1-d/st.tol)}
    const lab=sc>=.95?["g","◎ ぴったり！"]:sc>=.6?["m","○ おしい！"]:["b","△ うーん…"];o.sc.push(sc);S.querySelectorAll("button").forEach(b=>b.disabled=true);S.append(el("div","cfres "+lab[0],lab[1]+(st.k!=="choice"?`（${v.toFixed(st.dec)}${st.u}）`:"")));
    setTimeout(()=>{if(CF.cur!==o)return;o.i++;if(o.i>=o.steps.length)cfServe();else cfDrawSt()},750)};
  if(st.k==="choice"){const g=el("div","cfopts");st.opts.forEach((t,i)=>{const b=el("button",null,t);b.type="button";b.onclick=()=>done(i);g.append(b)});S.append(g);return}
  const val=el("div","cfval"),sub=el("div","rhint"),bar=el("div","cfbar"),gz=el("div","gz"),fl=el("div","fl"),mk=el("div","mk");gz.style.left=goal[0]/st.max*100+"%";gz.style.width=(goal[1]-goal[0])/st.max*100+"%";bar.append(gz,fl,mk);S.append(val,bar);if(st.sub)S.append(sub);
  let v=st.from||0;const show=()=>{val.innerHTML=`${v.toFixed(st.dec)}<small>${st.u}</small>`;const p=Math.min(100,v/st.max*100);fl.style.width=p+"%";mk.style.left=p+"%";if(st.sub)sub.textContent=st.sub(v)};show();
  const rate=st.rate*(st.u==="g"&&c.upg.grinder?.6:1);
  if(st.k==="hold"){const b=el("button","cfhold",st.btn);b.type="button";let on=false,last=0,fin=false;
    const stop=e=>{if(e&&e.cancelable)e.preventDefault();if(!on)return;on=false;b.classList.remove("on");if(v>(st.from||0)&&!fin){fin=true;done(v)}};
    const loop=ts=>{if(!on)return;if(last)v+=rate*(ts-last)/1000;last=ts;if(v>=st.max){v=st.max;show();stop();return}show();cfStepT=requestAnimationFrame(loop)};
    const start=e=>{if(e.cancelable)e.preventDefault();if(fin||on)return;on=true;last=0;b.classList.add("on");try{b.setPointerCapture(e.pointerId)}catch(_){}cfStepT=requestAnimationFrame(loop)};
    b.addEventListener("pointerdown",start);["pointerup","pointercancel","lostpointercapture"].forEach(ev=>b.addEventListener(ev,stop));b.addEventListener("contextmenu",e=>e.preventDefault());S.append(b);return}
  if(st.k==="osc"){const b=el("button","cfhold",st.btn);b.type="button";let t0=0;const loop=ts=>{if(!t0)t0=ts;const ph=((ts-t0)/1000)/st.per;v=st.max*(.5-.5*Math.cos(ph*2*Math.PI));show();cfStepT=requestAnimationFrame(loop)};cfStepT=requestAnimationFrame(loop);b.onclick=()=>done(v);S.append(b);return}
  if(st.k==="stop"){const b=el("button","cfhold",st.start);b.type="button";let run=false,last=0;const loop=ts=>{if(last)v+=st.rate*(ts-last)/1000;last=ts;if(v>=st.max){v=st.max;show();done(v);return}show();cfStepT=requestAnimationFrame(loop)};
    b.onclick=()=>{if(!run){run=true;b.textContent=st.btn;cfStepT=requestAnimationFrame(loop)}else done(v)};S.append(b)}}
function cfTaste(o){const q=o.sc.reduce((a,b)=>a+b,0)/o.sc.length,B=CF_BEANS[o.bean],cl=CF_BASE[c_baseOf(o.m)].c,fit=cl==="d"||cl==="i"?B.fit.d:cl==="e"?B.fit.e:B.fit.m;let t=.12+q*.76+fit;if(o.m.cust)t+=(o.m.ap-.5)*.2;return {q,t:Math.max(0,Math.min(1,t))}}
const CF_RV={5:["{d}、香りが最高でした。また来ます！","{b}の{d}、今まで飲んだ中で一番かも。","手際がよくて、味も完璧。通いたいお店です。","一杯ずつ丁寧に淹れてくれていて感動しました。"],4:["{d}おいしかったです。落ち着ける雰囲気。","丁寧に淹れてくれてるのが伝わる味。","{d}のバランスがよかった。また寄ります。","窓際の席が気持ちよかった。{d}もおいしい。"],3:["{d}はふつうにおいしい。値段相応かな。","可もなく不可もなく。雰囲気は好き。","{d}、もう少しコクがあるとうれしいかも。"],2:["{d}が少し薄かった…","ちょっと待ったうえに、味もいまひとつでした。","{d}がぬるかったです。"],1:["{d}が苦すぎて飲めなかった…","正直、もう一度は行かないかな…"]};
function cfAddRev(g,s,t){const c=cfData();c.reviews.unshift({ic:g.ic,n:g.n,s,t,d:c.day});c.reviews=c.reviews.slice(0,30);c.rep=Math.max(1,Math.min(5,c.rep+(s-c.rep)*.08));CF.revs=(CF.revs||0)+1}
function cfServe(){const o=CF.cur,g=o.g,m=o.m,c=cfData(),{q,t}=cfTaste(o),stars=t>=.8?3:t>=.55?2:1;
  const tip=(stars===3?Math.round(m.p*.15/10)*10:0)+(g.vip?300:0);CF.sales+=m.p;CF.tips+=tip;CF.served++;CF.stars.push(stars);CF.taste.push(t);c.rep=Math.max(1,Math.min(5,c.rep+(stars-2)*.015));
  CF.q=CF.q.filter(x=>x!==g);CF.cur=null;
  let rs=Math.round(1+t*4);if(g.pat/g.pmax<.3)rs--;const base=CF_BASE[c_baseOf(m)];if(m.cust&&m.p-base.p>=150&&t<.7)rs--;rs=Math.max(1,Math.min(5,rs));
  if(g.vip||Math.random()<.4){let tx=rnd(CF_RV[rs]).replace(/\{d\}/g,m.n).replace(/\{b\}/g,CF_BEANS[o.bean].n);if(g.snob&&rs>=4&&o.bean!=="house")tx=`${CF_BEANS[o.bean].n}を使ってるのがわかる。豆の個性がちゃんと出てる。`;if(m.cust&&rs>=4)tx=`新作の${m.n}、また飲みたい！ `+tx;if(g.pat/g.pmax<.3)tx="少し待ったけど、"+tx;if(g.vip)tx=rs>=4?"Claudeのお店、思ってた以上に本格的でびっくり！":"来られてうれしかった。また来るね。";cfAddRev(g,rs,tx)}
  const say=g.vip?(stars===3?"すごい、プロの味だね！ Claudeに自慢しなきゃ":"ありがとう！ また来るね"):stars===3?rnd(["おいしい！ また来ます","香りがすごくいい……","ここのが一番だな"]):stars===2?rnd(["ありがとう、いただきます","ふつうにおいしいよ"]):rnd(["うーん、ちょっと薄いかな…","……次に期待します"]);
  CF.msg=`${g.ic}「${say}」${tip?`　チップ ${cfYen(tip)}！`:""}`;const S=$("cfSt");if(S){S.innerHTML=`<div class="cfcup">${m.ic}</div><div class="cfres ${stars===3?"g":stars===2?"m":"b"}">${"★".repeat(stars)}${"☆".repeat(3-stars)}　${cfYen(m.p+tip)}</div><div class="rhint" style="text-align:center">淹れ方 ${Math.round(q*100)}点 ・ 豆との相性 ${t-(.12+q*.76)>=.08?"◎":t-(.12+q*.76)>=.02?"○":"ふつう"}<br>${stars===3?"完璧な一杯だったね！":stars===2?"いい感じ。もう少しで完璧だよ":"次はタイミングを意識してみよう"}</div>`}
  cfDrawTop();cfDrawQ();setTimeout(()=>{if(!CF.cur&&CF.ph==="open")cfDrawSt()},1400)}
function cfFinish(){cfPause();if(cfStepT){cancelAnimationFrame(cfStepT);cfStepT=null}const c=cfData(),rev=CF.sales+CF.tips,gross=rev-CF.cogs,exp=CF_EXP.map(x=>[x[0],x[1]]);if(c.devExp)exp.push(["メニュー開発費",c.devExp]);const expT=exp.reduce((a,x)=>a+x[1],0),op=gross-expT;
  c.yen+=rev-CF_EXP.reduce((a,x)=>a+x[1],0);c.ledger.sales+=rev;c.ledger.cogs+=CF.cogs;c.ledger.exp+=expT;c.ledger.days++;c.hist=c.hist||[];c.devExp=0;
  const avg=CF.stars.length?CF.stars.reduce((a,b)=>a+b,0)/CF.stars.length:0,newMenu=Object.values(CF_BASE).filter(m=>m.day===c.day+1).map(m=>m.n),newBean=Object.values(CF_BEANS).filter(b=>b.day===c.day+1).map(b=>b.n);
  let bonus=0;const today=dayOf(Date.now());if(c.bonus!==today&&CF.served>0){bonus=Math.min(30,CF.served*2+(avg>=2.5?5:0));c.bonus=today}
  c.hist.unshift({d:c.day,n:CF.served,rev,gross,op,rep:c.rep});c.hist=c.hist.slice(0,30);CF.rep={day:c.day,rev,sales:CF.sales,tips:CF.tips,cogs:CF.cogs,gross,exp,expT,op,avg,bonus,newMenu,newBean,dRep:c.rep-CF.rep0,served:CF.served,lost:CF.lost,passed:CF.passed,walkIn:CF.walkIn,revs:c.reviews.slice(0,Math.min(CF.revs||0,3))};c.day++;CF.ph="report";CF.seen=false;saveEcon();
  if(bonus&&typeof earn==="function")earn(bonus,10+CF.served,"喫茶店を営業した");cfRender()}
function cfReport(B){const r=CF.rep;CF.seen=true;const pct=r.rev?Math.round(r.gross/r.rev*100):0;
  const cd=el("div","cfcard");cd.innerHTML=`<h4>📒 ${r.day}日目の日報</h4>
  <table class="cfrep" style="width:100%"><tr><td>お店の前を通った人</td><td>${r.passed+r.walkIn}人</td></tr><tr><td>入ってくれた人</td><td>${r.walkIn}人（${r.passed+r.walkIn?Math.round(r.walkIn/(r.passed+r.walkIn)*100):0}%）</td></tr><tr><td>提供できた杯数</td><td>${r.served}杯${r.lost?`（帰っちゃった ${r.lost}人）`:""}</td></tr></table></div>`;B.append(cd);
  const pl=el("div","cfcard");pl.innerHTML=`<h4>💴 損益（P/L）</h4><table class="cfrep" style="width:100%">
  <tr><td>売上高</td><td>${cfYen(r.rev)}</td></tr><tr><td class="ind">うちチップ</td><td>${cfYen(r.tips)}</td></tr>
  <tr><td>売上原価（豆・牛乳・カップ・シロップ）</td><td class="cfneg">${cfYen(-r.cogs)}</td></tr>
  <tr class="sum"><td>粗利（${pct}%）</td><td>${cfYen(r.gross)}</td></tr>
  ${r.exp.map(x=>`<tr><td>${x[0]}</td><td class="cfneg">${cfYen(-x[1])}</td></tr>`).join("")}
  <tr class="tot"><td>営業利益</td><td class="${r.op<0?"cfneg":"cfpos"}">${cfYen(r.op)}</td></tr></table>`;B.append(pl);
  const ev=el("div","cfcard");ev.innerHTML=`<h4>⭐ 評判</h4><table class="cfrep" style="width:100%"><tr><td>平均の出来</td><td>${r.avg?r.avg.toFixed(1)+" / 3":"-"}</td></tr><tr><td>人気度</td><td style="color:#E8A33D">${cfData().rep.toFixed(2)}（${r.dRep>=0?"+":""}${r.dRep.toFixed(2)}）</td></tr></table>`;r.revs.forEach(x=>ev.append(cfRevEl(x)));B.append(ev);
  B.append(cfSay(r.op>0?(r.avg>=2.5?"営業利益も黒字で、味の評判もばっちり！ 店長さんすごいよ":"黒字だね！ おつかれさま。明日はもっとおいしく淹れようね"):r.served?(r.gross>0?"粗利は出てるけど、経費までは届かなかったね。お客さんを増やすか、単価を上げてみよう":"今日は赤字……原価の高い豆は、そのぶん値段や味で回収しないとね"):"今日はお客さんに出せなかったね……在庫をチェックしてみよう"));
  if(r.newMenu.length)B.append(el("div","cfcard",`🆕 明日から新メニュー「${r.newMenu.join("・")}」が出せるようになるよ！`));
  if(r.newBean.length)B.append(el("div","cfcard",`🫘 明日から「${r.newBean.join("・")}」の豆が仕入れられるよ！`));
  if(r.bonus)B.append(el("div","cfcard",`🎁 今日の営業ボーナス：ADHのコーヒー豆 ☕+${r.bonus}`));
  const b=el("button","cfbtn big","🌙 次の日の準備へ");b.type="button";b.onclick=()=>{CF={ph:"prep",tab:"home"};cfRender()};B.append(b)}
$("cafeClose").onclick=closeCafe;$("cafeBtn").onclick=e=>{e.stopPropagation();openCafe()};["pointerdown","pointerup"].forEach(ev=>$("cafeBtn").addEventListener(ev,e=>e.stopPropagation()));
window.__cafe=()=>CF;

