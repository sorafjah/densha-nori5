// ── 画面の動き ──
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const REDUCE=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}})();
const main=$('#main'),sheet=$('#sheet'),intro=$('#intro');
let cfg=Object.assign({n:3,bal:120,door:0},store.get('cfg',{}));
let ruby=store.get('ruby',true),spk=store.get('spk',true);
let acts={},backTo=null,tick=null,alive=0;
// v:'m' は「やまと」の声（あなたと駅員さんの言葉）
const spkb=(t,v)=>`<button type="button" class="spk"${v?` data-v="${v}"`:''} data-act="spk" data-t="${esc(t)}" aria-label="読み上げ：${esc(t)}">${ic('spk')}</button>`;
// 文＋小さい読み上げボタン
const S=(t,cls='',tag='p',v)=>`<div class="ln ${cls}">${spkb(t,v)}<${tag}>${R(t)}</${tag}></div>`;
const B=(act,arg,label,cls='',icon='')=>`<button type="button" class="btn ${cls}" data-act="${act}" data-arg="${esc(String(arg??''))}">${icon?ic(icon):''}<span>${R(label)}</span></button>`;
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const done=(()=>{try{return new Set(JSON.parse(sessionStorage.getItem('nori5_done')||'[]'))}catch(e){return new Set()}})();
const markDone=k=>{done.add(k);try{sessionStorage.setItem('nori5_done',JSON.stringify([...done]))}catch(e){}};
let nowText='';
function setNow(t){nowText=t;$('#now span').innerHTML=R(t)}
function toast(t){const e=$('#toast');e.innerHTML=R(t);e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2800)}
function screen(html,{now,back,on,cls=''}){Voice.stop();alive++;tick=null;main.className=cls;main.innerHTML=html;acts=on||{};backTo=back||null;$('#back').hidden=!back;setNow(now)}
let last=0;
requestAnimationFrame(function loop(t){const dt=Math.min(last?(t-last)/1000:0,1/30);last=t;if(tick&&sheet.hidden&&intro.hidden)tick(dt);requestAnimationFrame(loop)});
// ── 絵と文の画面 ──
let T=null; // いまの練習
const strip=()=>T?`<ol class="strip" aria-label="進みぐあい">${STEPS.map((s,i)=>`<li class="${i===T.step?'on':i<T.step?'was':''}" ${i===T.step?'aria-current="step"':''}><i>${i<T.step?'<svg viewBox="0 0 24 24"><path d="M6 12l4 5 8-10"/></svg>':i+1}</i><b>${R(s)}</b></li>`).join('')}</ol>`:'';
function view({now,scene,panel,on,back,cls=''}){const keep=main.classList.contains('play')&&$('#stage')&&$('#strip')&&!!$('#strip').innerHTML===!!T;
  if(keep){Voice.stop();alive++;tick=null;acts=on||{};backTo=back||null;$('#back').hidden=!back;setNow(now);$('#strip').innerHTML=strip();$('#stage').innerHTML=scene;$('#panel').innerHTML=panel;$('#panel').className='scroll '+cls;$('#panel').scrollTop=0}
  else screen(`<div id="strip" ${T?'':'hidden'}>${strip()}</div><section id="stage">${scene}</section><section id="panel" class="scroll ${cls}">${panel}</section>`,{now,back,on,cls:'play'});
  $('#strip').hidden=!T}
const pn=(tx,bt)=>`<div class="ptx">${tx}</div>${bt?`<div class="pbt">${bt}</div>`:''}`;
const fbx=f=>f?`<div class="fb ${f[0]?'good':''}" role="status">${spkb(f[1])}<p><b>${R(f[0]?'○ いいね。':'もう一度。')}</b>${R(f[1])}</p></div>`:'';
// 絵の中から選ぶ。ids:選べるもの ok:答え why:理由
function ask({step,now,scene,text,ids,ok,why={},good,next,label='次へ',back=tripQuit}){
  if(step!=null)T.step=step;const no=new Set();let fin=null,hint=T&&T.mode==='g',fb=null;
  const draw=()=>{const H={};if(!fin)ids.forEach(i=>H[i]={here:hint&&ok.includes(i),no:no.has(i)});else H[fin]={ok:1};
    view({now:fin?'「'+label+'」をおすと、進むよ':now,scene:scene(H),back,panel:pn(S(text,'big')+fbx(fb),fin?B('next','',label,'main','next'):hint?'':B('hint','','ヒント','sub','bulb')),
      on:{hot:id=>{if(fin||!ids.includes(id))return;if(ok.includes(id)){fin=id;fb=[1,typeof good==='function'?good(id):good];SFX.good()}else{no.add(id);miss();fb=[0,why[id]||'ほかのところも、見てみてね。'];SFX.think()}draw()},hint:()=>{hint=true;hinted();SFX.tap();draw()},next:()=>next(fin)}})};draw()}
// ボタンから選ぶ。o:[文,理由] はじめが答え
function choose({step,now,scene,q,o,next,label='次へ',back=tripQuit,head='',onDone,open=false}){
  if(step!=null)T.step=step;let ord=shuffle(o.map((_,i)=>i));if(cfg.n===2)ord=ord.filter(i=>i<2);const no=new Set();let sel=null,hint=T&&T.mode==='g',first=true;
  const draw=()=>{const fin=sel===0;view({now:fin?'「'+label+'」をおすと、進むよ':now,back,cls:'ch',scene:scene(sel),
    panel:pn(head+S(q,'big')+(fin?fbx([1,o[0][1]]):''),fin?B('next','',label,'main','next'):'')+(fin?'':`<div class="opts">${ord.map(i=>`<div class="optw">${spkb(o[i][0])}<button type="button" class="opt ${no.has(i)?'no':''} ${hint&&i===0?'hint':''}" data-act="o" data-arg="${i}">${hint&&i===0?`<em>${R('おすすめ')}</em>`:''}<span>${R(o[i][0])}</span></button></div>`).join('')}</div>`)+(!fin&&sel!=null?fbx([0,o[sel][1]]):''),
    on:{o:i=>{sel=+i;if(sel===0){SFX.good();onDone&&onDone(first)}else{first=false;no.add(sel);if(T)miss();SFX.think()}draw();if(sel)requestAnimationFrame(()=>$('#panel .fb')?.scrollIntoView({block:'nearest'}))},next}})};draw()}
