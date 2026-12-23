// ── 絵の部品（すべてこのアプリのために描いたSVG） ──
const C={ink:'#17264a',line:'#e2562b',yel:'#ffc93c',yelD:'#8a5a00',sky:'#cfe6f2',wall:'#f3f1ea',wall2:'#e4e1d6',floor:'#c9c6bb',floorD:'#b6b2a5',metal:'#dfe5ea',metalD:'#aab6c1',dark:'#2b3448',green:'#1f7a55',red:'#c23a2b',blue:'#2f6db5',led:'#ffb43a',glass:'#bfe0ee',white:'#fff',gray:'#7c8798'};
// 駅と電車（すべて架空）
const ST=['ことり台','くるみ坂','こだま池','星見橋','あんず町','風見の丘','しずく浜'];
const HERE=2,RAPID=[0,2,4,6];
const FARE=[0,170,170,210,240,240,240];
const fareTo=(i,from=HERE)=>FARE[Math.abs(i-from)];
const stopsAt=(kind,i)=>kind==='local'||RAPID.includes(i);
const KIND={local:'各駅停車',rapid:'快速'};
// 文字（ふりがなつき）。等幅の BIZ UDGothic で幅を計算する。max をこえるときは小さくする
const cw=(t,z)=>[...t].reduce((a,c)=>a+(/[ -~]/.test(c)?.5:1)*z,0);
function tx(s,x,y,z,{fill=C.ink,anchor='middle',w=700,max=0,rt=''}={}){
  const T=toks(s);let W=T.reduce((a,t)=>a+cw(t.t,z),0);if(max&&W>max){z=z*max/W;W=max}
  let p=anchor==='middle'?x-W/2:anchor==='end'?x-W:x,o='';
  for(const t of T){const l=cw(t.t,z);o+=`<text x="${p.toFixed(1)}" y="${y}" font-size="${z.toFixed(1)}" textLength="${l.toFixed(1)}">${esc(t.t)}</text>`;if(t.r)o+=`<text class="srt" x="${(p+l/2).toFixed(1)}" y="${(y-z*.98).toFixed(1)}" font-size="${Math.max(z*.46,10).toFixed(1)}" text-anchor="middle" font-weight="400">${t.r}</text>`;p+=l}
  return `<g class="stx" fill="${fill}" font-weight="${w}">${o}</g>`;
}
const rect=(x,y,w,h,f,r=0,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
// 画面の外まで続く帯（縦長でも横長でも、背景が切れない）
const ext=(y,h,f)=>rect(-1600,y,4200,h,f);
const move=(x,y,s,inner,id='')=>`<g ${id?`id="${id}"`:''} transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const SK=['#f3cfae','#eec39c','#dba77e','#f6d9bd'];
const CASTS={
  me:{skin:SK[0],hc:'#3a2c26',hair:'short',cl:'#2f6db5',lg:'#2b3448',bagc:'#e2a02b'},
  a:{skin:SK[1],hc:'#5a3a28',hair:'bob',cl:'#c96a4a',lg:'#4a5568',skirt:1},
  b:{skin:SK[2],hc:'#26262c',hair:'short',cl:'#5d8a66',lg:'#39424f'},
  c:{skin:SK[3],hc:'#7a4a2b',hair:'pony',cl:'#8c6bb0',lg:'#46506a'},
  d:{skin:SK[1],hc:'#2c2a33',hair:'side',cl:'#5b6470',lg:'#333b47',tie:1},
  old:{skin:SK[0],hc:'#c9ccd1',hair:'bun',cl:'#a35c7a',lg:'#6a5f6d',cane:1,skirt:1},
  staff:{skin:SK[1],hc:'#2c2a33',hair:'cap',cl:'#24407a',lg:'#1f2d52',tie:1}
};
// 人（足もとが 0,0。高さ約200）。v:'f' 前向き／'b' 後ろ向き
function folk(who,o={}){
  const p={...CASTS[who],v:'f',mood:'smile',arm:'',bag:'',...o},f=p.v==='f',S=p.skin,H=p.hc;
  const dk=c=>`color-mix(in srgb,${c} 82%,#000)`;
  const arm=(sx,mode)=>{const x=26*sx;const P={up:[[x,-120],[36*sx,-150],[33*sx,-200]],phone:[[x,-120],[42*sx,-104],[33*sx,-150]],fwd:[[x,-120],[34*sx,-96],[10*sx,-88]],out:[[x,-120],[44*sx,-104],[64*sx,-112]],'':[[x,-120],[33*sx,-96],[33*sx,-72]]}[mode]||[];
    return `<path d="M${P[0]}L${P[1]}L${P[2]}" fill="none" stroke="${dk(p.cl)}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${P[2][0]}" cy="${P[2][1]}" r="8" fill="${S}"/>`};
  const legs=p.skirt?`<path d="M-24-70H24L32-36H-32Z" fill="${p.lg}"/><path d="M-12-40V-8M12-40V-8" stroke="${S}" stroke-width="11"/>`:`<path d="M-13-72V-8M13-72V-8" stroke="${p.lg}" stroke-width="20"/>`;
  const shoes=`<path d="M-25 0q0-12 12-12t11 12ZM2 0q-1-12 11-12t12 12Z" fill="#20242e"/>`;
  const bagB=`<rect x="-24" y="-128" width="48" height="58" rx="13" fill="${p.bagc||'#e2a02b'}"/><rect x="-16" y="-98" width="32" height="22" rx="6" fill="${dk(p.bagc||'#e2a02b')}"/><path d="M-8-128q8-10 16 0" fill="none" stroke="${dk(p.bagc||'#e2a02b')}" stroke-width="4"/>`;
  const strap=`<path d="M-15-134V-84M15-134V-84" stroke="${dk(p.bagc||'#e2a02b')}" stroke-width="7"/>`;
  const torso=`<path d="M-28-126Q-16-138 0-138T28-126L27-66H-27Z" fill="${p.cl}"/>`;
  const am=p.arm==='up'||p.arm==='phone'||p.arm==='out'?['',p.arm]:p.arm==='fwd'?['fwd','fwd']:['',''];
  const hairB={short:'M-30-164Q-33-202 0-203T30-164L25-146Q0-138-25-146Z',bob:'M-33-160Q-36-203 0-204T33-160L34-136Q0-124-34-136Z',pony:'M-31-160Q-34-202 0-203T31-160Q30-146 20-140H-20Q-30-146-31-160Z',side:'M-31-160Q-34-202 0-203T31-160Q30-146 22-140H-22Q-30-146-31-160Z',bun:'M-31-160Q-34-201 0-202T31-160Q30-146 20-140H-20Q-30-146-31-160Z'};
  const hairF={short:'M-30-164Q-33-202 0-203T30-164Q24-180 12-184-6-178-20-184-27-178-30-164Z',bob:'M-33-138Q-40-203 0-204T33-138L25-140Q28-176 14-184-4-176-20-184-29-172-25-140Z',pony:'M-30-162Q-33-202 0-203T30-162Q26-182 6-188-10-174-24-174-29-170-30-162Z',side:'M-30-164Q-34-203 0-204T30-164Q28-180 20-184-4-178-18-186-27-178-30-164Z',bun:'M-30-162Q-33-201 0-202T30-162Q24-184 0-186T-30-162Z'};
  const cap=`<path d="M-32-176Q-34-204 0-206T32-176Z" fill="#1f3566"/><rect x="-33" y="-181" width="66" height="9" rx="4" fill="${f?C.line:'#1f3566'}"/>${f?`<path d="M-26-173Q0-160 26-173Z" fill="#131f3d"/><circle cx="0" cy="-190" r="5" fill="${C.yel}"/>`:''}`;
  const extra=p.hair==='pony'?`<path d="M${f?22:0}-192q34 4 26 ${f?34:58}q-20-6-24-30Z" fill="${H}"/>`:p.hair==='bun'?`<circle cx="0" cy="-206" r="12" fill="${H}"/>`:'';
  const eye={smile:'<path d="M-15-160q4-6 8 0M7-160q4-6 8 0"/>',normal:'<path d="M-11-163v5M11-163v5"/>',worry:'<path d="M-11-161v5M11-161v5M-17-170l8-3M17-170l-8-3"/>',sleep:'<path d="M-15-161q4 4 8 0M7-161q4 4 8 0"/>',talk:'<path d="M-11-163v5M11-163v5"/>'}[p.mood];
  const mo={smile:'<path d="M-6-149q6 6 12 0"/>',normal:'<path d="M-4-147h8"/>',worry:'<path d="M-6-146q6-5 12 0"/>',sleep:'<path d="M-3-146h6"/>',talk:'<ellipse cx="0" cy="-147" rx="4" ry="4.6"/>'}[p.mood];
  const head=f?`<circle cx="-29" cy="-162" r="5" fill="${S}"/><circle cx="29" cy="-162" r="5" fill="${S}"/><path d="M-28-168Q-28-196 0-196T28-168Q28-136 0-135T-28-168Z" fill="${S}"/>${p.hair==='cap'?`<path d="M-30-160Q-32-180-26-184H26Q32-180 30-160L25-172H-25Z" fill="${H}"/>`+cap:extra+`<path d="${hairF[p.hair]}" fill="${H}"/>`}<g fill="none" stroke="#2a2430" stroke-width="3" stroke-linecap="round">${eye}${mo}</g>`:
    `<rect x="-9" y="-146" width="18" height="16" fill="${S}"/>${p.hair==='cap'?`<path d="${hairB.short}" fill="${H}"/>`+cap:`<path d="${hairB[p.hair]}" fill="${H}"/>`+extra}`;
  const tie=f&&p.tie?`<path d="M-8-137L0-128 8-137Z" fill="#fff"/><path d="M0-129l5 6-3 26h-4l-3-26Z" fill="${C.line}"/>`:'';
  const cane=p.cane?`<path d="M36-74V-2M36-74q0-9-10-8" fill="none" stroke="#7a4f2a" stroke-width="6" stroke-linecap="round"/>`:'';
  const arms=arm(-1,am[0])+arm(1,am[1])+(p.arm==='phone'?`<rect x="26" y="-168" width="11" height="24" rx="3" fill="#20242e"/>`:'');
  if(f)return `${p.bag==='b'?`<rect x="-32" y="-126" width="64" height="50" rx="12" fill="${dk(p.bagc||'#e2a02b')}"/>`:''}${legs}${shoes}${torso}${tie}${p.bag==='b'?strap:''}${p.bag==='f'?arms+bagB:arms}${cane}${head}`;
  return `${legs}${shoes}${arms}${torso}${p.bag==='b'?bagB:p.bag==='f'?strap:''}${cane}${head}`;
}
// すわっている人（座面が 0,0）
function sitter(who,o={}){const p={...CASTS[who],mood:'normal',...o};const top=folk(who,{...o,arm:o.arm||'fwd',lg:'transparent',skirt:0});
  return `<svg x="-70" y="-146" width="140" height="146" viewBox="-70 -216 140 146" overflow="hidden">${top}</svg><path d="M-14 -4V20Q-14 26-14 32V66M14-4V20Q14 26 14 32V66" fill="none" stroke="${p.lg}" stroke-width="21" stroke-linejoin="round"/><path d="M-26 78q0-13 12-13t11 13ZM3 78q-1-13 11-13t12 13Z" fill="#20242e"/>`}
const shadow=(x,y,r=34)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.22}" fill="#17264a" opacity=".16"/>`;
const put=(who,x,y,s,o,id)=>move(x,y,s,shadow(0,0)+folk(who,o),id);
// ボタンの絵
const IC={back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',spk:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9.5q2.5 2.5 0 5M18 7q5 5 0 10"/>',mute:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM16 9.5l5 5M21 9.5l-5 5"/>',note:'<path d="M9 18V6l10-2v11"/><ellipse cx="6.5" cy="18" rx="2.6" ry="2.1"/><ellipse cx="16.5" cy="15.5" rx="2.6" ry="2.1"/>',help:'<path d="M8.5 9a3.5 3.5 0 117 0c0 2.6-3.5 2.8-3.5 5.6M12 18.6v.1"/>',redo:'<path d="M5 12a7 7 0 107-7H7M10 2L7 5l3 3"/>',bulb:'<path d="M9 17h6M10 20h4M8 14a6 6 0 118 0q-1 1-1 3H9q0-2-1-3Z"/>',stop:'<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/>',talk:'<path d="M4 5h16v11H11l-4 4v-4H4Z"/>',hand:'<path d="M9 12V5.500a1.500 1.500 0 013 0V11l5 1q2 .5 1.600 2.500L17.500 20H11L6.500 14.500q1-1.800 2.500-.5"/>'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const staffFace=(mood='smile')=>`<svg viewBox="-46 -212 92 92" aria-hidden="true">${folk('staff',{mood})}</svg>`;
// 絵の中のおせるところ。here=「ここ」の印を出す
const hot=(id,x,y,w,h,inner,label,{here,ok,no,r=16,hx,hy,up}={})=>`<g class="hot ${ok?'ok':''} ${no?'no':''}" role="button" tabindex="0" data-act="hot" data-arg="${id}" aria-label="${esc(label)}">${inner}<rect class="hit" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>${here&&!ok?`<g class="here"><rect class="hr" x="${x-7}" y="${y-7}" width="${w+14}" height="${h+14}" rx="${r+6}"/><g transform="translate(${hx??x+w/2} ${hy??(up?y+h+12:y-10)})"><g class="hb2"><path d="${up?'M-46 46h92v-36H12L0-6-12 10H-46Z':'M-46-46h92v36H12L0 6-12-10H-46Z'}" fill="${C.ink}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><text y="${up?37:-19}" text-anchor="middle" font-size="26" font-weight="700" fill="#fff">ここ</text></g></g></g>`:''}${ok?`<g transform="translate(${x+w-6} ${y+6})"><circle r="25" fill="${C.green}" stroke="#fff" stroke-width="4"/><path d="M-11 0l8 9 14-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`:''}</g>`;
