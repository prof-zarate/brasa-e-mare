import fs from 'fs';export default async({ev})=>{await ev(fs.readFileSync(new URL('./bot.js',import.meta.url),'utf8')+';0');
console.log(await ev(`[1,2,3,4,5,6].map(n=>{const b=joga(n);while(b.passo());return JSON.stringify(b.fim())}).join('\\n')`));
console.log(await ev(`{const b=joga(6);for(let i=0;i<120*20;i++)b.passo();JSON.stringify([G.f.plates,G.f.lifts,G.p.map(p=>[p.x,p.y,p.g,!!p.lift])])}`))}