const hinted=()=>{if(T)T.hint[T.step]=1};
const miss=()=>{if(T)T.miss[T.step]=(T.miss[T.step]||0)+1};
const tell=({step,now,scene,text,label='次へ',next,back=tripQuit,extra=''})=>{if(step!=null&&T)T.step=step;view({now,scene,back,panel:pn(S(text,'big')+extra,B('next','',label,'main','next')),on:{next}})};
// ── 最初の画面 ──
function home(){T=null;screen(`<div class="scroll homewrap"><header class="title"><svg class="plate" viewBox="0 0 640 236" role="img" aria-label="電車に乗ろう">${rect(4,4,632,228,'#fff',20,`stroke="${C.ink}" stroke-width="8"`)}${tx('電車に乗ろう',320,118,78,{max:560})}${rect(8,146,624,26,C.line)}<path d="M320 134l34 25-34 25z" fill="#fff"/>${tx('駅に行く',34,212,27,{anchor:'start'})}${tx('改札を出る',606,212,27,{anchor:'end'})}</svg></header>
  <div class="gates">
   <button class="gate" data-act="watch"><div class="th">${signs()}</div><strong>${R('見るだけ')}</strong><small>${R('絵の説明を見るよ')}</small></button>
   <button class="gate" data-act="try"><div class="th">${platform({train:1,k:'local',open:1,labels:false,me:put('me',650,470,1.05,{v:'b',bag:'b'}),people:put('a',330,452,.94,{v:'b'})})}</div><strong>${R('さわって試す')}</strong><small>${R('電車に乗る練習をするよ')}</small></button>
   <button class="gate" data-act="quiz"><div class="th">${svg(hall()+[['1','ア'],['2','イ'],['3','ウ']].map(([n,t],i)=>rect(400,40+i*150,480,122,i===1?C.yel:'#fff',18,`stroke="${C.ink}" stroke-width="7"`)+num(t,474,101+i*150,36,C.ink,'#fff')+rect(540,92+i*150,[270,210,290][i],18,C.ink,9)).join('')+put('me',210,500,1.95,{arm:'',mood:'normal',bag:'b'}))}</div><strong>${R('問題')}</strong><small>${R('どうするか、考えるよ')}</small></button>
  </div><button class="adult" data-act="adult">${R('先生・家の人へ')}</button></div>`,{now:'やりたいものを選んでね',on:{watch:watchMenu,try:tripDest,quiz:quizTop,adult:adultPage},cls:'home'})}
// ── 見るだけ ──
function watchMenu(){T=null;screen(`<div class="scroll menuwrap"><div class="cards">${W.map((w,i)=>`<button class="card" data-act="go" data-arg="${i}"><div class="th">${w.pages[w.k==='map'?1:w.k==='out'?2:0].s()}</div><strong>${R(w.name)}</strong><small>${R(w.lead)}</small>${done.has('w'+w.k)?`<em class="okm">${R('見たよ')}</em>`:''}</button>`).join('')}</div></div>`,{now:'見たい説明を選んでね',back:home,on:{go:i=>watch(+i,0)}})}
const dots=(n,i)=>`<div class="dots" aria-label="${n}枚中${i+1}枚目">${Array.from({length:n},(_,k)=>`<i class="${k===i?'on':k<i?'was':''}"></i>`).join('')}</div>`;
function watch(i,p){const w=W[i],g=w.pages[p],end=p===w.pages.length-1;if(end)markDone('w'+w.k);
  view({now:`「${w.name}」を見ているよ`,back:watchMenu,cls:end&&w.term?'tm':'',scene:g.s(),
    panel:pn(dots(w.pages.length,p)+S(g.t,'big')+(end&&w.term?`<div class="term"><small>${R('教科書の言葉')}</small>${S(w.term[0]+'。'+w.term[1]).replace(/<p>[\s\S]*<\/p>/,`<p><b>${R(w.term[0])}</b>${R(w.term[1])}</p>`)}</div>`:''),
      (end?(i<W.length-1?B('w',i+1,'次の説明','main','next'):B('t','','さわって試す','main','next')):B('p',p+1,'次へ','main','next'))+(p?B('p',p-1,'もどる','sub','back'):'')+(end?B('m','','説明を選ぶ','sub'):'')),
    on:{p:x=>watch(i,+x),w:x=>watch(+x,0),m:watchMenu,t:tripDest}});
  if(w.k==='wait'&&p)openDoors(1)}
// ── さわって試す：準備 ──
let pre={};
const pick3=(cls,cards)=>`<div class="scroll menuwrap"><div class="cards ${cls}">${cards.map((c,i)=>`<button class="card" data-act="go" data-arg="${i}"><div class="th">${c[0]}</div><strong>${R(c[1])}</strong><small>${R(c[2])}</small>${c[3]?`<em class="okm">${R(c[3])}</em>`:''}</button>`).join('')}</div></div>`;
function tripDest(){T=null;screen(pick3('c3',DEST.map(d=>[outside(d),d.p,ST[d.i]+'駅',done.has('d'+d.i)?'行ったよ':''])),{now:'どこへ行くか、選んでね',back:home,on:{go:i=>{pre.d=DEST[+i];tripPay()}}})}
function tripPay(){screen(pick3('c2',[[svg(hall()+ticket(pre.d.i,500,270,4.600)),'きっぷ','券売機で買うよ'],[svg(hall()+card(500,270,3.800)),'ICカード','残高を見て、タッチするよ']]),{now:'どちらで乗るか、選んでね',back:tripDest,on:{go:i=>{pre.pay=+i?'ic':'ticket';tripMode()}}})}
function tripMode(){screen(pick3('c3',[
  [svg(hall()+hot('x',300,170,400,220,rect(300,170,400,220,'#fff',24,`stroke="${C.ink}" stroke-width="7"`)+num(1,500,280,64,C.line,'#fff'),'',{here:1}).replace(/role="button" tabindex="0" data-act="hot" data-arg="x"/,'')),'1つずつ','おすところに「ここ」と出るよ'],
  [svg(hall()+put('me',500,510,2.3,{v:'f',bag:'b'})),'自分で進める','こまったら、ヒントを見られるよ'],
  [svg(hall()+put('me',330,510,2.2,{v:'f',bag:'b',mood:'worry'})+put('staff',690,510,2.2,{})),'困ったことが起きる','駅員さんに話す練習もするよ']]),{now:'進め方を選んでね',back:tripPay,on:{go:i=>start(['g','s','t'][+i])}})}
function start(mode){const d=pre.d,dir=d.i>HERE?1:-1;T={d,dest:d.i,dir,pay:pre.pay,mode,step:0,miss:{},hint:{},fare:fareTo(d.i),bal:cfg.bal,told:null};
  if(mode==='t'){const L=['late'];if(T.pay==='ticket')L.push('lost');if(d.i!==0&&d.i!==6)L.push('over');const prev=store.get('tr','');const M=L.length>1?L.filter(x=>x!==prev):L;T.tr=shuffle(M)[0];store.set('tr',T.tr)}
  sMapStep()}
function tripQuit(){const t=T;if(!t)return home();const old={acts,backTo,nowText,html:0};
  sheet.hidden=false;document.body.classList.add('desk');sheet.innerHTML=`<div class="tin conf">${S('練習をやめて、最初の画面にもどる？','big')}<div class="foot">${B('no','','練習を続ける','main')}${B('yes','','やめる','sub')}</div></div>`;setNow('どちらか選んでね');
  shActs={no:()=>{closeSheet();setNow(old.nowText)},yes:()=>{closeSheet();home()}}}
// ── 1 行き先 ──
const dn=()=>ST[T.dest];
function sMapStep(){ask({step:0,now:`路線図で、「${dn()}」をさがしてね`,text:`${T.d.p}に行くよ。降りる駅は、${dn()}だよ。路線図の、${dn()}をおしてね。`,ids:ST.map((_,i)=>'s'+i).filter(x=>x!=='s'+HERE),ok:['s'+T.dest],
  why:{},scene:H=>sMap({H,dest:Object.values(H).some(h=>h.ok)?T.dest:null}),good:`${dn()}は、${T.dir>0?'しずく浜':'ことり台'}方面だね。`,next:()=>T.pay==='ic'?sIC1():sFare()})}
