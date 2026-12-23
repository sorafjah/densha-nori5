// src/ の部品を1つの index.html にまとめる：node src/build.mjs
import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const d=path.dirname(fileURLToPath(import.meta.url)),r=f=>fs.readFileSync(path.join(d,f),'utf8');
const js=['ruby','art','scenes','voice','data','app'].map(f=>r(f+'.js')).join('\n');
const ver=process.argv[2]||new Date().toISOString().slice(0,10).replace(/-/g,'');
fs.writeFileSync(path.join(d,'../index.html'),r('index.src.html').replace('/*CSS*/',()=>r('style.css')).replace('/*VER*/',ver).replace('/*JS*/',()=>js));
console.log('ok',js.length);
