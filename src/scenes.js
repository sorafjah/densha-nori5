// ── 場面（1000×520 が必ず見える範囲。背景はその外まで描いてある） ──
const svg=(inner,label='',vb='0 0 1000 520')=>`<svg class="art" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" role="${/data-act/.test(inner)?'group':'img'}" aria-label="${esc(label)}">${inner}</svg>`;
const hall=()=>ext(-1500,1900,C.wall)+ext(-1500,1470,'#e7ebe6')+ext(400,1600,C.floor)+ext(400,8,C.floorD)+Array.from({length:27},(_,i)=>`<path d="M${-1600+i*150} 408L${-3300+i*280} 2000" stroke="${C.floorD}" stroke-width="3"/>`).join('')+ext(490,3,C.floorD)+ext(640,4,C.floorD);
const sign=(x,y,w,h,f=C.ink)=>`<path d="M${x+40} ${y}V-900M${x+w-40} ${y}V-900" stroke="${C.metalD}" stroke-width="7"/>`+rect(x,y,w,h,f,10);
const num=(n,x,y,r,f='#fff',t=C.ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/><text x="${x}" y="${y+r*.5}" font-size="${r*1.45}" font-weight="700" text-anchor="middle" fill="${t}">${n}</text>`;
// 路線図。rows: 'fare' で運賃、'stops' で止まる駅
function lineMap({dest,here=HERE,mode='',H={},x0=0,y0=0,title='こもれび線 路線図'}={}){
  const X=i=>92+i*136,stops=mode==='stops',y=stops?218:238;let g=rect(20,14,960,492,'#fff',18)+rect(20,14,960,74,C.ink,18)+rect(20,60,960,28,C.ink)+tx(title,500,72,34,{fill:'#fff'});
  if(stops){
    const row=(yy,k,col)=>rect(X(0),yy-8,816,16,col,8)+ST.map((s,i)=>stopsAt(k,i)?`<circle cx="${X(i)}" cy="${yy}" r="20" fill="#fff" stroke="${col}" stroke-width="9"/>`:`<path d="M${X(i)-9} ${yy-26}h18" stroke="${col}" stroke-width="0"/>`).join('');
    ST.forEach((s,i)=>{const d=i===dest,h=i===here;if(d||h)g+=rect(X(i)-62,112,124,370,d?'#fff0bf':'#e6eef8',14);g+=tx(s,X(i),170,29,{max:122})});
    g+=row(262,'local',C.ink)+row(392,'rapid',C.line)+tx(KIND.local,36,224,24,{anchor:'start'})+tx(KIND.rapid,36,354,24,{anchor:'start',fill:'#b23c16'});
    RAPID.length&&ST.forEach((s,i)=>{if(!stopsAt('rapid',i))g+=tx('通過',X(i),432,22,{fill:'#5a6478'})});
    if(dest!=null)g+=tx('行き先',X(dest),470,24,{fill:C.yelD});g+=tx('いまの駅',X(here),470,24,{max:116});return g}
  g+=rect(X(0),y-9,816,18,C.line,9);
  ST.forEach((s,i)=>{const h=i===here,d=i===dest;let a=rect(X(i)-64,116,128,h||mode==='fare'?264:200,d?'#fff0bf':h?'#e6eef8':'transparent',14)+`<circle cx="${X(i)}" cy="${y}" r="25" fill="${h?C.ink:'#fff'}" stroke="${h?C.ink:C.line}" stroke-width="9"/><text x="${X(i)}" y="${y+10}" font-size="28" font-weight="700" text-anchor="middle" fill="${h?'#fff':C.ink}">${i+1}</text>`+tx(s,X(i),176,30,{max:124});
    if(h)a+=tx('いまの駅',X(i),y+72,28,{max:120});else if(mode==='fare')a+=rect(X(i)-52,y+36,104,58,'#fff',10,`stroke="${C.ink}" stroke-width="3"`)+tx(`${fareTo(i)}`,X(i),y+77,34);
    g+=H['s'+i]?hot('s'+i,X(i)-64,116,128,mode==='fare'?230:190,a,s,{...H['s'+i],up:1}):a});
  g+=`<path d="M300 424H70m26-22l-28 22 28 22" fill="none" stroke="${C.gray}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`+tx('ことり台方面',314,436,30,{anchor:'start'})+`<path d="M700 470H930m-26-22l28 22-28 22" fill="none" stroke="${C.gray}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`+tx('しずく浜方面',686,482,30,{anchor:'end'});
  if(mode==='fare')g+=tx('数字は、おとなの運賃（円）',960,410,23,{anchor:'end'});
  return g}
const sMap=o=>svg(hall()+lineMap(o),(o&&o.title)||'こもれび線の路線図');
// お金と切符
const coin=(v,x,y,r=34)=>{const f={500:['#e3c25a','#a07a1c'],100:['#d5dbe1','#808c99'],50:['#d5dbe1','#808c99'],10:['#cf8a56','#8a4f22']}[v];return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${f[0]}" stroke="${f[1]}" stroke-width="4"/><circle r="${r-8}" fill="none" stroke="${f[1]}" stroke-width="1.500"/>${v===50?`<circle cy="${-r*.35}" r="6" fill="${C.wall}" stroke="${f[1]}" stroke-width="2"/>`:''}<text y="${v===50?20:9}" font-size="25" font-weight="700" text-anchor="middle" fill="${C.ink}">${v}</text></g>`};
const bill=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${rect(-62,-32,124,64,'#d9e4ee',5,`stroke="#5d7897" stroke-width="4"`)}${rect(-50,-21,100,42,'none',3,'stroke="#8ea6bf" stroke-width="2"')}<text y="11" font-size="31" font-weight="700" text-anchor="middle" fill="${C.ink}">1000</text></g>`;
const ticket=(dest,x,y,s=1,id='',here=HERE)=>`<g ${id?`id="${id}"`:''} transform="translate(${x} ${y}) scale(${s})"><rect x="-66" y="-38" width="132" height="76" rx="5" fill="#ffe3cf" stroke="#b3552c" stroke-width="3"/>${tx('こだま池から',0,-13,16,{max:120})}${tx(fareTo(dest,here)+'円',0,27,25)}</g>`;
const card=(x,y,s=1,id='')=>`<g ${id?`id="${id}"`:''} transform="translate(${x} ${y}) scale(${s})"><rect x="-78" y="-48" width="156" height="96" rx="12" fill="#2f8c86" stroke="#17264a" stroke-width="3"/><path d="M-78 18Q-10-26 78 6V36Q78 48 66 48H-66Q-78 48-78 36Z" fill="#7cc7b4"/><text x="-62" y="-14" font-size="23" font-weight="700" fill="#fff">ICカード</text><path d="M40-30q12 12 0 24M50-36q18 18 0 36" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
const pbtn=(x,y,w,h,t,f='#fff',c=C.ink)=>rect(x,y,w,h,f,12,`stroke="${C.ink}" stroke-width="3"`)+tx(t,x+w/2,y+h/2+15,34,{fill:c,max:w-14});
// 券売機。st:{ph:'pick|pay|out', fare, paid, dest, ic, bal, H}
const WALLET=[['b1000',1000],['c500',500],['c100a',100],['c100b',100],['c50',50],['c10a',10],['c10b',10]];
function machine(st){const H=st.H||{},scr=[];const hh=(id,x,y,w,h,inner,l)=>H[id]?hot(id,x,y,w,h,inner,l,{...H[id],up:0}):inner;
  let g=hall()+rect(40,-700,920,1090,'#e9edf0',0)+rect(40,-700,920,1090,'none',0,`stroke="${C.metalD}" stroke-width="5"`)+rect(70,14,560,350,'#0f2546',16)+rect(82,26,536,326,'#f7fbff',8);
  const T=(s,y,z=32,o)=>scr.push(tx(s,350,y,z,{max:510,...o}));
  if(st.ic){
    if(st.ph==='card'){T('カードを置いてね',120,38);T('残高を見たり、チャージしたりできます',190,27)}
    else if(st.ph==='bal'){T('いまの残高',76,28);T(`${st.bal}円`,160,52);[1000,2000].forEach((v,i)=>scr.push(hh('m'+v,112+i*246,208,226,84,pbtn(112+i*246,208,226,84,v+'円'),v+'円チャージする')));T('チャージする金額',330,28)}
    else if(st.ph==='pay'){T(`${st.amt}円チャージ`,120,40);T('お金を入れてね',200,34);T(`入れたお金 ${st.paid}円`,280,32)}
    else{T('チャージできました',110,38);T(`残高 ${st.bal}円`,200,54);T('カードを取ってね',290,32)}
  }else{
    if(st.ph==='pick'){scr.push(rect(110,34,226,50,C.ink,10)+tx('おとな',223,70,30,{fill:'#fff'})+rect(364,34,226,50,'#fff',10,`stroke="${C.gray}" stroke-width="3"`)+tx('こども',477,70,30,{fill:C.gray}));
      [170,210,240].forEach((v,i)=>scr.push(hh('f'+v,104+i*166,156,152,104,pbtn(104+i*166,156,152,104,v+'円'),v+'円のきっぷ')));T('きっぷの金額をおしてね',328,30)}
    else if(st.ph==='pay'){T(`${st.fare}円のきっぷ`,110,42);T(`入れたお金 ${st.paid}円`,206,44);T(st.paid<st.fare?`あと ${st.fare-st.paid}円`:'',290,36)}
    else{T('ありがとうございます',100,34);T('きっぷとおつりを',190,38);T('取ってね',256,38)}
  }
  g+=scr.join('');
  // お金・カードの入れるところ
  g+=rect(660,20,270,150,'#d3dae0',14)+tx('お札',795,66,28)+rect(700,84,190,18,C.dark,6)+tx('お金を入れるところ',795,146,24,{max:240})+rect(660,186,270,80,'#d3dae0',14)+tx('硬貨',735,238,28)+rect(840,200,14,52,C.dark,6);
  g+=st.ic?hh('slot',660,280,270,104,rect(660,280,270,104,'#2b4c86',14)+tx('カードを置くところ',795,322,25,{fill:'#fff',max:250})+rect(716,336,158,40,'#8db6e8',10),'カードを置くところ'):rect(660,280,270,104,'#d3dae0',14)+tx('きっぷ・おつり',795,322,25,{max:250})+rect(690,334,210,42,C.dark,10);
  // 手もと
  g+=rect(-1600,390,4200,1200,'#8fa3b8')+rect(-1600,390,4200,10,'#6f859c');
  if(st.ph==='pay'){let x=130;g+=WALLET.filter(([id])=>!(st.used||[]).includes(id)).map(([id,v])=>{const w=v===1000?140:88,cx=x+w/2;x+=w+18;return hh(id,cx-w/2,412,w,92,v===1000?bill(cx,458,1.080):coin(v,cx,458,38),v+'円')}).join('')}
  if(st.ic&&st.ph==='card')g+=hh('card',398,404,204,112,card(500,460,1.080),'ICカード');
  if(st.ic&&st.ph!=='card')g+=st.ph==='out'?hh('card',700,276,190,112,card(795,336,.9),'ICカード'):card(795,352,.72);
  if(!st.ic&&st.ph==='out')g+=hh('take',684,322,222,76,ticket(st.dest,750,356,.74)+(st.paid>st.fare?coin(st.paid-st.fare>=100?100:10,846,356,21):''),'きっぷとおつり');
  return svg(g,st.ic?'ICカードにお金を入れる機械':'きっぷの券売機')}