// ── 2 お金（きっぷ） ──
function sFare(){ask({step:1,now:'運賃表で、行き先の数字を見てね',text:`${dn()}までの運賃は、いくらかな？ ${dn()}の数字をおしてね。`,ids:ST.map((_,i)=>'s'+i).filter(x=>x!=='s'+HERE),ok:['s'+T.dest],scene:H=>sMap({H,dest:Object.values(H).some(h=>h.ok)?T.dest:null,mode:'fare',title:'運賃表（こだま池駅から）'}),good:`${T.fare}円のきっぷを買えば、いいね。`,next:sBuy})}
function sBuy(){ask({step:1,now:`${T.fare}円のボタンをおしてね`,text:`券売機だよ。${dn()}までの金額をおしてね。`,ids:['f170','f210','f240'],ok:['f'+T.fare],scene:H=>machine({ph:'pick',H}),why:{f170:'それだと、たりないよ。運賃表の数字を思い出してね。',f210:`${T.fare}円のボタンをさがしてね。`,f240:`${T.fare}円のボタンをさがしてね。`},good:'次は、お金を入れるよ。',next:()=>sPay(0,[])})}
function sPay(paid,used){const need=T.fare-paid,left=WALLET.filter(([id])=>!used.includes(id));
  const rec=(left.find(([,v])=>v>=need&&v<=500)||left.find(([,v])=>v===100)||left.sort((a,b)=>b[1]-a[1])[0])[0];const H={};left.forEach(([id])=>H[id]={here:T.mode==='g'&&id===rec});
  view({now:'お金をおして、入れてね',back:tripQuit,scene:machine({ph:'pay',fare:T.fare,paid,used,H}),panel:pn(S(paid?`あと ${need}円だよ。お金をおしてね。`:`${T.fare}円より多く入れても、おつりが出るよ。お金をおしてね。`,'big')),on:{hot:id=>{const v=WALLET.find(w=>w[0]===id);if(!v)return;SFX.coin();const p=paid+v[1],u=[...used,id];p>=T.fare?sTake(p):sPay(p,u)}}})}
function sTake(p){SFX.good();view({now:'きっぷとおつりを取ってね',back:tripQuit,scene:machine({ph:'out',fare:T.fare,paid:p,dest:T.dest,H:{take:{here:T.mode==='g'}}}),panel:pn(S(p>T.fare?`きっぷと、おつり${p-T.fare}円が出たよ。おして取ってね。`:'きっぷが出たよ。おして取ってね。','big')),
  on:{hot:()=>{SFX.tap();tell({now:'「次へ」をおすと、進むよ',scene:svg(hall()+ticket(T.dest,500,250,4.200)),text:'きっぷを買えたね。改札を出るまで、なくさないところに入れておくよ。',next:sGate})}}})}
// ── 2 お金（ICカード） ──
function sIC1(){ask({step:1,now:'ICカードをおして、機械に置いてね',text:'ICカードの残高を、たしかめるよ。カードをおしてね。',ids:['card'],ok:['card'],scene:H=>machine({ic:1,ph:H.card&&H.card.ok?'bal':'card',bal:T.bal,H:H.card&&H.card.ok?{}:H}),good:()=>T.bal>=T.fare?`残高は${T.bal}円。運賃は${T.fare}円だから、たりるね。`:`残高は${T.bal}円。運賃は${T.fare}円だから、たりないね。`,next:()=>T.bal>=T.fare?sIC4(1):sIC2()})}
function sIC2(){const H={m1000:{here:T.mode==='g'},m2000:{}};view({now:'チャージする金額を選んでね',back:tripQuit,scene:machine({ic:1,ph:'bal',bal:T.bal,H}),panel:pn(S('お金を足すことを、チャージと言うよ。金額をおしてね。','big')),on:{hot:id=>{if(!/^m/.test(id))return;SFX.tap();T.amt=+id.slice(1);sIC3(0)}}})}
function sIC3(paid){view({now:'千円札をおして、入れてね',back:tripQuit,scene:machine({ic:1,ph:'pay',amt:T.amt,paid,used:WALLET.map(w=>w[0]).filter(x=>x!=='b1000'),H:{b1000:{here:T.mode==='g'}}}),panel:pn(S(`${T.amt}円を入れるよ。千円札をおしてね。`,'big')),on:{hot:id=>{if(id!=='b1000')return;SFX.coin();const p=paid+1000;if(p>=T.amt){T.bal+=T.amt;SFX.good();sIC4()}else sIC3(p)}}})}
function sIC4(skip){view({now:'ICカードを取ってね',back:tripQuit,scene:machine({ic:1,ph:'out',bal:T.bal,H:{card:{here:T.mode==='g'}}}).replace(skip?'チャージできました':'\u0000','カードを取ってね'),panel:pn(S(`残高は、${T.bal}円になっているよ。カードをおして取ってね。`,'big')),on:{hot:()=>{SFX.tap();sGate()}}})}
// ── 3 改札 ──
function sGate(){const tk=T.pay==='ticket';ask({step:2,now:'通る改札機を選んでね',text:tk?'きっぷで通れる改札機は、どれかな？':'ICカードで通れる改札機は、どれかな？',ids:['g0','g1','g2'],ok:tk?['g1']:['g1','g2'],scene:H=>gates({H}),why:{g0:'赤い印は、こちらから通れない印だよ。',g2:'「IC専用」には、きっぷを入れるところがないよ。'},good:'青い矢印が、目印だね。',next:()=>sTouch(0)})}
function sTouch(exit){const tk=T.pay==='ticket',id=tk?'slot':'ic',st=exit?8:2;T.step=st;let hint=T.mode==='g',fb=null;
  const draw=()=>view({now:tk?'きっぷを、改札機に入れてね':'ICカードを、改札機にタッチしてね',back:tripQuit,scene:gateTop({pay:T.pay,dest:T.dest,exit,H:{slot:{here:hint&&tk},ic:{here:hint&&!tk}}}),panel:pn(S(tk?'「きっぷ」と書いてあるところをおしてね。':'丸く光っているところをおしてね。','big')+fbx(fb),hint?'':B('hint','','ヒント','sub','bulb')),
    on:{hint:()=>{hint=true;hinted();draw()},hot:x=>{if(x!==id){miss();fb=[0,tk?'そこは、ICカードをタッチするところだよ。':'そこは、きっぷを入れるところだよ。カードは入れないでね。'];SFX.think();draw();return}
      SFX.gate();if(!tk){if(exit)T.bal-=T.fare;tell({now:'「次へ」をおすと、進むよ',scene:gateTop({pay:'ic',ph:'done',bal:T.bal,exit}),text:exit?`運賃の${T.fare}円が引かれて、残高は${T.bal}円になったよ。`:'「ピッ」と音がしたら、通れるよ。ドアが閉まったら、もう一度タッチするか、駅員さんに聞いてね。',next:exit?finish:sSign})}
      else if(exit)tell({now:'「次へ」をおすと、進むよ',scene:gateTop({pay:'ticket',ph:'done',dest:T.dest,exit}),text:'きっぷは、出てこないよ。そのまま通って、だいじょうぶ。',next:finish});
      else{view({now:'出てきたきっぷを取ってね',back:tripQuit,scene:gateTop({pay:'ticket',ph:'done',dest:T.dest,H:{out:{here:T.mode==='g'}}}),panel:pn(S('きっぷが出てきたよ。わすれずに、おして取ってね。','big')),on:{hot:y=>{if(y!=='out')return;SFX.good();tell({now:'「次へ」をおすと、進むよ',scene:gateTop({pay:'ticket',ph:'take',dest:T.dest,msg:'お通りください'}),text:'きっぷを取れたね。降りる駅でも使うから、しまっておくよ。',next:sSign})}}})}}}});draw()}
