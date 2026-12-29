const el = id => document.getElementById(id)
const examples = [
 ['Field notes.zip','Direct file · 256 MB','16 parts · supported large files'],
 ['Midnight surf.mp4','Video · 1080p','Pick a quality available on the site'],
 ['After hours.mp3','Audio · MP3','Keep the sound from a supported video'],
 ['Lake at dawn.jpg','Photo · Pinterest','Share a pin and choose Photo']
]
const bars = Array.from({length:96},(_,i)=>{
 const b = document.createElement('i')
 b.style.height=(10+Math.abs(Math.sin(i*.15)*Math.cos(i*.28))*65+14*Math.cos(i*.56)**4)+'%'
 el('wave').append(b)
 return b
})
const play=el('play')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let progress=0, frame=0
function draw(p){
 progress=p
 bars.forEach((b,i)=>b.classList.toggle('on',i<bars.length*p))
 el('pct').textContent=Math.floor(p*100)+'%'
 el('fly').style.left=(p*93)+'%'
}
function run(active){
 cancelAnimationFrame(frame)
 play.textContent=active?'Ⅱ':progress===1?'↻':'▶︎'
 play.setAttribute('aria-label',active?'Pause sample transfer':'Play sample transfer')
 frame=0
 if(!active)return
 if(progress===1)draw(0)
 const start=performance.now()-progress*6500
 function tick(t){
  draw(reduced.matches?1:Math.max(0,Math.min((t-start)/6500,1)))
  if(progress===1)run(false)
  else frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
play.onclick=()=>run(!frame)
const tabs=[...el('examples').children]
tabs.forEach((button,i)=>button.onclick=()=>{
 tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 ;[el('filename').textContent,el('fileinfo').textContent,el('note').textContent]=examples[i]
 draw(0);run(true)
})
draw(.37)