// 改札（正面）
function gates({exit,H={},who=true,flap}={}){let g=hall()+sign(250,14,500,84,exit?C.yel:C.ink)+tx(exit?'出口 改札口':'改札口',500,80,38,{fill:exit?C.ink:'#fff'});
  g+=rect(796,120,900,300,'#dfe7ec')+rect(812,150,176,150,C.glass,6)+rect(796,300,900,120,'#5b7089')+`<svg x="812" y="150" width="176" height="150" viewBox="812 150 176 150">${move(912,352,1.06,folk('staff'))}</svg>`+rect(858,304,136,62,C.ink,8)+tx('駅員さん',926,350,27,{fill:'#fff',max:122});
  const cab=(x,ln)=>rect(x,250,56,190,C.metal,10)+rect(x,250,56,26,C.metalD,10)+rect(x+6,430,44,10,C.dark);
  const L=[{id:'g0',x:86,no:1},{id:'g1',x:322},{id:'g2',x:558,ic:1}];
  L.forEach(l=>{const x=l.x;const mk=l.no?`<circle cx="${x+28}" cy="330" r="22" fill="${C.red}"/>${rect(x+14,325,28,10,'#fff')}`:rect(x+6,308,44,44,C.blue,8)+`<path d="M${x+28} 344V318m-11 11l11-12 11 12" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const body=`<path d="M${x+56} 440H${x+180}L${x+196} 520H${x+40}Z" fill="${l.no?'#d9b3aa':l.ic?'#9cc3e6':'#e2dfd4'}"/>`+rect(x+58,336,l.no?120:16,40,'#e8a13a',6)+(l.no?'':rect(x+162,336,16,40,'#e8a13a',6))+cab(x)+mk+
      (l.no?tx('入れません',x+118,428,25,{max:116,fill:C.red}):tx(l.ic?'IC専用':'きっぷ・IC',x+118,428,25,{max:116}))+(l.no?'':`<ellipse cx="${x+28}" cy="262" rx="19" ry="8" fill="#5cc3ff"/>`);
    g+=H[l.id]?hot(l.id,x-6,238,196,270,body,l.no?'通れない改札機':l.ic?'IC専用の改札機':'きっぷもICカードも使える改札機',H[l.id]):body});
  return svg(g+cab(794)+ext(520,0,'none'),exit?'出口の改札':'入口の改札')}
// 改札機を近くで見たところ。ph: ready / done / take
function gateTop({pay,ph='ready',exit,dest,bal,msg,low,H={}}){const hh=(id,x,y,w,h,inner,l)=>H[id]?hot(id,x,y,w,h,inner,l,H[id]):inner,tk=pay==='ticket';
  const say=msg||(ph==='ready'?(tk?'きっぷを入れてね':'ICカードをタッチしてね'):tk?(exit?'ありがとうございました':'きっぷを取ってね'):low?'残高がたりません':`残高 ${bal}円`);
  let g=ext(-1500,3500,C.floor)+Array.from({length:14},(_,i)=>rect(-1600+i*300,-1500,4,3500,C.floorD)).join('')+rect(-1600,110,4200,14,C.floorD)+
    rect(50,150,900,236,C.metal,40)+rect(50,150,900,236,'none',40,`stroke="${C.metalD}" stroke-width="6"`)+rect(390,184,350,166,'#0f2546',16)+tx(say,565,284,38,{fill:low?'#ffd0c4':'#fff',max:322});
  g+=`<g fill="${low?C.red:C.green}">${low?`<path d="M900 20h60v24h-60z"/>`:`<path d="M180 62H760V44L820 76 760 108V90H180Z"/>`}</g>`+(low?rect(930,60,24,90,'#e8a13a',8)+tx('ドアが閉まった',760,96,34,{fill:C.red}):tx('進む向き',330,38,28));
  const slot=rect(82,206,126,126,'#c6d0d8',12)+rect(98,262,94,16,C.dark,6)+tx('きっぷ',145,250,26)+`<path d="M145 300l12 14h-24Z" fill="${C.line}"/>`;
  const read=`<circle cx="296" cy="268" r="72" fill="${tk?'#8ba3b5':'#1b6fd0'}"/><circle cx="296" cy="268" r="58" fill="none" stroke="#fff" stroke-width="5"/>`+tx('IC',296,264,34,{fill:'#fff'})+tx('タッチ',296,302,27,{fill:'#fff'});
  g+=hh('slot',76,196,140,146,slot,'きっぷを入れるところ')+hh('ic',220,192,152,152,read,'ICカードをタッチするところ')+(exit&&tk?rect(790,206,126,126,'#c6d0d8',12):rect(790,206,126,126,'#c6d0d8',12)+rect(806,262,94,16,C.dark,6)+tx('出るところ',853,248,22,{max:118}));
  if(tk){if(ph==='ready')g+=ticket(dest,250,462,1.05);else if(ph==='done'&&!exit)g+=hh('out',780,198,146,146,`<g class="popin">${ticket(dest,853,272,.98)}</g>`,'出てきたきっぷ');else if(ph==='take')g+=ticket(dest,680,462,1.05)}
  else g+=ph==='ready'?card(296,466,1.050):`<g class="touch">${card(296,300,1.050)}</g>`;
  return svg(g,exit?'出口の改札機':'入口の改札機')}
// のりばの案内
function signs({H={},dest}={}){let g=hall();
  [[0,30,'1','ことり台','くるみ坂・ことり台'],[1,520,'2','しずく浜','星見橋・あんず町・風見の丘・しずく浜']].forEach(([i,x,n,t,l])=>{
    let a=`<path d="M${x+30} 520L${x+90} 300H${x+360}L${x+420} 520Z" fill="#9aa3ad"/>`+Array.from({length:7},(_,k)=>{const y=310+k*k*4.200+k*4;const w=135+(y-300)*.27;return rect(x+225-w,y,w*2,8+k*2,k%2?'#c8ced4':'#dfe4e8')}).join('')+rect(x+80,232,290,70,'#59667a')+`<path d="M${x+225} 292V252m-20 18l20-20 20 20" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`+
      rect(x,30,450,190,C.ink,12)+num(n,x+66,96,44)+tx('番線',x+66,178,28,{fill:'#fff'})+tx(t+'方面',x+126,112,48,{fill:'#fff',anchor:'start',max:310})+rect(x+126,134,306,4,C.line)+tx(l,x+126,186,30,{fill:'#fff',anchor:'start',max:310});
    a=`<path d="M${x+40} 34V-900M${x+410} 34V-900" stroke="${C.metalD}" stroke-width="7"/>`+a;
    g+=H['p'+n]?hot('p'+n,x-6,28,462,486,a,`${n}番線、${t}方面`,{...H['p'+n],hy:236}):a});
  return svg(g,'のりばの案内')}
// 発車標
const TR=(dir,first)=>[{k:'rapid',t:'10時5分'},{k:'local',t:'10時8分'}].map(r=>({...r,to:dir>0?6:0}));
function board({rows,H={},late}){let g=hall()+`<path d="M120 20V-900M880 20V-900" stroke="${C.metalD}" stroke-width="8"/>`+rect(24,16,952,late?410:350,'#10141d',16)+rect(24,16,952,350,'none',16,'stroke="#59667a" stroke-width="6"');
  ['種類','時刻','行き先'].forEach((t,i)=>g+=tx(t,[170,440,760][i],70,28,{fill:'#e9edf2'}));
  rows.forEach((r,i)=>{const y=92+i*132;const a=rect(44,y,912,120,'#1c2331',10)+rect(60,y+22,226,78,r.k==='rapid'?C.line:'#fff',8)+tx(KIND[r.k],173,y+78,42,{fill:r.k==='rapid'?'#fff':C.ink,max:206})+tx(r.t,440,y+80,46,{fill:C.led,max:270})+tx(ST[r.to],770,y+80,50,{fill:C.led,max:340});
    g+=H['t'+i]?hot('t'+i,44,y,912,120,a,`${KIND[r.k]}、${r.t}、${ST[r.to]}行き`,{...H['t'+i],hx:590,hy:y+90}):a});
  if(late)g+=tx(late,500,404,34,{fill:'#ffd87a',max:900});
  else g+=rect(24,380,952,126,'#fff',14)+`<g transform="translate(70 384) scale(.86 .86)">${ST.map((s,i)=>{const X=92+i*136;return tx(s,X,46,26,{max:124,fill:H.dest===i?C.yelD:C.ink})+`<circle cx="${X}" cy="78" r="11" fill="#fff" stroke="${C.ink}" stroke-width="5"/>`+(stopsAt('rapid',i)?`<circle cx="${X}" cy="118" r="11" fill="#fff" stroke="${C.line}" stroke-width="5"/>`:'')+(H.dest===i?rect(X-62,10,124,126,'none',10,`stroke="${C.yelD}" stroke-width="4" stroke-dasharray="8 6"`):'')}).join('')}</g>`+tx(KIND.local,34,458,19,{anchor:'start'})+tx(KIND.rapid,34,493,19,{anchor:'start',fill:'#b23c16'});
  return svg(g,'電車の案内')}
// ホームと電車
const DX=[-440,60,560,1060];
function trainArt(k,to){const f=k==='rapid'?C.line:C.ink;let g=rect(-900,30,2900,315,'#e6ebef')+rect(-900,30,2900,14,C.metalD)+rect(-900,262,2900,34,C.line)+rect(-900,300,2900,8,C.ink);
  for(let x=-900;x<1900;x+=500)g+=rect(x+215,96,240,124,'#33506b',12)+rect(x+225,106,106,104,C.glass,6)+rect(x+339,106,106,104,C.glass,6);
  g+=rect(292,44,416,50,'#10141d',6)+tx(KIND[k],312,86,27,{fill:k==='rapid'?'#ff9d7a':'#fff',anchor:'start'})+tx(ST[to]+'行き',690,86,27,{fill:C.led,anchor:'end',max:230});
  // ドア（中央）
  g+=rect(420,100,160,245,'#fdf3d8')+rect(420,100,160,245,'none',0,'stroke="#8f9ba8" stroke-width="6"')+rect(436,240,30,90,'#d9cba0')+rect(534,240,30,90,'#d9cba0');
  g+=`<g id="insd"></g><g id="dl">${rect(420,100,80,245,'#cfd8df')}${rect(434,122,52,104,C.glass,8)}</g><g id="dr">${rect(500,100,80,245,'#cfd8df')}${rect(514,122,52,104,C.glass,8)}</g>`+rect(412,92,176,10,'#8f9ba8');
  for(const x of[-80,920])g+=rect(x,100,160,245,'#cfd8df')+rect(x+78,100,4,245,'#8f9ba8')+rect(x+14,122,52,104,C.glass,8)+rect(x+94,122,52,104,C.glass,8);
  return g}
function platform({k='local',to=6,H={},people='',me='',train=false,open=0,labels=true,after=''}={}){
  let g=ext(-1500,1846,C.sky)+`<g fill="#a9c9d6">${[[-300,150],[-120,210],[40,120],[210,180],[390,140],[600,220],[790,150],[960,190],[1160,160]].map(([x,h])=>rect(x,300-h,130,h,'#b3d0dc',4)).join('')}</g><path d="M-1600 300Q-900 250-300 290T500 280T1300 292T2600 270V346H-1600Z" fill="#8db889"/>`+ext(300,46,'#7d7567')+ext(312,5,'#4e4a44')+ext(330,5,'#4e4a44');
  g+=ext(-1500,1508,'#59667a')+`<g id="tr" ${train?'':'style="display:none"'}>${trainArt(k,to)}</g>`;
  g+=ext(345,1700,'#d5d2c8')+ext(345,9,'#fff')+ext(368,32,C.yel)+Array.from({length:62},(_,i)=>`<circle cx="${-880+i*46}" cy="377" r="4" fill="#d99e10"/><circle cx="${-880+i*46}" cy="391" r="4" fill="#d99e10"/>`).join('');
  // 床の目印：真ん中は降りる人、両わきに並ぶ
  if(labels)g+=`<path d="M446 408H554L578 512H422Z" fill="#f0eee6" stroke="#9a968a" stroke-width="3" stroke-dasharray="10 8"/>`+tx('降りる人',500,452,24,{max:100})+`<path d="M500 464v26m-12-11l12 13 12-13" stroke="${C.ink}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`+[330,670].map(x=>`<g transform="translate(${x} 440)" fill="${C.blue}"><rect x="-44" y="-18" width="88" height="66" rx="10" fill="#fff" stroke="${C.blue}" stroke-width="4"/><path d="M-20-6q9-5 11 4t-3 18h-10q-3-13 2-22ZM20-6q-9-5-11 4t3 18h10q3-13-2-22Z"/>${tx('並ぶ',0,42,20,{fill:C.blue})}</g>`).join('');
  g+=people;
  const spots=[['wa',200,372,'ア','黄色いブロックの上'],['wb',500,446,'イ','ドアの真ん中の前'],['wc',760,446,'ウ','ドアの横の、並ぶ印のところ']];
  if(H.wa||H.wb||H.wc)spots.forEach(([id,x,y,t,l])=>{if(!H[id])return;const px=id==='wc'?670:x;g+=hot(id,px-62,y-(id==='wa'?170:180),124,id==='wa'?200:212,`<g opacity="${H[id].ok?1:.8}">${move(px,y,.82,folk('me',{v:'b',bag:'b'}))}</g><circle cx="${px+40}" cy="${y-148}" r="26" fill="${C.ink}"/><text x="${px+40}" y="${y-137}" font-size="30" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`,l,H[id])});
  return svg(g+me+after,'駅のホーム')}
// 車内
const scenery=()=>{let g='';for(let k=0;k<3;k++)g+=`<g transform="translate(${k*1000} 0)">${[[20,90],[160,130],[330,80],[520,120],[700,95],[860,140]].map(([x,h],i)=>rect(x,250-h,86,h,['#f0c9a0','#e6d7b8','#c8d3dc'][i%3],3)+`<path d="M${x-8} ${250-h}l51-34 51 34Z" fill="${['#b86a4b','#6b7f96','#8f6f58'][i%3]}"/>`).join('')}${[110,280,450,640,820,960].map(x=>`<circle cx="${x}" cy="212" r="30" fill="#7fae78"/>${rect(x-4,226,8,30,'#7a5c40')}`).join('')}</g>`;return g};
function inside({next=3,stop=false,kind='local',to=6,open=0,me={},elder=false,ph=false,crowd=false,sit=false,H={},sleep=false,priority=true,noMe=false,oldSit=false}={}){
  let g=ext(-1500,3500,'#eceff0')+ext(432,1600,'#b9bfc7')+ext(432,7,'#98a1ab')+`<defs><clipPath id="wc">${rect(60,104,300,130,'#000',10)}${rect(640,104,300,130,'#000',10)}${rect(-560,104,540,130,'#000',10)}${rect(1020,104,540,130,'#000',10)}${rect(430,130,60,150,'#000',8)}${rect(510,130,60,150,'#000',8)}</clipPath></defs>`;
  g+=`<g id="dl2">${rect(410,96,90,336,'#d3dbe1')}</g><g id="dr2">${rect(500,96,90,336,'#d3dbe1')}</g>`;
  g+=`<g clip-path="url(#wc)">${rect(-600,90,2300,200,C.sky)}${ext(236,60,'#a9c98f')}<g id="scn">${stop?`${rect(-600,90,2600,200,'#dcd8cc')}${rect(110,140,210,64,'#fff',4,`stroke="${C.ink}" stroke-width="4"`)}${tx(ST[next],215,186,34,{max:190})}${rect(690,140,210,64,'#fff',4,`stroke="${C.ink}" stroke-width="4"`)}${tx(ST[next],795,186,34,{max:190})}`:scenery()}</g></g>`;
  g+=[[60,300],[640,300],[-560,540],[1020,540]].map(([x,w])=>rect(x,104,w,130,'none',10,'stroke="#a5b0ba" stroke-width="7"')).join('');
  if(open)g+=rect(410,96,180,336,'#f1ead6')+rect(410,240,180,70,'#dcd8cc')+ext(0,0,'none')+rect(430,150,140,54,'#fff',4,`stroke="${C.ink}" stroke-width="4"`)+tx(ST[next],500,189,29,{max:130})+rect(410,396,180,36,C.yel);
  else g+=[430,510].map(x=>rect(x,130,60,150,'none',8,'stroke="#a5b0ba" stroke-width="5"')).join('')+rect(498,96,4,336,'#97a3ae');
  g+=rect(400,88,10,344,'#a5b0ba')+rect(590,88,10,344,'#a5b0ba');
  // 案内の画面
  g+=rect(300,-6,400,92,'#10141d',10)+tx(stop?'ただいま':'つぎは',384,58,30,{fill:'#fff'})+tx(ST[next],560,64,40,{fill:C.led,max:250});
  // 座席
  const seat=(x,w,c)=>rect(x,262,w,76,c,14)+rect(x-4,330,w+8,44,c,12,'style="filter:brightness(.88)"')+rect(x+6,374,w-12,58,'#8f99a4');
  g+=seat(30,350,'#3e7a72')+seat(620,350,priority?'#d9822b':'#3e7a72')+seat(-600,600,'#3e7a72')+seat(1000,600,'#3e7a72')+(priority?rect(700,238,190,30,'#fff',5,'stroke="#d9822b" stroke-width="3"')+tx('優先席',795,262,22):'');
  const s=(w,x,o)=>move(x,344,1.02,sitter(w,o));
  g+=s('b',-90)+s('a',90)+(oldSit?s('old',225,{mood:'smile'}):sit?s('me',225,{mood:sleep?'sleep':'normal',arm:ph?'phone':'fwd'}):s('d',225,{mood:'sleep'}))+s('c',880)+s('b',1080)+s('a',1230);
  g+=ext(-28,9,'#8f99a4')+[-300,-150,130,270,730,870,1150,1300].map(x=>`<path d="M${x}-20V52" stroke="#e9e4d4" stroke-width="7"/><circle cx="${x}" cy="72" r="19" fill="none" stroke="#fff" stroke-width="9"/><circle cx="${x}" cy="72" r="19" fill="none" stroke="#a5b0ba" stroke-width="2"/>`).join('');
  if(elder)g+=put('old',350,500,1.120,{mood:'normal'});
  if(crowd)g+=put('d',690,498,1.1,{v:'b'})+put('c',345,502,1.1,{v:'b'});
  if(!sit&&!noMe)g+=put('me',me.x||500,me.y||506,1.150,{v:me.v||'b',bag:me.bag??'b',arm:me.arm||'',mood:me.mood||'normal'},'me');
  if(me.floor)g+=move((me.x||500)+96,508,1.1,rect(-34,-52,68,52,'#e2a02b',14)+rect(-20,-34,40,20,'#c4861c',6));
  if(ph)g+=`<g class="ring" transform="translate(${sit?292:572} ${sit?150:300})"><path d="M-26-20l-16-12M-30 2h-20M26-20l16-12M30 2h20" stroke="${C.line}" stroke-width="7" stroke-linecap="round"/>${rect(-17,-30,34,60,'#20242e',7)}${rect(-12,-22,24,42,'#8fd0ee',3)}</g>`;
  return svg(g,'電車の中')}
// 着いたホーム
function arrive({at=3,H={},dir=1}={}){let g=hall()+sign(290,4,420,80,'#fff')+rect(290,4,420,80,'none',10,`stroke="${C.ink}" stroke-width="5"`)+rect(290,68,420,16,C.line)+tx(ST[at],500,58,36);
  const opp=dir>0?1:2,L=[['ex',24,C.yel,C.ink,'出口・改札口','↑','出口と改札口の案内'],['pl',352,C.ink,'#fff',`${opp}番線のりば`,'←','反対の番線の案内'],['wc',680,C.blue,'#fff','お手洗い','→','お手洗いの案内']];
  L.forEach(([id,x,f,c,t,a,l],i)=>{const ar={'↑':'M0 24V-22m-20 20l20-22 20 22','←':'M24 0H-22m20-20l-22 20 22 20','→':'M-24 0H22m-20-20l22 20-22 20'}[a];
    const b=rect(x,122,296,150,f,12)+`<path d="${ar}" transform="translate(${x+148} 170)" stroke="${c}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`+tx(t,x+148,250,36,{fill:c,max:270})+rect(x+40,272,8,130,C.metalD)+rect(x+248,272,8,130,C.metalD);g+=H[id]?hot(id,x-4,116,304,300,b,l,H[id]):b});
  return svg(g+put('me',500,508,1.02,{v:'b',bag:'b'})+put('a',250,512,.98,{v:'b'})+put('b',820,512,1,{v:'b'}),'電車を降りたホーム')}
// 目的地
const DEST=[{i:1,p:'植物園',f:'#7fae78'},{i:0,p:'博物館',f:'#c9a06a'},{i:3,p:'図書館',f:'#b9785a'},{i:4,p:'映画館',f:'#8c6bb0'},{i:5,p:'体育館',f:'#5f8fc0'},{i:6,p:'水族館',f:'#3f9aa8'}];
function outside(d,extra=''){let g=ext(-1500,1900,C.sky)+`<circle cx="870" cy="70" r="44" fill="#fff" opacity=".9"/><circle cx="920" cy="84" r="34" fill="#fff" opacity=".9"/><circle cx="828" cy="88" r="30" fill="#fff" opacity=".9"/>`+ext(330,80,'#8db889')+ext(396,1600,'#d5d2c8')+ext(396,8,'#b6b2a5');
  g+=rect(40,120,380,276,'#f3f1ea')+`<path d="M16 124L230 44 444 124Z" fill="${C.line}"/>`+rect(70,134,320,76,C.ink,8)+tx(ST[d.i]+'駅',230,194,38,{fill:'#fff',max:300})+rect(140,232,180,164,'#33506b')+rect(150,242,76,154,C.glass)+rect(234,242,76,154,C.glass);
  g+=rect(560,100,390,296,d.f)+rect(540,84,430,26,'#fff')+rect(610,122,290,84,'#fff',8)+tx(d.p,755,188,44)+[590,680,830].map(x=>rect(x+(x>800?10:0),226,70,80,C.glass,4)).join('')+rect(760,250,64,146,'#33506b',4);
  return svg(g+put('me',490,500,1.1,{arm:'up',bag:'b'})+extra,'駅の外と'+d.p)}
// 駅員さんの窓口
function office({mood='smile',me=true,line=''}={}){let g=hall()+rect(90,-900,820,1300,'#dfe7ec')+rect(140,96,720,250,C.glass,10)+rect(300,6,400,78,C.ink,10)+tx('駅員さん',500,66,38,{fill:'#fff'})+move(570,440,1.75,folk('staff',{mood}))+rect(90,330,820,90,'#5b7089')+rect(76,322,848,20,'#8fa3b8',8);
  if(line)g+=`<path d="M610 150h290q18 0 18 18v80q0 18-18 18H680l-40 20 6-20h-36z" fill="#fff" stroke="${C.ink}" stroke-width="4" opacity="0"/>`;
  return svg(g+(me?put('me',300,516,1.18,{v:'b',bag:'b'}):''),'駅員さんのいる窓口')}