// ── 4 のりば ──
function sSign(){const ok=T.dir>0?'p2':'p1',no=T.dir>0?'p1':'p2';ask({step:3,now:'のりばを選んでね',text:`${dn()}に行くのりばは、どちらかな？ 案内をおしてね。`,ids:['p1','p2'],ok:[ok],scene:H=>signs({H}),why:{[no]:`そちらの案内には、「${dn()}」が書いていないよ。`},good:`${T.dir>0?2:1}番線だね。階段は、手すりを持つと安心だよ。`,next:T.tr==='late'?sLate:sBoard})}
function sLate(){tell({step:3,now:'電車が遅れているよ。案内を見てね',scene:board({rows:TR(T.dir),late:'電車が、約10分遅れています'}),text:'あれ？ 電車が遅れているみたい。あわてなくて、だいじょうぶ。駅員さんに話してみよう。',label:'駅員さんに話す',next:()=>desk('late',()=>{T.told='late';sBoard()})})}
const kindOK=k=>stopsAt(k,T.dest);
function sBoard(){const rows=TR(T.dir),ok=rows.map((r,i)=>kindOK(r.k)?'t'+i:0).filter(Boolean);ask({step:3,now:'乗る電車を選んでね',text:`${dn()}に止まる電車は、どれかな？ 下の図の丸は、止まる駅だよ。`,ids:['t0','t1'],ok,scene:H=>board({rows,H:{...H,dest:T.dest}}),why:{t0:`快速は、${dn()}に止まらないよ。下の図を見てみてね。`},good:id=>ok.length>1?(id==='t0'?`快速は、${dn()}に止まるね。先に来るよ。`:'各駅停車は、全部の駅に止まるね。快速も止まるから、先に来たほうに乗ってもいいよ。'):`各駅停車は、${dn()}に止まるね。`,next:sWait})}
// ── 5 待つ ──
function sWait(){ask({step:4,now:'電車を待つ場所を選んでね',text:'ホームに着いたよ。どこで待つ？ 絵の中の場所をおしてね。',ids:['wa','wb','wc'],ok:['wc'],scene:H=>platform({H,people:put('a',330,452,.82,{v:'b'})}),why:{wa:'黄色いブロックの上は、電車に近くて危ないよ。目の不自由な人が通る、大切な目印でもあるよ。',wb:'そこは、降りる人が通るところだよ。ドアの横がいいね。'},good:'黄色いブロックの内側で、ドアの横だね。',next:()=>sTrain(0)})}
// ── 6 乗る（電車が来る） ──
const el=id=>document.getElementById(id);
function openDoors(p){const l=el('dl'),r=el('dr');if(l){l.setAttribute('transform',`translate(${-74*p} 0)`);r.setAttribute('transform',`translate(${74*p} 0)`)}}
const pos=(e,x,y,s)=>e&&e.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
function sTrain(n){const seq=TR(T.dir),tr=seq[Math.min(n,1)],good=kindOK(tr.k),G=T.mode==='g';let ph='come',t=0,fb=null,wait=0;
  const people=put('a',330,452,.94,{v:'b'},'q1')+['b','c','d'].map((w,i)=>`<g class="al" style="opacity:0">${put(w,500,350,.82,{mood:'normal'},'al'+i)}</g>`).join('');
  const label=KIND[tr.k];const panel=()=>{const q=ph==='come'?`電車が来るよ。黄色いブロックの内側で、待ってね。`:ph==='alight'?'ドアが開いたよ。いま、どうする？':ph==='ready'?`${label}の、${ST[tr.to]}行きだよ。${dn()}に行くには、どうする？`:ph==='go'?'足元に気をつけて、乗るよ。':'電車が、発車するよ。';
    const bt=ph==='alight'?(G?B('wait','','降りる人を待つ','main'):B('wait','','降りる人を待つ','sub')+B('ride','','電車に乗る','sub')):ph==='ready'?B('ride','','電車に乗る',G&&good?'main':'sub')+B('skip','','次の電車を待つ',G&&!good?'main':'sub'):'';
    $('#panel').innerHTML=pn(S(q,'big')+fbx(fb),bt);setNow({come:'電車が来るのを待ってね',alight:'降りる人を見て、選んでね',ready:'この電車に乗るか、選んでね',go:'電車に乗っているよ',leave:'次の電車を待ってね'}[ph])};
  T.step=ph==='come'?4:5;
  view({now:'電車が来るのを待ってね',back:tripQuit,scene:platform({k:tr.k,to:tr.to,train:true,people,me:put('me',670,452,.94,{v:'b',bag:'b'},'mep')}),panel:'',on:{
    wait:()=>{if(ph==='alight'&&!wait){wait=1;SFX.good();fb=[1,'降りる人が先だね。'];panel()}},
    ride:()=>{if(ph==='alight'){miss();SFX.think();fb=[0,'まだ、降りる人がいるよ。ドアの横で待ってね。'];panel()}else if(ph==='ready'){if(good){T.kind=tr.k;ph='go';t=0;fb=null;SFX.good();panel()}else{miss();SFX.think();fb=[0,`快速は、${dn()}に止まらないよ。`];panel()}}},
    skip:()=>{if(ph!=='ready')return;if(good){miss();SFX.think();fb=[0,`この電車は、${dn()}に止まるよ。乗って、だいじょうぶ。`];panel()}else{SFX.good();ph='leave';t=0;fb=[1,'次に来る、各駅停車を待とう。'];panel()}}}});
  const g=el('tr'),me=el('mep'),al=[0,1,2].map(i=>el('al'+i)),alw=$$('.al');const X=x=>g.setAttribute('transform',`translate(${x} 0)`);X(-2900);SFX.train();panel();
  const path=[[-1,170],[1,860],[-1,60]];let moved=[0,0,0];
  tick=dt=>{t+=dt;
    if(ph==='come'){const p=Math.min(t/(REDUCE?.4:3.4),1),e=1-(1-p)**3;X(-2900*(1-e));if(p>=1){const o=Math.min((t-(REDUCE?.4:3.4)-.4)/.8,1);if(o>0)openDoors(o);if(o>=1){ph='alight';T.step=5;$('#strip').innerHTML=strip();SFX.door();t=0;panel()}}}
    else if(ph==='alight'){const sp=wait?1:.18;al.forEach((a,i)=>{const d=i*.9;const s=moved[i]=Math.min(1,Math.max(0,moved[i]+((t>d||wait)?dt*sp/1.900:0)));if(wait&&i&&moved[i-1]<.42)moved[i]=Math.min(moved[i],.005);const k=moved[i];alw[i].style.opacity=k>.01||i===0?1:0;const a1=Math.min(k/.35,1),b1=Math.max(0,(k-.35)/.65);pos(a,500+(path[i][1]-500)*b1*1.25,350+a1*110+b1*36+Math.abs(Math.sin(k*30))*-3,.82+.2*k);if(k>.96)alw[i].style.opacity=0});
      if(!wait&&moved[0]>.3)moved[0]=.3;if(moved.every(m=>m>=1)){ph='ready';t=0;fb=null;panel()}}
    else if(ph==='go'){const k=Math.min(t/1.600,1);const a=Math.min(k/.55,1),b=Math.max(0,(k-.55)/.45);pos(me,670-170*a,452-14*a-88*b,.94-.12*b);const q=el('q1');if(q)pos(q,330+170*Math.max(0,a-.1),452-30*a-70*b,.94-.12*a);if(q&&b>.6)q.style.opacity=0;if(k>=1){tick=null;sRide()}}
    else if(ph==='leave'){const o=Math.max(0,1-t/.8);openDoors(o);if(t>1.2)X(2700*((t-1.2)/3)**2);if(t>4.3){tick=null;sTrain(n+1)}}
  }}
