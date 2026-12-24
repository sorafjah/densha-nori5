// ── 効果音と読み上げ ──
const store={get(k,d){try{const v=localStorage.getItem('nori5_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('nori5_'+k,JSON.stringify(v))}catch(e){}}};
let soundOn=store.get('sound',true);
let ac=null;
function audio(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;ac=new A()}if(ac.state!=='running')ac.resume()}catch(e){}return ac}
const SFX={
  tone(f,t,d,v=.07,type='sine'){if(!soundOn||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.015);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02)}catch(e){}},
  tap(){this.tone(620,0,.09,.04)},good(){this.tone(523,0,.28);this.tone(659,.1,.28);this.tone(784,.2,.45)},think(){this.tone(392,0,.35,.05);this.tone(440,.16,.4,.05)},
  coin(){this.tone(1320,0,.12,.05);this.tone(1760,.07,.2,.05)},gate(){this.tone(1568,0,.16,.07)},door(){this.tone(740,0,.3,.05);this.tone(587,.28,.5,.05)},fan(){[523,659,784,1047].forEach((f,i)=>this.tone(f,i*.12,.4,.06))},
  noise(sec,f0,vol,env){if(!soundOn||!ac)return;try{const n=ac.sampleRate*sec|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*env(i/n);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=f0;g.gain.value=vol;s.connect(f).connect(g).connect(ac.destination);s.start()}catch(e){}},
  train(){this.noise(3.4,420,.16,p=>Math.sin(Math.min(1,p*1.1)*Math.PI))},run(){this.noise(4.2,260,.13,p=>Math.sin(p*Math.PI)*(.7+.3*Math.sin(p*60)))}
};
// 読み上げ：ぴよよみあげ（sorafjah.github.io/tts/）の声。用意ができるまで・使えないときは端末の声
const Voice={w:null,state:'none',id:0,wait:new Map(),node:null,ja:null,run:0,playing:false,WAIT:15000,late:0,subs:[],jm:null,
  init(){const pick=()=>{try{const v=speechSynthesis.getVoices();this.ja=v.find(x=>x.lang==='ja-JP'&&x.localService)||v.find(x=>/^ja/.test(x.lang))||null;this.jm=v.find(x=>/^ja/.test(x.lang)&&/Otoya|Hattori|Ichiro|Keita/i.test(x.name))||null}catch(e){}};pick();try{speechSynthesis.addEventListener('voiceschanged',pick)}catch(e){}},
  load(){if(this.state!=='none')return;this.state='loading';
    try{const base=new URL('/tts/',location.href);if(!/^http/.test(base.protocol))throw 0;
      const w=this.w=new Worker(new URL('assets/tts.worker.js',base),{type:'module'});
      w.onmessage=({data:m})=>{if(m.type==='ready'){this.state='ready';this.tell()}else if(m.type==='init-error'){this.state='error';this.fail()}else if(m.type==='audio'){this.wait.get(m.id)?.(m);this.wait.delete(m.id)}else if(m.type==='speak-error'){this.wait.get(m.id)?.(null);this.wait.delete(m.id)}};
      w.onerror=()=>{this.state='error';this.fail()};
      w.postMessage({type:'init',model:{url:new URL('models/chibi-tts-oneesan-int4.gguf',base).href,sha256:'b7e62f7cca89b875d5cdd4d6bb6bb857cc5bbb11abed5bf267f8f3b594f136f2'}});
    }catch(e){this.state='error';this.fail()}},
  tell(){const L=this.subs;this.subs=[];L.forEach(f=>f())},
  // 声の用意の途中なら待つ。WAITをこえたら、その後は端末の声でつなぐ
  up(){return new Promise(r=>{if(this.state!=='loading'||this.late)return r();const t=setTimeout(()=>{this.late=1;r()},this.WAIT);this.subs.push(()=>{clearTimeout(t);r()});toast('声を準備しているよ。少し待ってね。')})},
  fail(){this.tell();for(const f of this.wait.values())f(null);this.wait.clear()},
  make(text,v){return new Promise(r=>{const id=++this.id;this.wait.set(id,r);try{this.w.postMessage({type:'speak',id,text,voice:v==='m'?'yamato':'oneesan',speed:.95})}catch(e){this.wait.delete(id);r(null)}})},
  dev(text,v){return new Promise(r=>{let done=0;const end=()=>{if(!done){done=1;clearTimeout(to);r()}};const to=setTimeout(end,2500+text.length*330);try{const u=new SpeechSynthesisUtterance(text);u.lang='ja-JP';u.rate=.9;const jv=v==='m'&&this.jm||this.ja;if(jv)u.voice=jv;if(v==='m'&&!this.jm)u.pitch=.6;u.onend=end;u.onerror=end;this._u=u;speechSynthesis.speak(u)}catch(e){end()}})},
  play(m){return new Promise(r=>{try{const b=ac.createBuffer(1,m.audio.length,m.sampleRate);b.copyToChannel(m.audio,0);const n=ac.createBufferSource();n.buffer=b;n.connect(ac.destination);n.onended=()=>r();this.node=n;n.start()}catch(e){r()}})},
  stop(){this.run++;this.playing=false;try{speechSynthesis.cancel()}catch(e){}if(this.node){try{this.node.onended=null;this.node.stop()}catch(e){}this.node=null}document.querySelectorAll('.reading').forEach(e=>e.classList.remove('reading'));if(typeof readBtn==='function')readBtn()},
  // items:[{el,text}]。タップの中で呼ぶこと（iPadの音の解錠のため、最初に無音を出す）
  async read(items){this.stop();audio();try{const u=new SpeechSynthesisUtterance('');speechSynthesis.speak(u)}catch(e){}this.load();const me=++this.run;this.playing=true;readBtn();items[0].el.classList.add('reading');await this.up();if(me!==this.run)return;
    let next=null;const mk=i=>this.state==='ready'&&items[i]?this.make(items[i].text,items[i].v):null;
    for(let i=0;i<items.length;i++){if(me!==this.run)return;const{el,text,v}=items[i];document.querySelectorAll('.reading').forEach(e=>e.classList.remove('reading'));el.classList.add('reading');el.scrollIntoView({block:'nearest',behavior:'smooth'});
      const cur=next||mk(i);next=null;let m=cur?await cur:null;if(me!==this.run)return;if(m){next=mk(i+1);await this.play(m)}else await this.dev(text,v)}
    if(me===this.run)this.stop()}
};
// 声の使い分け：男性の絵の人の言葉は v:'m'（やまと）、女性の絵の人の言葉と、説明の文は「おねえさん」
Voice.init();
