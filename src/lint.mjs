// 開発用：ふりがなのない漢字をさがす。引数をつけると、読みの一覧も出す
import fs from 'fs';const f=n=>fs.readFileSync(new URL(n+'.js',import.meta.url),'utf8');
const src=['art','scenes','data','app'].map(f).join('\n').replace(/^\s*\/\/.*$/gm,'').replace(/\/\/ .*$/gm,'').replace(/<p class="fine[^]*?<\/p>/g,'').replace(/\$\{[^{}]*\}/g,'〇');
const{toks}=new Function(f('ruby')+';return{toks}')();const m=new Set();let bad=0;
for(const s of src.match(/[ぁ-んァ-ヶ一-龥々ー、。0-9「」〇]+/g)){const t=toks(s);t.forEach((x,i)=>{if(x.r)m.add(x.t+'('+x.r+')'+(t[i+1]?.t||'').slice(0,2));else if(/[一-龥]/.test(x.t.replace(/[0-9〇]+[年月日時分秒]/g,''))){bad++;console.log('×',x.t,'←',s)}})}
console.log('ふりがなのない漢字',bad);if(process.argv[2])console.log([...m].sort().join(' '));
