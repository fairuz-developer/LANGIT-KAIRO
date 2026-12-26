import {BOT} from './bot.mjs';
// layar ponsel: obrolan, laga, memasak, menu
export default async({snap,ev})=>{const n=process.env.N;await ev(BOT+';0');await ev(async()=>{const G=game,S=G.save;G.enter();S.sel=G.missions.map(m=>m.id);S.m=S.sel.length;S.skill={cepat:1,pintar:1,kuat:1};S.sp=2;S.money=500;G.after();G.acara.t=1e9;G.setTime(17);G.player.tp(203,42,0);G.settle();await simUntil(()=>false,1)});
await ev(async()=>{game.warga.ngobrol('Aisyah');await simUntil(G=>G.ui.cb,12,G=>{if(!G.ui.cb)bot(G)})});await snap(n+'1');
await ev(async()=>{game.botAns=l=>l.length-1;await simUntil(G=>!G.mission,30,bot);const G=game;G.player.tp(150,-11,-1.57);G.settle();await simUntil(()=>false,.5);for(let k=0;k<20&&!G.mission;k++)G.acara.mulai('preman');await simUntil(G=>G.ui.cb,25,G=>{if(!G.ui.cb)bot(G)});G.botAns=()=>0;await simUntil(G=>G.aksi.T,25,bot);await simUntil(G=>G.aksi.l.some(e=>e.st==='ancang'&&e.t>.15),8,()=>{})});await snap(n+'2');
await ev(async()=>{const G=game;G.abort();await simUntil(()=>false,1);G.ui.mini({k:'masak',judul:'Santannya mulai berminyak…',zona:[.35,.6],v:.5,isi:.4,ket:'Tahan layar untuk mengaduk, lepas agar panas naik'});await simUntil(()=>false,.1)});await snap(n+'3');
for(const [i,t] of [[4,'skill'],[5,'kawan'],[6,'misi'],[7,'peta']]){await ev(async t=>{game.ui.mini();game.ui.menu(t);await simUntil(()=>false,.1)},t);await snap(n+i)}}