// ── 7 車内・8 降りる ──
function sRide(){const stops=[];for(let i=HERE+T.dir;i>=0&&i<7;i+=T.dir)if(stopsAt(T.kind,i))stops.push(i);const at=stops.indexOf(T.dest);let ev=shuffle(['bag','phone','seat']).slice(0,at>0?1:2);
  const base=o=>inside({to:T.dir>0?6:0,...o});
  const event=(k,nx,next,extra={})=>{const e=EV[k];choose({step:6,now:e.now,scene:x=>base({next:nx,...e.s(x),...extra}),q:e.q,o:e.o,next})};
  const run=(i)=>{const nx=stops[i];T.step=6;let t=0,x=0;
    view({now:'次の駅の名前を、たしかめてね',back:tripQuit,scene:base({next:nx,me:{v:'b',bag:'b'}}),panel:pn(S(`次は、${ST[nx]}だよ。${nx===T.dest?'降りる準備をしよう。':`${dn()}は、まだ先だよ。`}`,'big')),on:{}});SFX.run();
    const sc=el('scn');tick=dt=>{t+=dt;const v=REDUCE?0:Math.min(1,t/.8)*Math.min(1,Math.max(0,4.2-t)/1.2);x=(x-T.dir*420*v*dt)%1000;sc.setAttribute('transform',`translate(${x>0?x-1000:x} 0)`);if(t>4.4){tick=null;arrive1(i)}}};
  const arrive1=i=>{const nx=stops[i];SFX.door();
    if(T.tr==='over'&&nx===T.dest)return doze(i);
    if(i===0&&at>0)return event('door',nx,()=>run(i+1));
    stopQ(i)};
  const stopQ=i=>{const nx=stops[i],here=nx===T.dest,G=T.mode==='g';let fb=null,t=0;T.step=7;
    const draw=()=>view({now:'降りるか、乗っているか、選んでね',back:tripQuit,scene:base({next:nx,stop:1,open:1,me:{v:'b',bag:'b'}}),panel:pn(S('ドアが開いたよ。駅の名前を見て、選んでね。','big')+fbx(fb),B('off','','降りる',G&&here?'main':'sub')+B('stay','','まだ乗っている',G&&!here?'main':'sub')),on:{
      off:()=>{if(here){SFX.good();sArrive(nx)}else{miss();SFX.think();fb=[0,`ここは、${ST[nx]}だよ。${dn()}は、この先だよ。`];draw()}},stay:()=>{if(here){miss();pass(i)}else{SFX.good();run(i+1)}}}});draw();
    if(cfg.door&&!G&&here)tick=dt=>{t+=dt;if(t>cfg.door){tick=null;miss();pass(i)}}};
  // 乗り過ごし
  const pass=i=>{const nx=stops[i+1];if(nx==null){SFX.think();tell({step:7,now:'終点に着いたよ',scene:base({next:stops[i],stop:1,open:1}),text:`${ST[stops[i]]}は、終点だよ。みんな降りる駅だから、ここで降りようね。`,label:'降りる',next:()=>sArrive(stops[i])});return}
    tell({step:7,now:'駅を過ぎてしまったよ',scene:base({next:nx,stop:1,open:1}),text:`あれ？ ${dn()}を過ぎて、${ST[nx]}に着いたよ。だれにでもあることだよ。ここで降りて、駅員さんに話そう。`,label:'降りて、駅員さんに話す',next:()=>desk('over',()=>{T.told='over';tell({step:7,now:'反対の電車で、もどっているよ',scene:sMap({dest:T.dest,here:nx}),text:`駅員さんに聞いた電車で、${ST[nx]}から${dn()}にもどれたよ。`,next:()=>sArrive(T.dest)})})})};
  const doze=i=>{tell({step:6,now:'ねむくなってきたよ',scene:base({next:stops[i],stop:1,sit:1,sleep:1}),text:'電車がゆれて、気持ちがよくて、うとうと……。',label:'目を開ける',next:()=>pass(i)})};
  // できごと → 駅へ
  const go=()=>ev.length?event(ev.shift(),stops[0],go):run(0);go()}
function sArrive(i){ask({step:7,now:'出口の案内をさがしてね',text:`${ST[i]}に着いたよ。改札は、どちらかな？ 案内をおしてね。`,ids:['ex','pl','wc'],ok:['ex'],scene:H=>arrive({at:i,H,dir:T.dir}),why:{pl:'そちらは、反対の電車ののりばだよ。',wc:'お手洗いの案内だよ。改札は、ほかの案内に書いてあるよ。'},good:'「出口・改札口」が、目印だね。',next:T.tr==='lost'?sLost:()=>sOut()})}
// ── 9 改札を出る ──
function sLost(){tell({step:8,now:'きっぷが見つからないよ',scene:svg(hall()+put('me',330,512,2,{mood:'worry',bag:'b'})+`<g transform="translate(680 220) scale(2)" fill="none" stroke="${C.gray}" stroke-width="4" stroke-dasharray="9 8">${'<rect x="-66" y="-38" width="132" height="76" rx="5"/>'}</g>`+tx('きっぷ',680,238,44,{fill:C.gray})),text:'あれ？ きっぷがない！ かばんとポケットを、もう一度見よう。それでもなければ、駅員さんに話すよ。',label:'駅員さんに話す',next:()=>desk('lost',()=>{T.told='lost';finish()})})}
function sOut(){const tk=T.pay==='ticket';ask({step:8,now:'出る改札機を選んでね',text:'改札を出るよ。通れる改札機をおしてね。',ids:['g0','g1','g2'],ok:tk?['g1']:['g1','g2'],scene:H=>gates({H,exit:1}),why:{g0:'赤い印は、こちらから通れない印だよ。',g2:'「IC専用」には、きっぷを入れるところがないよ。'},good:tk?'きっぷを使うのは、これで最後だよ。':'出るときも、ICカードをタッチするよ。',next:()=>sTouch(1)})}
function finish(){SFX.fan();markDone('d'+T.dest);const m=T.miss,t=T,hh=T.hint;t.step=9;const n=STEPS.filter((_,i)=>!m[i]&&!hh[i]).length;
  const again={0:'map',1:t.pay==='ic'?'ic':'ticket',2:'gate',3:'board',4:'wait',5:'wait',6:'manner',7:'out',8:'out'};const f=STEPS.findIndex((_,i)=>m[i]);
  view({now:'電車に乗って、目的地に着いたよ',back:home,cls:'res',scene:outside(t.d),panel:`<div class="ptx">${S(`${t.d.p}に着いたね！`,'big')}${S(t.told?{late:'電車が遅れても、駅員さんに話せたね。',over:'乗り過ごしても、駅員さんに話して、もどれたね。',lost:'きっぷをなくしたことを、駅員さんに話せたね。'}[t.told]:t.mode==='g'?'9つ全部、順番にできたね。':n===9?'9つ全部、1回で選べたね。':n>2?`${n}つは、自分だけで1回で選べたよ。`:'ヒントを見たり、選び直したりして、最後まで進めたね。')}<ul class="rs">${STEPS.map((s,i)=>`<li class="${m[i]||hh[i]?'ag':''}"><b>${R(s)}</b><span>${R(m[i]?'選び直せた':hh[i]?'ヒントでできた':'できた')}</span></li>`).join('')}</ul></div><div class="pbt">${B('n','','ほかの行き先に行く','main','next')}${f>=0?B('w',W.findIndex(w=>w.k===again[f]),'説明を見る','sub'):''}${t.mode==='g'?B('s','','自分で進めてみる','sub'):B('s2','','進め方を選ぶ','sub')}</div>`,on:{n:tripDest,w:i=>{T=null;watch(+i,0)},s:()=>start('s'),s2:()=>{T=null;tripMode()}}})}
