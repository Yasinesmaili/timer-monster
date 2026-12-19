const $ = id => document.getElementById(id);
const key = 'focus-quest-progress-v1', timerKey = 'focus-quest-timer-v1';
const defaults = {xp:0, sessions:0, minutes:0, defeated:0, hp:100, stage:1, sound:true, item:'sword'};
function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
function remove(key) { try { localStorage.removeItem(key); } catch {} }
function loadProgress() {
 const saved=read(key), data={...defaults};
 if (!saved || typeof saved !== 'object') return data;
 for (const field of ['xp','sessions','minutes','defeated']) if (Number.isSafeInteger(saved[field]) && saved[field]>=0) data[field]=saved[field];
 if (Number.isSafeInteger(saved.stage) && saved.stage>=1) data.stage=saved.stage;
 if (Number.isInteger(saved.hp) && saved.hp>0 && saved.hp<=100) data.hp=saved.hp;
 if (typeof saved.sound==='boolean') data.sound=saved.sound;
 if (['sword','shield','crown'].includes(saved.item)) data.item=saved.item;
 return data;
}
let progress=loadProgress();
const modes = {focus:{seconds:1500,label:'زمان تمرکز',note:'وقتشه بدرخشی ✨',button:'شروع تمرکز'},short:{seconds:300,label:'استراحت کوتاه',note:'یه کم استراحت کن ☕',button:'شروع استراحت'},long:{seconds:900,label:'استراحت بلند',note:'انرژی تازه بگیر 🌿',button:'شروع استراحت'}};
const items = [{id:'sword',level:1},{id:'shield',level:2},{id:'crown',level:3}];
let mode='focus', remaining=modes.focus.seconds, endTime=null, interval=null, runId=null;
const fa = n => new Intl.NumberFormat('fa-IR').format(n);
function save(){write(key,progress)}
function saveTimer(){write(timerKey,{mode,remaining,endTime,runId})}
function render(){
 const level=Math.floor(progress.xp/100)+1, xp=progress.xp%100;
 if (!items.some(item=>item.id===progress.item && level>=item.level)) progress.item='sword';
 $('stage').textContent=fa(progress.stage); $('monster-stage').textContent=fa(progress.stage); $('enemy-level').textContent=String(progress.stage).padStart(2,'0');
 const names=['سایه‌ی سرگردان','اژدهای مه‌آلود','نگهبان تاریکی','هیولای حواس‌پرتی']; $('monster-name').textContent=names[(progress.stage-1)%names.length];
 $('hp').textContent=fa(progress.hp); $('health-bar').style.width=progress.hp+'%'; $('xp').textContent=fa(xp); $('xp-bar').style.width=xp+'%'; $('level').textContent=fa(level); $('level-badge').textContent=fa(level); $('next-level').textContent=fa(level+1);
 $('sessions').textContent=fa(progress.sessions); $('minutes').textContent=fa(progress.minutes); $('defeated').textContent=fa(progress.defeated);
 items.forEach((item,index)=>{const el=$('reward'+(index+1)),unlocked=level>=item.level,selected=progress.item===item.id;el.classList.toggle('locked',!unlocked);el.classList.toggle('selected',selected);el.setAttribute('aria-pressed',String(selected));el.setAttribute('aria-disabled',String(!unlocked));el.querySelector('b').textContent=!unlocked?`سطح ${fa(item.level)}`:selected?'انتخاب شده':'انتخاب کن';});
 $('item-3d').className='item-3d '+progress.item;
 const sound=document.querySelector('.sound');sound.textContent=progress.sound?'♬':'♩';sound.title=progress.sound?'خاموش کردن صدای اعلان':'روشن کردن صدای اعلان';sound.setAttribute('aria-label',sound.title);sound.setAttribute('aria-pressed',String(progress.sound));
}
function draw(){let m=Math.floor(remaining/60), s=remaining%60; $('time').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'); document.title=(endTime?$('time').textContent+' | ':'')+'Focus Quest | سفر تمرکز'; $('start').innerHTML=endTime?'❚❚ <span>توقف موقت</span>':'▶ <span>'+(remaining===0 || remaining===modes[mode].seconds?modes[mode].button:'ادامه تایمر')+'</span>'; $('clock-caption').textContent=modes[mode].label;$('clock-note').textContent=modes[mode].note;document.querySelectorAll('.tab').forEach(t=>{const active=t.dataset.mode===mode;t.classList.toggle('active',active);t.setAttribute('aria-pressed',String(active))});}
function toast(text){const el=$('toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),4000)}
function stop(){clearInterval(interval);interval=null;endTime=null;runId=null;}
function finish(){const saved=read(timerKey);if(saved && saved.runId!==runId){restoreTimer();return}stop();remaining=0;saveTimer();if(mode==='focus'){progress=loadProgress();progress.sessions++;progress.minutes+=25;progress.xp+=25;progress.hp-=25;if(progress.hp<=0){progress.defeated++;progress.stage++;progress.hp=100;toast('پیروز شدی! هیولا شکست خورد و ۲۵ XP گرفتی 🎉')}else toast('آفرین قهرمان! یک ضربه زدی و ۲۵ XP گرفتی ⚔️');save();render()}else toast('استراحت تموم شد، آماده‌ی نبرد بعدی هستی؟ ✨'); if(progress.sound){try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.connect(gain);gain.connect(ctx.destination);osc.frequency.value=660;gain.gain.setValueAtTime(.08,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.5);osc.start();osc.stop(ctx.currentTime+.5);osc.onended=()=>ctx.close()}catch{}}draw()}
function tick(){if(!endTime)return;remaining=Math.max(0,Math.ceil((endTime-Date.now())/1000));if(!remaining)finish();else draw()}
$('start').addEventListener('click',()=>{if(endTime){tick();if(endTime){stop();saveTimer()}}else{if(remaining===0)remaining=modes[mode].seconds;endTime=Date.now()+remaining*1000;runId=Date.now().toString(36)+Math.random().toString(36).slice(2);saveTimer();interval=setInterval(tick,250)}draw()});
$('reset').addEventListener('click',()=>{stop();remaining=modes[mode].seconds;saveTimer();draw()});
document.querySelectorAll('.tab').forEach(tab=>tab.addEventListener('click',()=>{if(tab.dataset.mode===mode)return;stop();mode=tab.dataset.mode;remaining=modes[mode].seconds;saveTimer();draw()}));
document.querySelector('.sound').addEventListener('click',()=>{progress=loadProgress();progress.sound=!progress.sound;save();render()});
document.querySelectorAll('.reward').forEach(button=>button.addEventListener('click',()=>{progress=loadProgress();const item=items.find(i=>i.id===button.dataset.item);if(Math.floor(progress.xp/100)+1<item.level){toast(`این آیتم در سطح ${fa(item.level)} آزاد می‌شه 🔒`);return}progress.item=item.id;save();render();toast('تجهیزات قهرمان تغییر کرد ✨')}));
function restoreTimer(){const saved=read(timerKey);if(!saved || !Object.hasOwn(modes,saved.mode) || !Number.isInteger(saved.remaining) || saved.remaining<0 || saved.remaining>modes[saved.mode].seconds || (saved.endTime!==null && (!Number.isFinite(saved.endTime) || typeof saved.runId!=='string')))return;stop();mode=saved.mode;remaining=saved.remaining;endTime=saved.endTime;runId=saved.runId;if(endTime){tick();if(endTime)interval=setInterval(tick,250)}draw()}
// Other tabs follow the latest timer rather than each awarding the same session.
window.addEventListener('storage',event=>{if(event.key===key){progress=loadProgress();render()}else if(event.key===timerKey)restoreTimer()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&endTime)tick()});render();restoreTimer();draw();
