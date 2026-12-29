// Standalone motion study. Run with Node 24 after npm ci. The fixture data lives only here.
import fs from 'node:fs';
import * as motion from '../../components/brand/flight.ts';
import { ICON_PATHS } from '../../components/icons.generated.ts';
const asset=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const jet=asset('assets/brand/siphon-jet.png','image/png');
const font=file=>asset('node_modules/@expo-google-fonts/'+file+'.ttf','font/ttf');
const icon=(name,size=24)=> {
  if(!ICON_PATHS[name])throw Error(name);
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><path d="${ICON_PATHS[name]}"/></svg>`;
};
const rows=[
  ['video','Glaciers of Iceland · 4K.mp4','62%  ·  8.1 MB/s','186 / 300 MB',62],
  ['image','Pinterest · Kyoto garden.jpg','Done in under 1 s','2.4 MB',100],
  ['video','Northern lights.mp4','Done in 9 s','84.2 MB',100],
  ['audio','Ocean at dusk.opus','Done in 2 s','10.4 MB',100],
  ['archive','Weekend photos.zip','Done in 12 s','112 MB',100],
  ['doc','Trip notes.pdf','Done in under 1 s','654 KB',100],
];
const out=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Siphon · Header motion study</title><style>
@font-face{font-family:Inter;src:url(${font('inter/600SemiBold/Inter_600SemiBold')})}
@font-face{font-family:Silk;src:url(${font('silkscreen/400Regular/Silkscreen_400Regular')})}
*{box-sizing:border-box}body{background:#05070a;color:#f1f5f9;margin:0;font:12px Inter;--active:#00e5ff}
main{position:relative;margin:auto;max-width:384px;height:100dvh;overflow:hidden}
header,article,nav,.filters,footer,aside,button,.filters div,.filters span{display:flex;align-items:center}
header{height:56px;border-bottom:1px solid #232833;gap:8px;padding:0 14px 0 12px}
header span{font:15px Silk;flex:auto} header svg+svg{margin-left:12px}
button{position:relative;width:${motion.JET_RATIO*34}px;height:44px;cursor:pointer;padding:0;border:0;background:none}
#jet{position:absolute;left:0;top:5px;width:100%;height:34px}#jet img{position:absolute;right:0;height:100%;top:0}
i,b{position:absolute;display:block;transform-origin:right center}i{background:linear-gradient(90deg,transparent 0%,#01e5ef 65%,white);clip-path:polygon(0 50%,100% 0,100% 100%)}b{background:#01e5ef;border-radius:10px}
.filters{gap:8px;padding:8px 16px 12px;white-space:nowrap}
.filters div{height:44px;border-radius:24px;background:#0d1117;border:1px solid #252d39;padding:0 12px 0 16px;gap:8px;font-size:11px}
.filters div:first-child{border-color:var(--active);background:#062329;color:var(--active)}
.filters span{border-radius:7px;padding:4px 6px;background:#ffffff0a;color:#8b949e;font-size:10px}
.filters div:first-child span{background:#00e5ff22;color:inherit}
article{margin:0 16px 8px;height:104px;border-radius:14px;background:#0d1117;border:1px solid #27303c;padding:12px 14px;gap:14px}
article>svg:first-child{color:#939ca7}section{flex:1;min-width:0}h3{margin:0;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}aside{font-size:10px;color:var(--active);justify-content:space-between}
.bar{height:6px;border-radius:6px;background:#252e37;margin:23px 0 9px}
.bar div{border-radius:6px;background:var(--active);height:100%}
nav{position:absolute;left:0;right:0;bottom:0;height:64px;background:#07090d;border-top:1px solid #252932;justify-content:space-around}
nav div{width:25%;font-size:10px;text-align:center}
nav span{display:flex;align-items:center;justify-content:center;margin:0 auto 4px;border-radius:11px;width:56px;height:28px;color:#929daa}nav div:first-child span{color:var(--active);background:#062a31}
footer{position:absolute;right:16px;bottom:80px;width:56px;height:56px;border-radius:17px;justify-content:center;background:var(--active);color:#05070a}
</style></head><body><main>
<header><button title="Tap to launch" aria-label="Launch jet"><div id="jet"><img src="${jet}" alt=""></div></button><span>SIPHON</span>${icon('sort',20)}${icon('search',20)}</header>
<div class="filters"><div>All <span>6</span></div><div>Downloading <span>1</span></div><div>Seeding <span>0</span></div><div>Paused <span>0</span></div></div>
${rows.map(([kind,title,state,size,pct])=>`<article>${icon('file-'+kind)}<section><h3>${title}</h3><div class="bar"><div style="width:${pct}%"></div></div><aside>${state}<strong>${size}</strong></aside></section>${icon(pct===100?'external':'pause',18)}</article>`).join('')}
<nav>${['Transfers','Search','Browser','Settings'].map(x=>'<div><span>'+icon(x.toLowerCase(),20)+'</span>'+x+'</div>').join('')}</nav><footer>${icon('plus',26)}</footer>
</main>
<script>
const m=${JSON.stringify(motion)}, flightPath=${motion.flightPath.toString()};
const plane=document.querySelector('#jet'), btn=document.querySelector('button'), screen=document.querySelector('main');
const sparks=m.trails.map(({y,length,offset,alpha},i)=>{
 const wing=i===0||i===3,w=length*34,h=34*(wing?.06:.105),end=(m.JET_RATIO-1+(wing?.28:.21))*34,center=y*34-h/2;
 const a=plane.appendChild(document.createElement('i')), b=plane.appendChild(document.createElement('b'));
 a.style.cssText='top:'+center+'px;left:'+(end-w)+'px;width:'+w+'px;height:'+h+'px';
 b.style.cssText='top:'+(center+(wing?-h:h))+'px;left:'+(end-w*.57)+'px;width:'+w*.34+'px;height:0.8px';
 return {a,b,w,offset,alpha};
});
function mix(t,x,y){for(let i=1;i<x.length;i++)if(t<=x[i])return y[i-1]+(y[i]-y[i-1])*(t-x[i-1])/(x[i]-x[i-1]);return y.at(-1)}
function draw(phase,launching){
 const dx=launching?mix(phase,m.launchTimes,flightPath(12+34*m.JET_RATIO,screen.clientWidth-12+34,34)):mix(phase,m.cruiseTimes,m.drift)*34;
 plane.style.transform='translateX('+dx+'px)';
 const k=mix(phase,m.cruiseTimes,m.thrust);
 for(const {a,b,w,offset,alpha} of sparks){
  a.style.opacity=k;a.style.transform='scaleX('+k+')';
  b.style.opacity=mix(phase,[0,offset,offset+.04,offset+.17,1],[0,0,alpha,0,0]);
  b.style.transform='translateX('+mix(phase,[0,offset,offset+.17,1],[0,0,-w*.48,-w*.48])+'px)';
 }
}
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
let start=performance.now(),boost=-1;
function loop(now){
 if(reduce.matches)draw(0,false);
 else if(boost>=0&&now-boost<m.LAUNCH_MS)draw(Math.max(0,now-boost)/m.LAUNCH_MS,true);
 else draw((now-start)%m.CRUISE_MS/m.CRUISE_MS,false);
 requestAnimationFrame(loop);
}
btn.onclick=()=>{const now=performance.now();if(boost===-1||now-boost>=m.LAUNCH_MS)boost=now};
if(location.hash!=='#record')requestAnimationFrame(loop);
window.pose=t=>t<2400?draw((t%1200)/1200,false):t<3350?draw((t-2400)/950,true):draw(((t-3350)%1200)/1200,false);
</script></body></html>`;
fs.writeFileSync(process.argv[2] || 'Siphon-motion.html', out);