// ── 問題 ──
let qz=null;
function quizTop(){T=null;screen(`<div class="scroll qtop"><div class="qart">${svg(hall()+put('me',330,510,2.2,{bag:'b',mood:'normal'})+rect(560,70,330,330,'#fff',30,`stroke="${C.ink}" stroke-width="8"`)+`<path d="M670 190q0-56 56-56t56 52q0 40-56 58v28" fill="none" stroke="${C.line}" stroke-width="26" stroke-linecap="round"/><circle cx="726" cy="336" r="17" fill="${C.line}"/>`,'考えている人')}</div><div class="qtx">${S('絵を見て、どうするか考えるよ。','big')}${S('まちがえても、何回でも選べるよ。')}${B('s',6,'6問やってみる','main','next')}${B('s',12,'12問全部やってみる','sub')}</div></div>`,{now:'問題の数を選んでね',back:home,on:{s:n=>{let L=shuffle(QZ.map((_,i)=>i));if(+n===6){const G={};QZ.forEach((q,i)=>(G[q.a]=G[q.a]||[]).push(i));L=shuffle(Object.values(G).map(g=>shuffle(g)[0]))}qz={L,p:0,first:0,rev:[]};quiz()}}})}
function quiz(){const id=qz.L[qz.p],q=QZ[id];choose({now:'いいと思うものを選んでね',scene:()=>q.s(),q:q.q,o:q.o,back:quizTop,head:`<div class="qn">${R('問題')} ${qz.p+1} <small>/ ${qz.L.length}</small></div>`,label:qz.p<qz.L.length-1?'次の問題':'結果を見る',onDone:f=>{f?qz.first++:qz.rev.push(id)},next:()=>{qz.p++;qz.p<qz.L.length?quiz():quizEnd()}});if(/ドア/.test(q.q)&&el('dl'))openDoors(1)}
function quizEnd(){SFX.fan();const list=[...new Set([...qz.rev,...qz.L])].slice(0,3);
  view({now:'最後まで考えられたね',back:home,cls:'res',scene:outside(DEST[4]),panel:`<div class="ptx">${S(`${qz.L.length}問、全部考えられたね。1回で選べたのは、${qz.first}問だよ。`,'big')}<div class="rem"><small>${R('覚えておきたいこと')}</small>${list.map(i=>S(QZ[i].o[0][1])).join('')}</div></div><div class="pbt">${B('q','','もう一度やる','main','redo')}${B('t','','さわって試す','sub')}${B('h','','最初の画面へ','sub')}</div>`,on:{q:quizTop,t:tripDest,h:home}})}
// ── 駅員さんに話す（いつでも開ける） ──
let shActs={},dk=null;
function closeSheet(){Voice.stop();sheet.hidden=true;sheet.innerHTML='';document.body.classList.remove('desk');$('#back').hidden=!backTo}
function desk(k,after){Voice.stop();dk={c:k?CASES.find(c=>c.k===k):null,s:k?1:0,after,now:nowText,no:new Set(),fb:null};sheet.hidden=false;document.body.classList.add('desk');deskDraw()}
const inTrip=s=>T?s.replace(/星見橋/g,dn()).replace(/170円/g,T.fare+'円'):s;
function deskClose(){const n=dk.now;closeSheet();setNow(n)}
function deskDraw(){Voice.stop();const c=dk.c,G=T&&T.mode==='g'&&dk.after;let h='',now='';
  const st=n=>`<ol class="tsteps">${['声をかける','何があったか','お願い','言ってみる'].map((x,i)=>`<li class="${i===n?'on':i<n?'was':''}"><i>${i+1}</i><b>${R(x)}</b></li>`).join('')}</ol>`;
  const opts=(L,act)=>`<div class="opts col">${dk.ord.map(i=>`<div class="optw">${spkb(inTrip(L[i]),'m')}<button type="button" class="opt ${dk.no.has(i)?'no':''}" data-act="${act}" data-arg="${i}"><span>${R('「'+inTrip(L[i])+'」')}</span></button></div>`).join('')}</div>`;
  const fresh=()=>{dk.no=new Set();dk.fb=null;dk.ord=shuffle([0,1,2]);if(cfg.n===2)dk.ord=dk.ord.filter(i=>i<2)};
  const two=(m,r)=>`<div class="d2"><div class="dface">${staffFace(m)}<b>${R('駅員さん')}</b></div><div class="dr">${r}</div></div>`;
  if(dk.s===0){now='何があったか、選んでね';h=S('駅員さんに話す練習だよ。何があったかな？','big')+`<div class="cs">${CASES.map((x,i)=>`<button type="button" class="cbtn" data-act="c" data-arg="${i}">${R(x.name)}</button>`).join('')}</div><div class="foot">${B('x','','とじる','sub')}</div>`}
  if(dk.s===1){now='「すみません。」と、声をかけてね';h=st(0)+two('normal',S('まず、駅員さんに声をかけるよ。声に出して言ってみてね。','big')+`<div class="bigsay">${S('すみません。','','p','m')}</div>`)+`<div class="foot">${dk.after?'':B('b0','','もどる','sub','back')}${B('n2','','言ってみた','main','next')}</div>`}
  if(dk.s===2||dk.s===3){const w=dk.s===2;if(!dk.ord)fresh();now=w?'何があったか、伝わる文を選んでね':'してほしいことが、伝わる文を選んでね';h=st(w?1:2)+two(dk.fb?'normal':'smile',S(w?'「はい、どうしましたか。」 どの文が、いちばん伝わるかな？':'どうしてほしいかを、丁寧に聞くよ。どの文がいいかな？','big')+opts(w?c.what:c.ask,'o')+(dk.fb?fbx(dk.fb):''))+`<div class="foot">${B('b','','もどる','sub','back')}</div>`}
  if(dk.s===4){now='続けて、声に出して言ってみてね';h=st(3)+two('smile',S('続けて、声に出して言ってみてね。','big')+`<div class="bigsay">${['すみません。',inTrip(c.what[0]),inTrip(c.ask[0])].map(x=>S(x,'','p','m')).join('')}</div>`+S('言いにくいときは、この画面を見せてもいいよ。'))+`<div class="foot">${B('b','','もどる','sub','back')}${B('ok','','言ってみた','main','next')}</div>`}
  if(dk.s===5){now='駅員さんの話を読んでね';h=two('talk',`<div class="reply">${S(inTrip(c.re),'','p','m')}</div><div class="term"><small>${R('知っておこう')}</small>${S(c.know)}</div>`)+`<div class="foot">${dk.after?'':B('again','','ほかの話もする','sub','redo')}${B(dk.after?'after':'x','',dk.after?'続きへ':'とじる','main','next')}</div>`}
  sheet.innerHTML=`<div class="scroll tin s${dk.s}">${h}</div>`;setNow(now);
  const step=s=>{dk.s=s;dk.ord=null;dk.fb=null;dk.no=new Set();deskDraw()};
  shActs={c:i=>{dk.c=CASES[i];step(1)},n2:()=>step(2),b0:()=>step(0),b:()=>step(dk.s-1),x:deskClose,again:()=>step(0),ok:()=>{SFX.good();step(5)},after:()=>{const f=dk.after;closeSheet();f()},
    o:i=>{i=+i;if(i===0){SFX.good();step(dk.s+1)}else{SFX.think();dk.no.add(i);dk.fb=[0,dk.s===2?WHY_WHAT:WHY_ASK];deskDraw();requestAnimationFrame(()=>$('#sheet .fb')?.scrollIntoView({block:'nearest'}))}}}}
