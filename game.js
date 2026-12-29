const $=id=>document.getElementById(id);
const NAMES=['Classroom','Library','Lab','Server room','Space station'],TIER=['Easy','Basic','Medium','Hard','Expert'];
const DECO=[['🪟','📐','🕒'],['📚','🕯️','📚'],['🧪','🔬','⚗️'],['🖥️','📡','💾'],['🪐','🚀','🌌']];
let open=1,lv,rm,time,limit,lives,score=0,hints,over,timer,moves=[],cur;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
open=get('open',1);let stars=get('stars',{}),badges=get('badges',[]),who='🧒',snd=get('snd',true),music=false,ac,st={m:0,h:0,u:0},beat=0;
function tone(f,d=.14,at=0,v=.08){try{ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.frequency.value=f;g.gain.value=v;o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx=(...f)=>{if(snd)f.forEach((x,i)=>tone(x,.14,i*.13))};
setInterval(()=>{if(music&&!document.hidden)tone([262,330,392,330,294,349,440,349][beat++%8],.3,0,.03)},400);
const HATS=['🐞','👑','🎩','🤠','🎓','⛑️','🧢','🎀'];let hat=get('hat','🐞');if(!HATS.includes(hat))hat='🐞';let pname=get('pname','');
function arena(){$('greet').textContent='Hi '+(pname||'coder');$('buddy').textContent=pname?`🐞 Nice to meet you, ${pname}!`:'🐞 Psst… what’s your name?'}
const bounce=e=>{e.classList.remove('boing');void e.offsetWidth;e.classList.add('boing')};
$('hello').onclick=()=>{const i=$('pin');pname=i.value.trim();put('pname',pname);arena();bounce($('greet'));if(!pname){bounce(i);i.focus();$('buddy').textContent='🐞 Type your name first!';sfx(220);return}sfx(523,659,784);$('buddy').textContent=`🎉 Ready, ${pname}? Catch those bugs!`;for(let n=0;n<14;n++){const c=document.createElement('span');c.className='spark';c.textContent=['⭐','🎉','🐞','✨'][n%4];c.style.setProperty('--x',(Math.random()*16-8)+'rem');c.style.setProperty('--y',(-2-Math.random()*7)+'rem');$('hello').parentNode.append(c);setTimeout(()=>c.remove(),900)}setTimeout(()=>$('levels').scrollIntoView({behavior:'smooth'}),900)};
$('pin').onkeydown=e=>{if(e.key==='Enter')$('hello').click()};
$('pin').value=pname;
function labels(){$('snd').innerHTML=snd?'🔊<br>Sound on':'🔇<br>Sound off';$('mus').innerHTML=music?'🎵<br>Music on':'🎵<br>Music off';
$('badges').textContent='🏅 Badges: '+(badges.join(', ')||'none yet');arena()}
function paint(){const v=$('code').value;$('nums').textContent=v.split('\n').map((x,i)=>i+1).join('\n');
$('hl').innerHTML=v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/("[^"\n]*"?)|\b(def|return|for|in|if|else|while|class|try|except|not|True|False)\b|\b(\d+)\b|\b(\w+)(?=\()/g,(m,q,k,d,f)=>`<span class="${q?'q':k?'k':d?'d':'f'}">${m}</span>`)+'\n'}
let frozen=0,used={};
function power(id,act){$(id).onclick=()=>{if(over||used[id])return;used[id]=true;$(id).disabled=true;act();sfx(660,880)}}
power('freeze',()=>{frozen=20;say('Time frozen for 20 seconds!','ok')});
power('life',()=>{lives++;hud();say('You got an extra life!','ok')});
power('radar',()=>{const g=cur.good.split('\n'),n=$('code').value.split('\n').findIndex((x,i)=>x.trimEnd()!==g[i]);say(n<0?'Radar: no different line found.':'Radar: check line '+(n+1)+'.')});
const start=l=>{score=0;st={m:0,h:0,u:0};used={};load(l,0)};
const hue=(l,r=0)=>(200+l*37+r*24)%360;
let done=get('done',{}),vt=null,vl=null;
const isDone=l=>done[l]>=5||l<open;
const ICON=['🏫','📚','🧪','🖥️','🚀'];
const el=(tag,cls,html,parent)=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;parent.append(e);return e};
function map(){stop();$('game').hidden=true;$('map').hidden=false;vt??=0;const box=$('levels');box.textContent='';
const chips=el('div','chips','',box);
TIER.forEach((n,t)=>{const b=el('button','',`<b>${ICON[t]}</b>${n}`,chips);b.setAttribute('aria-pressed',t===vt);b.onclick=()=>{vt=t;vl=null;map()}});
const first=vt*10+1,locked=l=>l%10!==1&&!isDone(l-1);
let next=first;while(next<first+9&&isDone(next))next++;
const card=el('div','glass',`<div>🔥 Continue playing<strong>Level ${vl||next}<br>${NAMES[vt]}</strong></div><em>${ICON[vt]}</em>`,box);
const got=l=>isDone(l)?5:done[l]||0;
el('button','go','Play now',card.firstChild).onclick=()=>{const l=vl||next,r=Math.min(got(l),4);start(l);load(l,r)};
el('h2','',vl?`Level ${vl} rooms`:'Levels',box);
const rail=el('div','rail','',box);
const add=(icon,name,sub,lock,go)=>{const b=el('button','',`<i>${lock?'🔒':icon}</i>${name}<small>${sub}</small>`,rail);b.disabled=lock;b.onclick=go};
if(vl){for(let r=0;r<5;r++)add('🚪','Room '+(r+1),r<got(vl)?'✅ Cleared':'Play',r>got(vl),()=>{start(vl);load(vl,r)})}
else for(let l=first;l<first+10;l++)add(l%10?ICON[vt]:'👾','Level '+l,'⭐'.repeat(stars[l]||0)||'5 rooms',locked(l),()=>{vl=l;map()});
labels()}
function party(){const w=$('win');w.hidden=false;$('wtitle').textContent=`Level ${lv} cleared!`;$('wtext').textContent=lv===50?`You beat all 50 levels! Score ${score}`:`Fantastic work, Bug Hunter! Score ${score}`;$('wtext').textContent+=' '+'⭐'.repeat(stars[lv]);$('go').hidden=lv===50;
for(let i=0;i<80;i++){const b=document.createElement('i'),left=i%2;b.className='bit';b.style.cssText=`background:hsl(${i*47} 90% 60%);${left?'left':'right'}:2rem;--x:${(left?1:-1)*Math.random()*80}vw;--y:${-30-Math.random()*55}vh;animation-delay:${Math.floor(i/40)*.7}s`;w.append(b);setTimeout(()=>b.remove(),3400)}
for(const side of ['left','right']){const p=document.createElement('span');p.className='popper bit-p';p.textContent='🎉';p.style[side]='1rem';if(side==='right')p.style.scale='-1 1';w.append(p);setTimeout(()=>p.remove(),3400)}
sfx(523,659,784,1047)}
function stop(){$('win').hidden=true;clearInterval(timer);moves.forEach(clearTimeout);moves=[]}
function hud(){$('time').textContent='⏱ '+time+'s';$('bar').value=time;$('lives').textContent='❤️'.repeat(lives)||'💔';$('score').textContent='Score '+score}
function say(t,c){$('msg').textContent=t;$('msg').style.color=c?`var(--${c})`:''}
function end(t,c){over=true;clearInterval(timer);$('run').disabled=$('hint').disabled=true;say(t,c)}
const HEAD=(x,y)=>`<circle cx="${x}" cy="${y}" r="19" fill="#ffc99a"/><path d="M${x-20} ${y+4}Q${x-23} ${y-25} ${x+4} ${y-23}Q${x+24} ${y-19} ${x+18} ${y-6}Q${x} ${y-14} ${x-8} ${y-5}L${x-10} ${y+6}Z" fill="#3b2a2a"/><circle cx="${x+9}" cy="${y}" r="2.6" fill="#23264a"/><path d="M${x+5} ${y+9}q5 4 10 0" fill="none" stroke="#23264a" stroke-width="2"/>`;
const DEV=`<svg class="sit" viewBox="0 0 132 128" role="img" aria-label="Developer working on a laptop"><g fill="#23264a"><rect x="14" y="52" width="9" height="48" rx="4"/><rect x="14" y="94" width="44" height="8" rx="4"/><rect x="32" y="100" width="7" height="22"/><rect x="19" y="120" width="34" height="6" rx="3"/></g><g class="dev"><rect x="26" y="52" width="28" height="44" rx="13" fill="#4f7dff"/>${HEAD(43,32)}<path d="M40 92H74V118" fill="none" stroke="#3a3f6b" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="81" cy="121" rx="11" ry="6" fill="#c22f3c"/><g class="oh" fill="none" stroke="#345fd1" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M34 63L13 48L29 20"/><path d="M46 63L71 49L57 20"/><g fill="#ffc99a" stroke="none"><circle cx="30" cy="18" r="6"/><circle cx="56" cy="18" r="6"/></g></g></g><g fill="#9a6a43" stroke="#23264a" stroke-width="2"><rect x="64" y="81" width="66" height="8" rx="3"/><rect x="117" y="89" width="7" height="37"/></g><path d="M76 78H108L119 52" fill="none" stroke="#23264a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><g class="type"><path d="M41 63L55 78L78 73" fill="none" stroke="#345fd1" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="81" cy="72" r="5" fill="#ffc99a"/></g></svg><svg class="run" viewBox="0 0 72 118" aria-hidden="true" fill="none" stroke-linecap="round"><path class="leg b" d="M32 74V108h9" stroke="#2c3054" stroke-width="11"/><path class="arm" d="M36 50V74" stroke="#345fd1" stroke-width="8"/><path d="M38 50L32 72" stroke="#4f7dff" stroke-width="23"/><path class="leg" d="M32 74V108h9" stroke="#3a3f6b" stroke-width="11"/><path class="arm b" d="M36 50V74" stroke="#4f7dff" stroke-width="8"/><g stroke="none">${HEAD(40,24)}</g></svg>`;
function load(l,r){stop();lv=l;rm=r;const t=Math.floor((l-1)/10),q=T[t][r](l);
const two=l%10===0||l%10>5||t>1,pick=two?[0,1]:[(l+r)%2];
let code=q[1]+'\n';cur={good:q[1],h:[]};
pick.forEach(i=>{const k=2+i*3;code=code.split(q[k]).join(q[k+1]);cur.h.push(q[k+2])});
limit=time=90+t*45;lives=3;hints=0;over=false;
$('map').hidden=true;$('game').hidden=false;
$('tag').textContent=TIER[t];$('title').textContent=`Level ${l}, room ${r+1} of 5`;$('task').textContent=`${q[0]} Bugs: ${pick.length}.`;
$('code').value=code.trimEnd();paint();$('hero').innerHTML=DEV;$('boss').hidden=l%10!==0;$('hp').value=5-r;$('bar').max=limit;
const s=$('scene');s.dataset.t=t;s.classList.remove('dark','oops');clearTimeout(s.t);s.style.setProperty('--wall',`hsl(${hue(l,r)} 42% ${66-t*9}%)`);s.style.setProperty('--leaf',`hsl(${(hue(l,r)+160)%360} 50% 32%)`);
$('deco').innerHTML=DECO[t].map(d=>`<span>${d}</span>`).join('');$('door').classList.remove('open');$('leaf').textContent=r+1;
const h=document.querySelector('.hero');h.style.animation='none';void h.offsetWidth;h.style.animation='';
$('run').disabled=$('hint').disabled=false;frozen=0;for(const id of ['freeze','life','radar'])$(id).disabled=!!used[id];say('');$('say').textContent=`🐞 ${NAMES[t]}. Find my bugs!`;hud();
try{$('want').textContent='Expected output: '+exec(cur.good)}catch(e){$('want').textContent='Expected output is not available. Reload the page.'}
timer=setInterval(()=>{if(frozen>0){frozen--;return}time--;hud();if(time<=0)end('Time’s up! Press Retry room.','bad')},1000)}
function exec(src){let out='';Sk.configure({output:s=>out+=s,execLimit:3000,__future__:Sk.python3,read:f=>{if(!Sk.builtinFiles.files[f])throw 'File not found';return Sk.builtinFiles.files[f]}});Sk.importMainWithBody('<stdin>',false,src,true);return out.trim()}
function fail(t){const sc=$('scene');sc.classList.add('oops');clearTimeout(sc.t);sc.t=setTimeout(()=>sc.classList.remove('oops'),3500);lives--;st.m++;sfx(220,150);score=Math.max(0,score-10);hud();const d=$('door');d.classList.remove('shake');void d.offsetWidth;d.classList.add('shake');$('say').textContent='🐞 Haha, wrong!';if(!lives)end(t+'\nNo lives left! Press Retry room.','bad');else say(t,'bad')}
$('run').onclick=()=>{if(over)return;if(!window.Sk){say('Python did not load. Reload the page.','bad');return}
const src=$('code').value;let want,got;
try{want=exec(cur.good);got=exec(src)}catch(e){fail('Error: '+e.toString());return}
if(got!==want||src.split('\n').length<cur.good.split('\n').length-1){fail('Your output: '+(got||'(nothing)')+'\nExpected: '+want);return}
score+=100+time;st.u+=(limit-time)/limit;sfx(523,659,784);if(lv%10===0)$('hp').value=4-rm;hud();$('scene').classList.remove('oops');$('door').classList.add('open');$('say').textContent='🐞 Oh no! I lost 😭';
done[lv]=Math.max(done[lv]||0,rm+1);put('done',done);const last=rm===4;let got3=0;if(last){const fast=st.u/5<.5;got3=1+(st.m<3)+(st.m===0&&fast);stars[lv]=Math.max(stars[lv]||0,got3);put('stars',stars);
for(const [ok,n] of [[!st.h,'No hint'],[fast,'Speed coder'],[!st.m,'Flawless'],[lv%10===0,'Boss slayer']])if(ok&&!badges.includes(n))badges.push(n);put('badges',badges)}if(last&&lv===open&&open<50){open++;try{localStorage.setItem('open',open)}catch(e){}}
end(last?(lv===50?'🏆 You beat all 50 levels!':`Level ${lv} cleared!`):'The door is open! Entering the next room...','ok');
moves=[setTimeout(()=>$('scene').classList.add('dark'),2800),setTimeout(()=>last?party():load(lv,rm+1),3400)]};
$('hint').onclick=()=>{if(hints<cur.h.length){score=Math.max(0,score-20);st.h++;say('Hint: '+cur.h[hints++]);hud()}};
$('reset').onclick=()=>load(lv,rm);$('back').onclick=()=>{vl=lv;vt=Math.floor((lv-1)/10);map()};$('wmap').onclick=()=>{vl=null;vt=Math.floor((lv-1)/10);map()};$('go').onclick=()=>start(lv+1);$('snd').onclick=()=>{snd=!snd;put('snd',snd);labels()};$('mus').onclick=()=>{music=!music;labels()};$('code').oninput=()=>{paint();const s=$('scene');s.classList.remove('oops');s.classList.add('typing');clearTimeout(s.k);s.k=setTimeout(()=>s.classList.remove('typing'),600)};$('home').onclick=()=>{vt=0;vl=null;map()};$('bdg').onclick=()=>{$('badges').hidden=!$('badges').hidden};
$('code').onkeydown=e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();e.target.setRangeText('    ',e.target.selectionStart,e.target.selectionEnd,'end');paint()}};map();
function fit(){const m=document.querySelector('main');m.style.zoom=1;const h=m.offsetHeight;if(h>innerHeight)m.style.zoom=Math.max(.55,innerHeight/h)}
new MutationObserver(fit).observe(document.querySelector('main'),{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});addEventListener('resize',fit);addEventListener('load',fit);fit();
