const $ = id => document.getElementById(id);
const key = 'focus-quest-progress-v1';
const defaults = {xp:0, sessions:0, minutes:0, defeated:0, hp:100, stage:1, sound:true};
let progress;
try { progress = {...defaults,...JSON.parse(localStorage.getItem(key) || '{}')}; } catch { progress = {...defaults}; }
const modes = {focus:{seconds:1500,label:'زمان تمرکز',note:'وقتشه بدرخشی ✨',button:'شروع تمرکز'},short:{seconds:300,label:'استراحت کوتاه',note:'یه کم استراحت کن ☕',button:'شروع استراحت'},long:{seconds:900,label:'استراحت بلند',note:'انرژی تازه بگیر 🌿',button:'شروع استراحت'}};
let mode='focus', remaining=modes.focus.seconds, endTime=null, interval=null;
const fa = n => new Intl.NumberFormat('fa-IR').format(n);
function save(){try{localStorage.setItem(key,JSON.stringify(progress))}catch{}}
function render(){
 const level=Math.floor(progress.xp/100)+1, xp=progress.xp%100;
 $('stage').textContent=fa(progress.stage); $('monster-stage').textContent=fa(progress.stage); $('enemy-level').textContent=String(progress.stage).padStart(2,'0');
 const names=['سایه‌ی سرگردان','اژدهای مه‌آلود','نگهبان تاریکی','هیولای حواس‌پرتی']; $('monster-name').textContent=names[(progress.stage-1)%names.length];
 $('hp').textContent=progress.hp; $('health-bar').style.width=progress.hp+'%'; $('xp').textContent=fa(xp); $('xp-bar').style.width=xp+'%'; $('level').textContent=fa(level); $('level-badge').textContent=fa(level); $('next-level').textContent=fa(level+1);
 $('sessions').textContent=fa(progress.sessions); $('minutes').textContent=fa(progress.minutes); $('defeated').textContent=fa(progress.defeated);
 for(const [id,lvl] of [['reward2',2],['reward3',3]]){const el=$(id);el.classList.toggle('locked',level<lvl);el.querySelector('b').textContent=level>=lvl?'آزاد شده':`سطح ${fa(lvl)}`;}
 document.querySelector('.sound').textContent=progress.sound?'♬':'♩'; document.querySelector('.sound').title=progress.sound?'خاموش کردن صدای اعلان':'روشن کردن صدای اعلان';
}
function draw(){let m=Math.floor(remaining/60), s=remaining%60; $('time').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'); document.title=(endTime?$('time').textContent+' | ':'')+'Focus Quest | سفر تمرکز'; $('start').innerHTML=endTime?'❚❚ <span>توقف موقت</span>':'▶ <span>'+(remaining===modes[mode].seconds?modes[mode].button:'ادامه تایمر')+'</span>';}
function toast(text){const el=$('toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),4000)}
function stop(){clearInterval(interval);interval=null;endTime=null;}
function finish(){stop();remaining=0;if(mode==='focus'){progress.sessions++;progress.minutes+=25;progress.xp+=25;progress.hp-=25;if(progress.hp<=0){progress.defeated++;progress.stage++;progress.hp=100;toast('پیروز شدی! هیولا شکست خورد و ۲۵ XP گرفتی 🎉')}else toast('آفرین قهرمان! یک ضربه زدی و ۲۵ XP گرفتی ⚔️');save();render()}else toast('استراحت تموم شد، آماده‌ی نبرد بعدی هستی؟ ✨'); if(progress.sound){try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.connect(gain);gain.connect(ctx.destination);osc.frequency.value=660;gain.gain.setValueAtTime(.08,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.5);osc.start();osc.stop(ctx.currentTime+.5)}catch{}}draw()}
function tick(){remaining=Math.max(0,Math.ceil((endTime-Date.now())/1000));if(!remaining)finish();else draw()}
$('start').addEventListener('click',()=>{if(endTime){tick();if(endTime)stop()}else{if(remaining===0)remaining=modes[mode].seconds;endTime=Date.now()+remaining*1000;interval=setInterval(tick,250)}draw()});
$('reset').addEventListener('click',()=>{stop();remaining=modes[mode].seconds;draw()});
document.querySelectorAll('.tab').forEach(tab=>tab.addEventListener('click',()=>{if(tab.dataset.mode===mode)return;stop();mode=tab.dataset.mode;remaining=modes[mode].seconds;document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===tab));$('clock-caption').textContent=modes[mode].label;$('clock-note').textContent=modes[mode].note;draw()}));
document.querySelector('.sound').addEventListener('click',()=>{progress.sound=!progress.sound;save();render()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&endTime)tick()});render();draw();