// ── 最初の説明 ──
const INTRO=[
 {h:'何がわかるの？',t:'駅に行ってから、改札を出るまでを、練習できるよ。',s:()=>flowArt()},
 {h:'練習だから、安心',t:'駅も路線も、つくりものだよ。まちがえても、何回でもやり直せるよ。',s:()=>platform({train:1,k:'local',me:put('me',670,452,.94,{v:'b',bag:'b'}),people:put('a',330,452,.94,{v:'b'})})},
 {h:'さわり方',t:'絵の中の、おしたいところを指でおすよ。わからないときは、「ヒント」を見てね。',s:()=>gates({H:{g1:{here:1}}})},
 {h:'上のボタン',t:'いつでも、おしていいよ。',keys:1}];
let inI=0,inNow='';
function openIntro(){Voice.stop();inI=0;intro.hidden=false;introDraw()}
function closeIntro(){Voice.stop();intro.hidden=true;intro.innerHTML='';try{sessionStorage.setItem('nori5_intro','1')}catch(e){}}
function introDraw(){Voice.stop();const p=INTRO[inI],end=inI===INTRO.length-1;
  const K=[[ic('talk'),'駅員さん','困ったときの言い方を、練習できるよ'],[ic('spk'),'読み上げ','文の横のボタンで、声が聞けるよ。ここで出し消しできるよ'],['<b class="aic">あ</b>','ふりがな','出したり、消したりできるよ'],[ic('note'),'音','音を消せるよ'],[ic('help'),'説明','この説明を、もう一度見られるよ']];
  intro.innerHTML=`<div class="ibox" role="dialog" aria-modal="true" aria-label="説明"><div class="ih">${dots(INTRO.length,inI)}<button type="button" class="skip" data-act="skip">${R(end?'とじる':'飛ばす')}</button></div><div class="iart">${p.keys?`<ul class="keys">${K.map(k=>`<li><i>${k[0]}</i><div><b>${R(k[1])}</b><span>${R(k[2])}</span></div></li>`).join('')}</ul>`:p.s().replace(/role="button" tabindex="0" data-act="hot"/g,'')}</div><div class="itx"><h2>${R(p.h)}</h2>${S(p.t,'big')}${inI?'':'<p class="cred">こえ：ぴよよみあげ（chibi-tts / chibi-runtime / chibi-yomi）と「おねえさん」のこえ　<br>Copyright 2026 Sakasegawa (simulacra-inc)　Apache License 2.0</p>'}<div class="foot">${inI?B('ib','','もどる','sub','back'):''}${end?B('skip','','始める','main','next'):B('in','','次へ','main','next')}</div></div></div>`}
