/* わたしの庭：植物のデータと、仮の絵（ChatGPTの絵が届くまでの代わり）を描く。index.html と garden3d.html の両方で使う */
(function(){
// 花の色は実在する品種の色から。r: c=よくある / r=レア / s=激レア。pat: solid 単色・bi 2色（内→外）・edge 覆輪（ふち色）・eye 目（中心の色）・streak 絞り・すじ
const SP = {
  tulip:{n:"チューリップ", emo:"🌷", pts:[0,2,5,9,13,19], wi:2, price:20, life:"once", season:"秋に植えて春に咲く",
    tip:"水は土が乾いたらたっぷり。日当たりのよい場所が好き。花が終わったら種をとるか、球根を休ませる。",
    colors:[{id:"red",n:"赤",r:"c",c1:"#d4213b"},{id:"yellow",n:"黄",r:"c",c1:"#f5c518"},{id:"white",n:"白",r:"c",c1:"#f6f2e8"},{id:"pink",n:"ピンク",r:"c",c1:"#f190b5"},{id:"orange",n:"オレンジ",r:"c",c1:"#f0812a"},
      {id:"purple",n:"紫",r:"r",c1:"#6d3f9c"},{id:"rembrandt",n:"赤と黄の絞り（レンブラント咲き）",r:"r",c1:"#f5c518",c2:"#c8102e",pat:"streak"},{id:"picotee",n:"白に赤の覆輪",r:"r",c1:"#f6f2e8",c2:"#d4213b",pat:"edge"},
      {id:"black",n:"黒紫（クイーン・オブ・ナイト）",r:"s",c1:"#3a1530"},{id:"viridi",n:"白に緑のすじ（ビリディフローラ）",r:"s",c1:"#f3f1e2",c2:"#6f9a4a",pat:"streak"}]},
  rose:{n:"バラ", emo:"🌹", pts:[0,3,7,12,17,24], wi:2, price:30, life:"keep", season:"春と秋に咲く",
    tip:"根元にたっぷり水やり。咲き終わった花は早めに切ると次のつぼみが上がる。肥料が大好き。",
    colors:[{id:"red",n:"赤",r:"c",c1:"#b0102a"},{id:"pink",n:"ピンク",r:"c",c1:"#f3a3b8"},{id:"white",n:"白",r:"c",c1:"#f8f3ea"},{id:"yellow",n:"黄",r:"c",c1:"#f4d24a"},
      {id:"orange",n:"オレンジ",r:"r",c1:"#f0853a"},{id:"lavender",n:"ラベンダー",r:"r",c1:"#b79ed8"},{id:"bicolor",n:"黄に赤の覆輪",r:"r",c1:"#f4d24a",c2:"#c8203a",pat:"edge"},
      {id:"green",n:"緑（グリーンローズ）",r:"s",c1:"#b9c98c"},{id:"blue",n:"青みのラベンダー（青いバラ）",r:"s",c1:"#8f8fd8"}]},
  sunflower:{n:"ひまわり", emo:"🌻", pts:[0,2,5,9,14,20], wi:1, price:15, life:"once", season:"春にまいて夏に咲く",
    tip:"水が大好き。夏は毎日水やり。たくさん日に当てると大きくなる。咲き終わると種がたくさんとれる。",
    colors:[{id:"yellow",n:"黄",r:"c",c1:"#f5c218"},{id:"lemon",n:"レモン色",r:"r",c1:"#f2e46a"},{id:"orange",n:"オレンジ",r:"r",c1:"#ee8a1c"},{id:"red",n:"赤茶（プラドレッド）",r:"r",c1:"#8b331b"},
      {id:"ring",n:"黄に赤茶の輪",r:"s",c1:"#f5c218",c2:"#8b331b",pat:"eye"},{id:"white",n:"白（イタリアンホワイト）",r:"s",c1:"#f3eed6"}]},
  asagao:{n:"アサガオ", emo:"🌺", pts:[0,2,4,8,12,17], wi:1, price:15, life:"once", season:"春にまいて夏の朝に咲く",
    tip:"つるが伸びたら支柱に巻きつける。夏は朝か夕方に水やり。花は朝に開いて昼にしぼむ。",
    colors:[{id:"blue",n:"青",r:"c",c1:"#3b63d6"},{id:"purple",n:"紫",r:"c",c1:"#7a3db3"},{id:"pink",n:"ピンク",r:"c",c1:"#e868a8"},
      {id:"white",n:"白",r:"r",c1:"#f7f7f4"},{id:"red",n:"赤",r:"r",c1:"#d0335a"},{id:"fukurin",n:"青に白の覆輪",r:"r",c1:"#3b63d6",c2:"#f7f7f4",pat:"edge"},
      {id:"shibori",n:"白に青の絞り",r:"s",c1:"#f7f7f4",c2:"#3b63d6",pat:"streak"},{id:"danjuro",n:"茶（団十郎）",r:"s",c1:"#7a4a33"}]},
  pansy:{n:"パンジー", emo:"🌼", pts:[0,2,5,8,11,16], wi:2, price:10, life:"keep", season:"秋から春まで長く咲く",
    tip:"寒さに強い。花がらをこまめに摘むと、春までずっと咲き続ける。",
    colors:[{id:"purple",n:"紫",r:"c",c1:"#5a3a9a"},{id:"yellow",n:"黄",r:"c",c1:"#f5d03a"},{id:"white",n:"白",r:"c",c1:"#f2f0f6"},{id:"blue",n:"青",r:"c",c1:"#4863c8"},
      {id:"orange",n:"オレンジ",r:"r",c1:"#f08a2c"},{id:"red",n:"赤",r:"r",c1:"#ab2338"},{id:"blotch",n:"黄に黒いブロッチ",r:"r",c1:"#f5d03a",c2:"#2a1a2e",pat:"eye"},
      {id:"black",n:"黒（ブラックパンジー）",r:"s",c1:"#24192a"},{id:"frill",n:"紫と白の2色",r:"s",c1:"#f2f0f6",c2:"#5a3a9a",pat:"bi"}]}
};
const STAGES = ["種","芽","若葉","つぼみ","花","種がとれる"];
const RARE = {c:"よくある", r:"レア", s:"激レア"};

/* ---- 仮の絵：葉や花を水彩っぽく重ねて描く ---- */
function rnd(seed){ let s = seed>>>0 || 1; return () => (s = (s*1664525+1013904223)>>>0) / 4294967296; }
function shade(hex, k){ const n = parseInt(hex.slice(1),16); let r = n>>16, g = n>>8&255, b = n&255; r = Math.max(0,Math.min(255,r*k)); g = Math.max(0,Math.min(255,g*k)); b = Math.max(0,Math.min(255,b*k)); return `rgb(${r|0},${g|0},${b|0})`; }
function leaf(x, cx, cy, len, wid, ang, col, dry){ x.save(); x.translate(cx,cy); x.rotate(ang); const g = x.createLinearGradient(-wid,0,wid,0); g.addColorStop(0, shade(col, dry?0.85:0.75)); g.addColorStop(.5, shade(col, dry?1.05:1.15)); g.addColorStop(1, shade(col, dry?0.8:0.85));
  x.fillStyle = g; x.beginPath(); x.moveTo(0,0); x.quadraticCurveTo(wid,-len*0.45,0,-len); x.quadraticCurveTo(-wid,-len*0.45,0,0); x.fill(); x.strokeStyle = shade(col,0.6); x.globalAlpha = .45; x.lineWidth = 1; x.beginPath(); x.moveTo(0,0); x.lineTo(0,-len*0.9); x.stroke(); x.globalAlpha = 1; x.restore(); }
function stem(x, x0, y0, x1, y1, w, col){ x.strokeStyle = col; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(x0,y0); x.quadraticCurveTo((x0+x1)/2+(x1-x0)*0.3, (y0+y1)/2, x1, y1); x.stroke(); }
// 花びら1枚の塗り（模様つき）
function petalFill(x, col, r){ const c1 = col.c1, c2 = col.c2 || col.c1, p = col.pat || "solid";
  if(p==="bi"){ const g = x.createRadialGradient(0,0,r*0.1,0,0,r); g.addColorStop(0,c1); g.addColorStop(.55,c1); g.addColorStop(1,c2); return g; }
  if(p==="edge"){ const g = x.createRadialGradient(0,0,r*0.1,0,0,r); g.addColorStop(0,c1); g.addColorStop(.72,c1); g.addColorStop(.86,c2); g.addColorStop(1,c2); return g; }
  if(p==="eye"){ const g = x.createRadialGradient(0,0,0,0,0,r); g.addColorStop(0,c2); g.addColorStop(.38,c2); g.addColorStop(.5,c1); g.addColorStop(1,c1); return g; }
  const g = x.createRadialGradient(0,0,0,0,0,r); g.addColorStop(0, shade(c1,1.12)); g.addColorStop(1, shade(c1,0.86)); return g; }
function streaks(x, col, r, n){ if(col.pat!=="streak") return; x.strokeStyle = col.c2; x.globalAlpha = .75; x.lineWidth = Math.max(1.2, r*0.07); for(let i=0;i<n;i++){ const a = i/n*Math.PI*2+0.2; x.beginPath(); x.moveTo(Math.cos(a)*r*0.2, Math.sin(a)*r*0.2); x.quadraticCurveTo(Math.cos(a+0.2)*r*0.6, Math.sin(a+0.2)*r*0.6, Math.cos(a)*r*0.95, Math.sin(a)*r*0.95); x.stroke(); } x.globalAlpha = 1; }
function flower(x, sp, cx, cy, r, col, open){ x.save(); x.translate(cx,cy); const R = rnd(Math.round(cx*7+cy*13));
  if(sp==="tulip"){ x.fillStyle = petalFill(x,col,r); for(const [dx,w] of [[-0.42,0.55],[0.42,0.55],[0,0.62]]){ x.beginPath(); x.ellipse(dx*r, 0, w*r, r, 0, 0, Math.PI*2); x.fill(); }
    x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.ellipse(-0.15*r,-0.3*r,0.18*r,0.5*r,0,0,7); x.fill(); streaks(x,col,r,5); }
  else if(sp==="rose"){ for(let k=4;k>=1;k--){ const rr = r*k/4; x.fillStyle = petalFill(x,col,r); x.beginPath(); for(let i=0;i<7;i++){ const a = i/7*Math.PI*2 + k*0.7; x.ellipse(Math.cos(a)*rr*0.35, Math.sin(a)*rr*0.35, rr*0.55, rr*0.42, a, 0, Math.PI*2); } x.fill();
      x.strokeStyle = shade(col.c1,0.7); x.globalAlpha = .35; x.lineWidth = 1; x.stroke(); x.globalAlpha = 1; } }
  else if(sp==="sunflower"){ const n = 22; for(let i=0;i<n;i++){ const a = i/n*Math.PI*2; x.save(); x.rotate(a); x.fillStyle = petalFill(x,{c1:col.c1},r); x.beginPath(); x.ellipse(0,-r*0.68,r*0.15,r*0.36,0,0,7); x.fill(); x.restore(); }
    const g = x.createRadialGradient(0,0,0,0,0,r*0.45); const ring = col.pat==="eye"; g.addColorStop(0,"#3a2412"); g.addColorStop(.8,"#5a3a1a"); g.addColorStop(1, ring?col.c2:"#6a4a20"); x.fillStyle = g; x.beginPath(); x.arc(0,0,r*(ring?0.52:0.42),0,7); x.fill();
    if(ring){ x.fillStyle = "#3a2412"; x.beginPath(); x.arc(0,0,r*0.38,0,7); x.fill(); } x.fillStyle = "rgba(255,220,120,.35)"; for(let i=0;i<40;i++){ const a = R()*7, d = R()*r*0.36; x.fillRect(Math.cos(a)*d, Math.sin(a)*d, 1.5, 1.5); } }
  else if(sp==="asagao"){ const g = petalFill(x,col,r); x.fillStyle = g; x.beginPath(); x.arc(0,0,r,0,7); x.fill(); x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = r*0.08; for(let i=0;i<5;i++){ const a = i/5*Math.PI*2-Math.PI/2; x.beginPath(); x.moveTo(0,0); x.lineTo(Math.cos(a)*r*0.92, Math.sin(a)*r*0.92); x.stroke(); }
    streaks(x,col,r,9); const c = x.createRadialGradient(0,0,0,0,0,r*0.32); c.addColorStop(0,"#fffbe8"); c.addColorStop(1,"rgba(255,251,232,0)"); x.fillStyle = c; x.beginPath(); x.arc(0,0,r*0.32,0,7); x.fill(); }
  else { // pansy
    const P = [[0,-0.55,0.55,0.5],[-0.45,-0.25,0.45,0.42],[0.45,-0.25,0.45,0.42],[-0.35,0.25,0.42,0.42],[0.35,0.25,0.42,0.42]];
    P.forEach(([dx,dy,w,h],i) => { x.fillStyle = petalFill(x, i<1&&col.pat==="bi" ? {c1:col.c2} : col, r); x.beginPath(); x.ellipse(dx*r,dy*r,w*r,h*r,0,0,7); x.fill(); });
    if(col.pat!=="eye"){ x.strokeStyle = "rgba(40,20,40,.55)"; x.lineWidth = 1.2; for(let i=0;i<7;i++){ const a = Math.PI*0.15 + i/7*Math.PI*0.7; x.beginPath(); x.moveTo(0,0); x.lineTo(Math.cos(a)*r*0.4, Math.sin(a)*r*0.4); x.stroke(); } }
    x.fillStyle = "#f6d23a"; x.beginPath(); x.arc(0,0,r*0.12,0,7); x.fill(); }
  x.restore(); }
function bud(x, cx, cy, r, col){ const g = x.createLinearGradient(cx-r,cy,cx+r,cy); g.addColorStop(0,"#5f8f3a"); g.addColorStop(.5, col ? col.c1 : "#7fae4a"); g.addColorStop(1,"#5f8f3a"); x.fillStyle = g; x.beginPath(); x.ellipse(cx,cy,r*0.55,r,0,0,7); x.fill(); }
// 1株を描く。W×H のキャンバス、足元が下端の中央
function paintPlant(cv, spId, stage, col, dry, seed){ const x = cv.getContext("2d"), W = cv.width, H = cv.height, R = rnd(seed||7); x.clearRect(0,0,W,H);
  const g0 = "#6f9e3e", gD = "#a0a052", G = dry ? gD : g0, base = H-6, cx = W/2;
  // 土の盛り
  x.fillStyle = "#5a3f2a"; x.beginPath(); x.ellipse(cx, base, W*0.22, 7, 0, 0, 7); x.fill();
  if(stage===0){ x.fillStyle = "#c9a56a"; x.beginPath(); x.ellipse(cx, base-4, 5, 3.5, 0.4, 0, 7); x.fill(); return; }
  const droop = dry ? 0.35 : 0;
  if(stage===1){ stem(x, cx, base, cx, base-26, 3, G); leaf(x, cx, base-24, 20, 9, -1.1+droop, G, dry); leaf(x, cx, base-24, 20, 9, 1.1-droop, G, dry); return; }
  const sp = spId, open = stage>=4 && stage!==5, bloom = stage===4, seedy = stage===5;
  const hMax = {tulip:0.55, rose:0.6, sunflower:0.95, asagao:0.9, pansy:0.32}[sp] * H, h = hMax * (stage===2 ? 0.45 : stage===3 ? 0.8 : 1);
  if(sp==="asagao"){ x.strokeStyle = "#b5915a"; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, base); x.lineTo(cx, base-h-8); x.stroke(); }
  const tops = [];
  if(sp==="tulip"){ const n = stage>=3 ? 3 : 1; for(let i=0;i<n;i++){ const tx = cx + (i-(n-1)/2)*22 + (R()-.5)*6, ty = base - h*(0.8+R()*0.2); stem(x, cx+(i-1)*4, base, tx, ty, 3.2, G); tops.push([tx,ty]); }
    for(let i=0;i<4;i++) leaf(x, cx+(i-1.5)*6, base, h*0.55, 13, (i-1.5)*0.35 + (i<2?-droop:droop), G, dry); }
  else if(sp==="rose"){ for(let i=0;i<5;i++){ const tx = cx+(R()-.5)*W*0.5, ty = base-h*(0.55+R()*0.45); stem(x, cx+(R()-.5)*8, base, tx, ty, 3, shade(G,0.8)); if(i<(stage>=3?4:0)) tops.push([tx,ty]);
      for(let k=0;k<4;k++){ const lx = cx+(tx-cx)*(0.3+k*0.18), ly = base+(ty-base)*(0.3+k*0.18); leaf(x, lx, ly, 15, 8, (R()-.5)*2.4, G, dry); } } }
  else if(sp==="sunflower"){ const ty = base-h; stem(x, cx, base, cx+4, ty, 6, G); tops.push([cx+4, ty]); for(let k=0;k<(stage>=3?6:3);k++){ const ly = base-(k+1)*h/7; leaf(x, cx+2, ly, 34, 22, (k%2?1:-1)*(1.2-droop), G, dry); } }
  else if(sp==="asagao"){ let px = cx, py = base; for(let k=0;k<26;k++){ const nx = cx+Math.sin(k*0.9)*14, ny = base-(k+1)*h/26; stem(x, px, py, nx, ny, 2.2, G); px = nx; py = ny;
      if(k%3===1) leaf(x, nx, ny, 18, 14, (k%2?1:-1)*(1.1-droop), G, dry); if(stage>=3 && k%6===4) tops.push([nx+(k%2?16:-16), ny]); } }
  else { for(let i=0;i<9;i++) leaf(x, cx+(R()-.5)*20, base, h*0.55, 11, (R()-.5)*2.6, G, dry); for(let i=0;i<(stage>=3?5:0);i++){ const tx = cx+(R()-.5)*W*0.55, ty = base-h*(0.6+R()*0.4); stem(x, cx, base-4, tx, ty, 2, G); tops.push([tx,ty]); } }
  const fr = {tulip:W*0.085, rose:W*0.08, sunflower:W*0.2, asagao:W*0.1, pansy:W*0.085}[sp];
  for(const [tx,ty] of tops){ if(stage===3) bud(x, tx, ty, fr*0.55, null); else if(bloom) flower(x, sp, tx, ty, fr*(dry?0.8:1), col || {c1:"#ffffff"}, true);
    else if(seedy){ x.fillStyle = "#8a6a3a"; x.beginPath(); x.ellipse(tx, ty, fr*0.35, fr*0.5, 0, 0, 7); x.fill(); x.fillStyle = "#c9a56a"; x.beginPath(); x.arc(tx, ty-fr*0.2, fr*0.15, 0, 7); x.fill(); } } }
// 図鑑用の花のアイコン
function paintIcon(cv, spId, col, locked){ const x = cv.getContext("2d"), W = cv.width; x.clearRect(0,0,W,W);
  if(locked){ x.fillStyle = "#e8ddd0"; x.beginPath(); x.arc(W/2,W/2,W*0.38,0,7); x.fill(); x.fillStyle = "#b5a594"; x.font = `bold ${W*0.4}px sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("?", W/2, W/2+2); return; }
  flower(x, spId, W/2, W/2, W*(spId==="sunflower"?0.36:0.4), col, true); }
// 色を決める：よくある/レア/激レアの重み。boost は肥料などでレアが出やすくなる倍率
function rollColor(spId, boost, parent){ const s = SP[spId]; if(parent && Math.random()<0.55){ const p = s.colors.find(c=>c.id===parent); if(p) return p.id; }
  const W = {c:78, r:18*(boost||1), s:4*(boost||1)}; const pool = s.colors.map(c => [c, W[c.r]/s.colors.filter(d=>d.r===c.r).length]); let t = Math.random()*pool.reduce((a,p)=>a+p[1],0);
  for(const [c,w] of pool){ if((t-=w)<=0) return c.id; } return s.colors[0].id; }
window.MG = {SP, STAGES, RARE, paintPlant, paintIcon, rollColor, colorOf:(sp,id)=>SP[sp]&&SP[sp].colors.find(c=>c.id===id)};
})();