const introActs={skip:closeIntro,in:()=>{inI++;introDraw()},ib:()=>{inI--;introDraw()}};
// ── 先生・家の人へ ──
const SETS=[['n','選ぶ文の数','つ',2,3,1],['bal','ICカードの、はじめの残高','円',0,20000,10],['door','降りる駅で、ドアが開いている時間（0なら、選ぶまで待つ）','秒',0,60,5]];
function adultPage(){T=null;screen(`<div class="scroll adultp"><article>
 <h2>${R('ねらい')}</h2><p>${R('駅に行ってから、降りた駅の改札を出るまでを、自分でできるようになることを目的にしています。まちがえても責める言葉や大きな警告音は出ません。')}</p>
 <h2>${R('使い方の例')}</h2><ol><li>${R('「見るだけ」を大きな画面に映して、全員で流れを見る。')}</li><li>${R('「さわって試す」の「1つずつ」で練習し、次に「自分で進める」を試す。')}</li><li>${R('「駅員さん」のボタンで言い方を選び、二人組で声に出して練習する。')}</li><li>${R('実習や校外学習の前に、下の「地域でちがうこと」を、使う駅で確かめる。')}</li></ol>
 <h2>${R('設定（この端末だけに残ります）')}</h2>
 ${SETS.map(([k,l,u])=>`<div class="set"><span>${R(l)}</span><div class="stp"><input id="i_${k}" inputmode="numeric" pattern="[0-9]*" value="${cfg[k]}" aria-label="${l}"><em>${R(u)}</em><button type="button" data-act="up" data-arg="${k}" aria-label="ふやす">△</button><button type="button" data-act="dn" data-arg="${k}" aria-label="へらす">▽</button></div></div>`).join('')}
 <h2>${R('地域や会社でちがうこと')}</h2><p>${R('このアプリの路線、駅、運賃は、すべて架空です。実際に乗る前に、使う駅で次のことを確かめてください。')}</p>
 <table><tbody>${[
  ['きっぷの形','改札機に入れるきっぷと、QRコードをかざすきっぷがあります。JR東日本や東武鉄道など7社は、2027年3月13日から、近距離のきっぷを、かざす方式に変える予定です。JR東日本では、出るときに、かざしてから回収箱に入れます。'],
  ['ICカードの残高','入るときに必要な残高は、地域でちがいます。初乗り運賃分が必要なところも、少ない残高で通れるところもあります。'],
  ['電車のドア','ボタンをおして開ける電車があります。閉めるボタンもあります。'],
  ['ワンマン列車・無人駅','乗るドアと降りるドアが決まっていることがあります。整理券や、車内の運賃箱を使う路線もあります。'],
  ['並び方','2列、3列など、足元の印に合わせます。ホームドアのある駅もあります。'],
  ['エスカレーター','「歩かずに立ち止まる」「手すりにつかまる」よう、全国の鉄道会社などが呼びかけています。'],
  ['優先席と携帯電話','混雑しているときは、優先席の近くで電源を切るよう案内している会社があります。'],
  ['中学生の運賃','中学生は「おとな」の運賃です。こども用のICカードを持っている場合は、使えなくなる時期を確かめてください。'],
  ['障害者割引','手帳の種類や、一人か介護者と一緒か、乗る距離などで条件がちがいます。買い方と改札の通り方を、駅の窓口で確かめてください。'],
  ['乗り過ごしたとき','もどるときの運賃の扱いは、会社や、きっぷの種類でちがいます。係員に申し出ることが前提です。'],
  ['きっぷをなくしたとき','同じ区間のきっぷを買い直すことがあります。JRでは、1年以内に見つかると、手数料を引いて払い戻される場合があります。'],
  ['遅延証明書','駅で配る会社と、ホームページで発行する会社があります。']].map(([a,b])=>`<tr><th>${R(a)}</th><td>${R(b)}</td></tr>`).join('')}</tbody></table>
 <h2>${R('内容の確認に使ったページ')}</h2><ul class="src"><li>JR東日本「きっぷをなくした場合」 jreast.co.jp/kippu/23.html</li><li>JR東日本 旅客営業規則 第291条・第292条（誤乗区間の無賃送還）、きっぷの種類（おとな・こども） jreast.co.jp</li><li>JR東日本「ワンマン列車のご利用方法について」 jreast.co.jp/railway/onemancar/</li><li>JR東日本メディア「改札を通れなかったとき」 media.jreast.co.jp/articles/258</li><li>JR西日本「ICOCA 自動改札機のご利用方法」 jr-odekake.net、「遅延証明書」 westjr.co.jp</li><li>JR九州「障害者割引制度のご案内」 jrkyushu.co.jp</li><li>東急電鉄「安心・快適なご利用のために」 tokyu.co.jp/railway/safety/manner/</li><li>エスカレーター「歩かず立ち止まろう」キャンペーン（2026年7月） jreast.co.jp/press/2026/</li><li>JR東日本「近距離きっぷのQR化」 jreast.co.jp/qr_ticket/、鉄道コム（2026年） tetsudo.com/news/4335/</li></ul>
 <p class="fine">2026年12月23日に確認しました。変わることがあるので、使う前に各会社のページで確かめてください。</p>
 <p class="fine">日本語の読み上げは「ぴよよみあげ」を使っています。声は、男性の人物が「やまと」、女性の人物と説明の文が「おねえさん」です。アプリを開いたときに声のデータを読みこみます。用意が間に合わないときや、使えないときは、端末の声で読みます。</p>
  <p class="fine">chibi-tts / chibi-runtime / chibi-yomi：Copyright 2026 Sakasegawa (simulacra-inc)、Apache License 2.0<br>「おねえさん」の声：chibi-ttsの声の追加機能で学習したモデル。Copyright 2026 Sakasegawa、Apache License 2.0</p>
  <p class="fine lic"><a href="/tts/LICENSE.txt" target="_blank" rel="noopener">ライセンスの全文</a><a href="/tts/THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener">使っているソフトウェアの一覧</a></p></article></div>`,{now:'大人の方へのページです',back:home,on:{up:k=>stp(k,1),dn:k=>stp(k,-1)}});
  $$('.stp input').forEach(e=>e.addEventListener('change',()=>{const k=e.id.slice(2);setCfg(k,parseInt(e.value.replace(/[０-９]/g,c=>'０１２３４５６７８９'.indexOf(c)),10))}))}
function setCfg(k,v){const s=SETS.find(x=>x[0]===k);cfg[k]=Number.isFinite(v)?Math.max(s[3],Math.min(s[4],v)):cfg[k];store.set('cfg',cfg);$('#i_'+k).value=cfg[k]}
const stp=(k,d)=>setCfg(k,cfg[k]+d*SETS.find(x=>x[0]===k)[5]);
// ── 上のボタン ──
function readBtn(){if(!Voice.playing)$$('.spk.on').forEach(e=>e.classList.remove('on'))}
function setTop(){const h=document.documentElement;h.classList.toggle('norb',!ruby);h.classList.toggle('nospk',!spk);
  $('#read').setAttribute('aria-pressed',spk);$('#read .lb').innerHTML=R('読み上げ')+`<s>${spk?'あり':'なし'}</s>`;$('#read .ibx').innerHTML=ic(spk?'spk':'mute');
  $('#ruby').setAttribute('aria-pressed',ruby);$('#ruby .lb').innerHTML=`ふりがな<s>${ruby?'あり':'なし'}</s>`;
  $('#snd').setAttribute('aria-pressed',soundOn);$('#snd .ibx').innerHTML=ic(soundOn?'note':'stop');$('#snd .lb').innerHTML=R(soundOn?'音あり':'音なし')}
function press(b){audio();
  if(b.id==='back'){SFX.tap();if(!sheet.hidden){if(dk&&dk.after&&!$('.conf'))return;$('.conf')?shActs.no():deskClose()}else backTo&&backTo();return}
  if(b.id==='talk'){SFX.tap();desk(null,null);return}
  if(b.id==='read'){spk=!spk;store.set('spk',spk);if(spk)Voice.load();else Voice.stop();setTop();SFX.tap();return}
  if(b.id==='ruby'){ruby=!ruby;store.set('ruby',ruby);setTop();SFX.tap();return}
  if(b.id==='snd'){soundOn=!soundOn;store.set('sound',soundOn);if(!soundOn)Voice.stop();setTop();SFX.tap();return}
  if(b.id==='help'){SFX.tap();openIntro();return}
  const a=b.dataset.act;if(!a)return;
  if(a==='spk'){if(b.classList.contains('on')){Voice.stop();return}if(!soundOn){toast('「音なし」になっているよ。上のボタンで変えられるよ。');return}const el=b.nextElementSibling||b,m=b.dataset.t.match(/^(「はい、どうしましたか。」)(.*)/);Voice.read(m?[{el,text:P(m[1]),v:'m'},{el,text:P(m[2])}]:[{el,text:P(b.dataset.t),v:b.dataset.v}]);b.classList.add('on');return}
  const set=!intro.hidden&&intro.contains(b)?introActs:sheet.contains(b)?shActs:acts;if(set[a]){if(b.matches('.btn,.card,.gate,.cbtn'))SFX.tap();set[a](b.dataset.arg,b)}}
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-act]');if(b)press(b)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('g[data-act]')){e.preventDefault();press(e.target)}});
// 拡大やはずみを止める
for(const n of['gesturestart','gesturechange'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||!e.target.closest('.scroll'))e.preventDefault()},{passive:false});
let lt=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lt<300&&!e.target.closest('button,input,[data-act]'))e.preventDefault();lt=n},{passive:false});
document.addEventListener('contextmenu',e=>{if(!e.target.matches('input'))e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)Voice.stop()});
$('#back').innerHTML=ic('back');$('#help .ibx').innerHTML=ic('help');$('#help .lb').innerHTML=R('説明');$('#talk .ibx').innerHTML=staffFace();$('#talk .lb').innerHTML=R('駅員さんに話す');
setTop();home();if(spk)Voice.load();if((()=>{try{return !sessionStorage.getItem('nori5_intro')}catch(e){return true}})())openIntro();
