var qs=function(s){return document.querySelector(s)}
var qa=function(s){return Array.from(document.querySelectorAll(s))}
var app=qs('#app')
var screenStart=qs('#screen-start')
var screenLevels=qs('#screen-levels')
var screenGame=qs('#screen-game')
var btnStart=qs('#btn-start')
var btnLevels=qs('#btn-levels')
var btnBackStart=qs('#btn-back-start')
var hudLevel=qs('#hud-level')
var hudDistance=qs('#hud-distance')
var hudCoins=qs('#hud-coins')
var hudBest=qs('#hud-best')
var btnPause=qs('#btn-pause')
var btnVolume=qs('#btn-volume')
var btnVolumeIngame=qs('#btn-volume-ingame')
var overlayPause=qs('#overlay-pause')
var overlayComplete=qs('#overlay-complete')
var overlayGameOver=qs('#overlay-gameover')
var btnResume=qs('#btn-resume')
var btnExit=qs('#btn-exit')
var btnNext=qs('#btn-next')
var btnRetry=qs('#btn-retry')
var btnLevelMenu=qs('#btn-level-menu')
var btnRestart=qs('#btn-restart')
var ratingStars=qa('#rating .star')
var hint=qs('#hint')
var playfield=qs('#playfield')
var layerBack=qs('#layer-back')
var layerMid=qs('#layer-mid')
var layerFront=qs('#layer-front')
var canvasBg=qs('#canvas-bg')
var ctxBg=canvasBg.getContext('2d')
var ground=qs('#ground')
var obstaclesLayer=qs('#obstacles')
var playerEl=qs('#player')
var effectsLayer=qs('#effects')
var touchLeft=qs('#touch-left')
var touchRight=qs('#touch-right')
var touchCenter=qs('#touch-center')
var hudHealthFill=qs('#hud-health-fill')
var audioEnabled=true
var ac=null
var bgmGain=null
var sfxGain=null
function audioInit(){if(ac)return;ac=new (window.AudioContext||window.webkitAudioContext)();bgmGain=ac.createGain();sfxGain=ac.createGain();bgmGain.gain.value=.18;sfxGain.gain.value=.32;bgmGain.connect(ac.destination);sfxGain.connect(ac.destination)}
function playTone(freq,dur,type,gain){if(!audioEnabled||!ac)return;var o=ac.createOscillator();var g=ac.createGain();o.type=type||'sawtooth';o.frequency.value=freq;g.gain.value=gain||.3;o.connect(g);g.connect(sfxGain);var t=ac.currentTime;o.start(t);g.gain.setTargetAtTime(0,t+dur*.6,.08);o.stop(t+dur)}
function playJump(){if(!audioEnabled||!ac)return;var t=ac.currentTime;var dur=.24;var buffer=ac.createBuffer(1,ac.sampleRate*dur,ac.sampleRate);var data=buffer.getChannelData(0);for(var i=0;i<data.length;i++){data[i]=(Math.random()*2-1)*(1-i/data.length)}var src=ac.createBufferSource();src.buffer=buffer;var hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=280;var bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(700,t);bp.frequency.linearRampToValueAtTime(1800,t+dur*.8);bp.Q.value=0.9;var g=ac.createGain();g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(0.38,t+.05);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);src.playbackRate.setValueAtTime(1.0,t);src.playbackRate.linearRampToValueAtTime(1.25,t+dur*.8);src.connect(hp);hp.connect(bp);bp.connect(g);g.connect(sfxGain);src.start(t);src.stop(t+dur)}
function playSlide(){playTone(220,.1,'sine',.25)}
function playCoin(){if(!audioEnabled||!ac)return;var t=ac.currentTime;var freqs=[1320,1760,1480];for(var i=0;i<3;i++){var o=ac.createOscillator();var g=ac.createGain();o.type='triangle';o.frequency.value=freqs[i];g.gain.value=.35;o.connect(g);g.connect(sfxGain);var tt=t+i*0.06;o.start(tt);g.gain.setValueAtTime(.35,tt);g.gain.exponentialRampToValueAtTime(0.0001,tt+.12);o.stop(tt+.12)}}
function playDeath(){if(!audioEnabled||!ac)return;var t=ac.currentTime;var o=ac.createOscillator();var g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(240,t);o.frequency.exponentialRampToValueAtTime(70,t+.35);g.gain.value=.4;o.connect(g);g.connect(sfxGain);o.start(t);g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(0.0001,t+.4);o.stop(t+.4);var buffer=ac.createBuffer(1,ac.sampleRate*.35,ac.sampleRate);var data=buffer.getChannelData(0);for(var i=0;i<data.length;i++){data[i]=(Math.random()*2-1)*(1-i/data.length)}var src=ac.createBufferSource();src.buffer=buffer;var gn=ac.createGain();gn.gain.value=.25;var bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=140;src.connect(bp);bp.connect(gn);gn.connect(sfxGain);src.start(t);src.stop(t+.35)}
function playClear(){playTone(990,.16,'square',.3);setTimeout(function(){playTone(1320,.16,'square',.3)},120)}
var bgmNodes=[]
var bgmTimer=null
function startBgm(){if(!audioEnabled||!ac)return;stopBgm();var tempo=132;var beat=60/tempo;var i=0;bgmTimer=setInterval(function(){var t=ac.currentTime;var roots=[196,220,246.94,220];var mel=[392,440,493.88,440];var r=roots[i%roots.length];var m=mel[i%mel.length];var o1=ac.createOscillator();var g1=ac.createGain();o1.type='triangle';o1.frequency.value=r;g1.gain.value=.14;o1.connect(g1);g1.connect(bgmGain);o1.start(t);g1.gain.setValueAtTime(.14,t);g1.gain.exponentialRampToValueAtTime(0.0001,t+beat*1.2);o1.stop(t+beat*1.2);var o2=ac.createOscillator();var g2=ac.createGain();o2.type='square';o2.frequency.value=m;g2.gain.value=.12;o2.connect(g2);g2.connect(bgmGain);o2.start(t);g2.gain.setValueAtTime(.12,t);g2.gain.exponentialRampToValueAtTime(0.0001,t+beat*.9);o2.stop(t+beat*.9);i++},beat*1000)}
function stopBgm(){if(bgmTimer){try{clearInterval(bgmTimer)}catch(e){}bgmTimer=null}bgmNodes.forEach(function(n){try{n.stop()}catch(e){}});bgmNodes=[]}
function setAudioEnabled(v){audioEnabled=v;if(!v)stopBgm();else startBgm();btnVolume.textContent=v?'🔊':'🔈';btnVolumeIngame.textContent=v?'🔊':'🔈'}
var state={coinsTotal:0,best:0,unlocked:1}
function loadState(){try{var s=JSON.parse(localStorage.getItem('neonrush_state')||'{}');if(s&&typeof s==='object'){state.coinsTotal=s.coinsTotal||0;state.best=s.best||0;state.unlocked=s.unlocked||1}}catch(e){}hudBest.textContent=state.best}
function saveState(){localStorage.setItem('neonrush_state',JSON.stringify(state))}
var levelIndex=0
var level=null
var levels=[
{name:'熱身關',speed:280,goal:900,spawn:{bomb:.8,coin:.6,rock:.2},features:{slide:false,doubleJump:false}},
{name:'熟悉跳躍',speed:320,goal:1100,spawn:{bomb:.7,platform:.3,coin:.7,rock:.25},features:{doubleJump:true}},
{name:'引入滑鏟',speed:360,goal:1200,spawn:{bomb:.6,mLaser:.4,platform:.25,coin:.7,rock:.25},features:{slide:true,doubleJump:true}},
{name:'節奏變化',speed:340,goal:1300,spawn:{bomb:.7,rock:.35,mPlatform:.25,coin:.6},features:{bursts:true,doubleJump:true}},
{name:'陷阱關',speed:380,goal:1400,spawn:{bomb:.6,fake:.25,mLaser:.35,coin:.6,rock:.35},features:{doubleJump:true,slide:true}},
{name:'高速節奏',speed:420,goal:1500,spawn:{bomb:.75,rock:.45,coin:.6},features:{doubleJump:true,slide:true}},
{name:'動態障礙',speed:440,goal:1600,spawn:{bomb:.6,mLaser:.6,mPlatform:.4,rock:.4,coin:.6},features:{doubleJump:true,slide:true}},
{name:'記憶與反應',speed:480,goal:1700,spawn:{bomb:.65,invisible:.5,rock:.45,coin:.6},features:{doubleJump:true,slide:true}},
{name:'綜合考驗',speed:500,goal:1800,spawn:{bomb:.7,mLaser:.5,mPlatform:.4,invisible:.3,rock:.5,coin:.7},features:{doubleJump:true,slide:true}},
{name:'終極挑戰',speed:560,goal:2000,spawn:{boss:.1,collapse:.5,mLaser:.5,bomb:.6,rock:.55,coin:.7},features:{doubleJump:true,slide:true}}
]
var running=false
var paused=false
var w=0,h=0
var groundY=80
var px=0
var distance=0
var coinCount=0
var score=0
var scoreGoal=200
var hits=0
var elapsed=0
var spawnTimer=0
var burstAccel=1
var player={x:0,y:groundY,vy:0,vx:0,height:64,width:38,onSurface:true,jumps:0,sliding:false,hpMax:100,hp:100}
var obstacles=[]
var coins=[]
function resize(){var r=playfield.getBoundingClientRect();w=r.width;h=r.height;canvasBg.width=w;canvasBg.height=h}
function showScreen(s){qa('.screen').forEach(function(el){el.classList.remove('active');el.style.display='none'});s.classList.add('active');s.style.display='flex';if(s===screenGame){resize()}}
function setHint(t){hint.textContent=t;hint.style.opacity='1';hint.style.transform='translateY(0)';clearTimeout(setHint._t);setHint._t=setTimeout(function(){hint.style.opacity='.0';hint.style.transform='translateY(-6px)'},2200)}
function reset(){obstacles.forEach(function(o){o.el&&o.el.remove()});coins.forEach(function(c){c.el&&c.el.remove()});obstacles=[];coins=[];distance=0;coinCount=0;score=0;hits=0;hudCoins.textContent=score;elapsed=0;spawnTimer=0;burstAccel=1;player.x=Math.floor(w*0.22);player.y=groundY;player.vy=0;player.height=64;player.width=38;player.onSurface=true;player.jumps=0;player.sliding=false;playerEl.className='';playerEl.classList.add('run')}
function setPlayerCenter(){player.x=Math.floor(w/2 - player.width/2)}
function setLevel(i){levelIndex=i;level=levels[i];hudLevel.textContent=(i+1);setHint(level.name);if(level.features.doubleJump)setHint('提示：按跳躍可二段跳');if(level.features.slide)setHint('提示：低柵欄需要滑鏟');if(levelIndex===3)setTimeout(function(){setHint('突然加速，注意節奏')},2000);if(levelIndex===9)setTimeout(function(){setHint('100m衝刺')},6500)}
function spawn(type){var el=document.createElement('div');var variants=['cyan','purple','pink','amber'];var v=variants[Math.floor(Math.random()*variants.length)];var o={type:type,x:Math.floor(Math.random()*(w-160))+40,y:h+60,w:40,h:40,vx:0,vy:0,alive:true,el:el}
if(type==='bomb'){o.w=28+Math.floor(Math.random()*14);o.h=o.w;el.className='obs bomb '+v}
else if(type==='rock'){o.w=40+Math.floor(Math.random()*20);o.h=o.w;el.className='obs rock '+v;o.x=w+60;o.y=groundY;o.roll=true}
else if(type==='platform'){o.w=110+Math.floor(Math.random()*80);o.h=12;el.className='obs platform '+v;o.y=groundY+60+Math.floor(Math.random()*80)}
else if(type==='fake'){o.w=110+Math.floor(Math.random()*80);o.h=12;el.className='obs platform '+v;o.fake=true;o.y=groundY+60+Math.floor(Math.random()*80)}
else if(type==='mLaser'){o.w=90+Math.floor(Math.random()*60);o.h=16;el.className='obs laser '+v;o.dir=1;o.y=groundY+60}
else if(type==='mPlatform'){o.w=120+Math.floor(Math.random()*80);o.h=12;el.className='obs platform '+v;o.dir=1;o.y=groundY+50}
else if(type==='invisible'){o.w=120+Math.floor(Math.random()*80);o.h=12;el.className='obs platform invisible '+v;o.visibleTimer=0;o.y=groundY+80}
else if(type==='boss'){o.w=160+Math.floor(Math.random()*60);o.h=160+Math.floor(Math.random()*60);el.className='obs boss '+v;o.roll=true;o.x=w+120;o.y=groundY+20}
else if(type==='collapse'){o.w=140+Math.floor(Math.random()*80);o.h=12;el.className='obs platform '+v;o.collapse=true;o.y=groundY+20}
obstaclesLayer.appendChild(el)
el.style.width=o.w+'px';el.style.height=o.h+'px';el.style.left=o.x+'px';el.style.bottom=o.y+'px'
obstacles.push(o)
}
function spawnCoin(x,y){var el=document.createElement('div');var cx=Math.floor(Math.random()*(w-160))+40;var size=20+Math.floor(Math.random()*21);var val=Math.min(8,Math.max(2,Math.floor((size-20)/3)+2));var c={x:x||cx,y:y||h+120,w:size,h:size,vx:0,vy:0,val:val,el:el}
el.className='coin';effectsLayer.appendChild(el);el.style.left=c.x+'px';el.style.bottom=c.y+'px';el.style.width=c.w+'px';el.style.height=c.h+'px';coins.push(c)}
function maybeSpawn(){spawnTimer-=dt;var p=level.spawn
if(spawnTimer<=0){var choices=[];Object.keys(p).forEach(function(k){for(var ii=0;ii<Math.floor(p[k]*10);ii++)choices.push(k)});var pick=choices[Math.floor(Math.random()*choices.length)]||'block';spawn(pick);if(Math.random()<p.coin){for(var i=0;i<(1+Math.floor(Math.random()*2));i++)spawnCoin()}spawnTimer=0.8+Math.random()*0.9}
if(level.features.bursts){if(elapsed%6<1.8)burstAccel=1.35;else burstAccel=1}
}
function updateObstacles(){for(var i=obstacles.length-1;i>=0;i--){var o=obstacles[i];var sp=level.speed*burstAccel;if(o.type==='bomb'){o.y-=sp*dt}
else if(o.type==='rock'){o.x-=sp*dt}
else if(o.type==='mLaser'){if(!o.dir)o.dir=1;o.x+=80*o.dir*dt;if(o.x<20){o.dir=1}else if(o.x>w-o.w-20){o.dir=-1}}
else if(o.type==='mPlatform'){if(!o.dir)o.dir=1;o.x+=60*o.dir*dt;if(o.x<20){o.dir=1}else if(o.x>w-o.w-20){o.dir=-1}}
if(o.type==='invisible'){o.visibleTimer+=dt;var phase=Math.floor(o.visibleTimer)%2;o.el.style.opacity=phase?'.18':'1'}
if(o.fake&&player.x>o.x&&player.x<o.x+o.w&&Math.abs(player.y-(o.y+o.h))<6){o.vy=-180}
if(o.collapse&&player.x>o.x&&player.x<o.x+o.w&&Math.abs(player.y-(o.y+o.h))<6){o.vy=-220}
if(o.roll){var r=((elapsed*sp)%360);o.el.style.transform='rotate('+r+'deg)'}
o.y+=o.vy*dt
o.el.style.left=o.x+'px';o.el.style.bottom=o.y+'px';var out=false;if(o.type==='bomb'){out=o.y+o.h<0}else if(o.type==='rock'){out=o.x+o.w<0}else{out=o.y+o.h<0}
if(out){o.el.remove();obstacles.splice(i,1)}}}
function updateCoins(){for(var i=coins.length-1;i>=0;i--){var c=coins[i];c.y-=level.speed*burstAccel*dt;c.el.style.bottom=c.y+'px';if(c.y+c.h<0){c.el.remove();coins.splice(i,1);continue}if(Math.abs(c.x-player.x)<(c.w/2+10)&&Math.abs((c.y)-(player.y+24))<(c.h/2+14)){score+=c.val;hudCoins.textContent=score;playCoin();spawnSpark(c.x,c.y);c.el.remove();coins.splice(i,1)}}}
function currentSurfaceY(){var y=groundY;for(var i=0;i<obstacles.length;i++){var o=obstacles[i];if(o.type==='platform'&&!o.fake){if(player.x>o.x&&player.x<o.x+o.w){var top=o.y+o.h;y=Math.max(y,top)}}}
return y}
function collide(o){var ph=player.sliding?34:64;var pw=38;var px1=player.x,px2=player.x+pw;var py1=player.y,py2=player.y+ph;var ox1=o.x,ox2=o.x+o.w;var oy1=o.y,oy2=o.y+o.h;return px1<ox2&&px2>ox1&&py1<oy2&&py2>oy1}
function dmgByType(t){if(t==='laser')return 15;if(t==='bomb')return 25;if(t==='rock')return 35;if(t==='wall')return 25;if(t==='block')return 20;if(t==='boss')return 40;if(t==='collapse')return 20;return 18}
function applyDamage(d){player.hp=Math.max(0,player.hp-d);hudHealthFill.style.width=Math.max(0,(player.hp/player.hpMax*100))+'%';if(player.hp<=0){deathFlash();playDeath();player.hp=player.hpMax;hudHealthFill.style.width='100%'}}
function handleCollisions(){var surf=currentSurfaceY();if(player.vy<=0&&player.y<=surf){player.y=surf;player.vy=0;player.onSurface=true;player.jumps=0;playerEl.classList.add('run');playerEl.classList.remove('jump')}
for(var i=0;i<obstacles.length;i++){var o=obstacles[i];if(collide(o)){if(o.type==='laser'&&player.sliding)continue;if(o.type==='platform'){if(player.vy<=0){var top=o.y+o.h;player.y=top;player.vy=0;player.onSurface=true;player.jumps=0;playerEl.classList.add('run');playerEl.classList.remove('jump')}}else if(o.type==='invisible'){if(player.vy<=0){var top2=o.y+o.h;player.y=top2;player.vy=0;player.onSurface=true;player.jumps=0}}
else{registerHit();player.vy=280;player.onSurface=false;playerEl.classList.add('jump');playerEl.classList.remove('run')}}}}
function deathFlash(){ctxBg.fillStyle='rgba(255,47,208,.35)';ctxBg.fillRect(0,0,w,h)}
function applyDamagePercent(p){var d=player.hpMax*p/100;player.hp=Math.max(0,player.hp-d);hudHealthFill.style.width=Math.max(0,(player.hp/player.hpMax*100))+'%'}
function gameOver(){running=false;overlayGameOver.classList.add('show')}
function registerHit(){hits++;applyDamagePercent(10);deathFlash();playDeath();if(hits>=10||player.hp<=0){gameOver()}}
function spawnSpark(x,y){var n=12;for(var i=0;i<n;i++){particles.push({x:x,y:y,vx:(Math.random()*2-1)*160,vy:(Math.random()*2-1)*160,life:.5+Math.random()*.4})}}
var particles=[]
function updateParticles(){ctxBg.clearRect(0,0,w,h);ctxBg.globalCompositeOperation='lighter';for(var i=particles.length-1;i>=0;i--){var p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=220*dt;var a=p.life;ctxBg.fillStyle='rgba(0,217,255,'+a+')';ctxBg.beginPath();ctxBg.arc(p.x,h-(p.y),2,0,Math.PI*2);ctxBg.fill()}ctxBg.globalCompositeOperation='source-over'}
function trail(){ctxBg.fillStyle='rgba(0,0,0,.08)';ctxBg.fillRect(0,0,w,h);ctxBg.globalCompositeOperation='lighter';ctxBg.fillStyle='rgba(0,217,255,.25)';ctxBg.fillRect(player.x-2,h-(player.y+10),4,10);ctxBg.globalCompositeOperation='source-over'}
var last=0
var dt=0
var moveLeft=false
var moveRight=false
var accelX=900
var maxVX=280
var decelX=900
function loop(t){if(!running){return}if(paused){last=t;requestAnimationFrame(loop);return}dt=Math.min(0.032,(t-last)/1000||0);last=t;elapsed+=dt;var sp=level.speed*burstAccel;distance+=sp*dt*.06;hudDistance.textContent=Math.floor(distance);updateParallax(sp*dt);player.vy-=900*dt;player.y+=player.vy*dt;if(moveLeft&&!moveRight){player.vx=Math.max(player.vx-accelX*dt,-maxVX)}else if(moveRight&&!moveLeft){player.vx=Math.min(player.vx+accelX*dt,maxVX)}else{if(player.vx>0){player.vx=Math.max(0,player.vx-decelX*dt)}else if(player.vx<0){player.vx=Math.min(0,player.vx+decelX*dt)}}player.x+=player.vx*dt;if(player.x<0)player.x=0;else if(player.x>w-player.width)player.x=w-player.width;playerEl.style.left=player.x+'px';playerEl.style.bottom=player.y+'px';playerEl.classList.toggle('slide',player.sliding);maybeSpawn();updateObstacles();updateCoins();handleCollisions();updateParticles();trail();if(score>=scoreGoal){finishLevel()}requestAnimationFrame(loop)}
function updateParallax(dy){var b=parseFloat(layerBack.dataset.y||'0')-dy*.08;var m=parseFloat(layerMid.dataset.y||'0')-dy*.14;var f=parseFloat(layerFront.dataset.y||'0')-dy*.22;layerBack.dataset.y=b;layerMid.dataset.y=m;layerFront.dataset.y=f;layerBack.style.backgroundPosition='0px '+b+'px';layerMid.style.backgroundPosition='0px '+m+'px';layerFront.style.backgroundPosition='0px '+f+'px'}
function startGame(){resize();audioInit();setAudioEnabled(audioEnabled);startBgm();reset();setPlayerCenter();player.hp=player.hpMax;hudHealthFill.style.width='100%';running=true;paused=false;last=performance.now();loop(last)}
function finishLevel(){running=false;playClear();overlayComplete.classList.add('show');var s=3;if(elapsed>40)s=2;if(elapsed>55)s=1;ratingStars.forEach(function(st,i){st.classList.toggle('active',i<s)});qs('#result-time').textContent=Math.floor(elapsed);qs('#result-coins').textContent=score;state.coinsTotal+=score;state.best=Math.max(state.best,Math.floor(distance));state.unlocked=Math.max(state.unlocked,levelIndex+2);saveState();hudBest.textContent=state.best}
function pauseGame(){paused=true;overlayPause.classList.add('show')}
function resumeGame(){paused=false;overlayPause.classList.remove('show')}
function exitToStart(){overlayPause.classList.remove('show');overlayComplete.classList.remove('show');showScreen(screenStart);stopBgm()}
function selectLevel(i){setLevel(i);showScreen(screenGame);startGame()}
btnStart.addEventListener('click',function(){audioInit();setAudioEnabled(true);showScreen(screenGame);setLevel(0);startGame()})
btnLevels.addEventListener('click',function(){loadState();showScreen(screenLevels);var nodes=qa('.level');nodes.forEach(function(n){var i=parseInt(n.dataset.level,10);n.classList.toggle('locked',i>state.unlocked);n.disabled=i>state.unlocked;n.onclick=function(){selectLevel(i-1)}})})
btnBackStart.addEventListener('click',function(){showScreen(screenStart)})
btnPause.addEventListener('click',function(){if(!running)return;paused?resumeGame():pauseGame()})
btnResume.addEventListener('click',function(){resumeGame()})
btnExit.addEventListener('click',function(){exitToStart()})
btnLevelMenu.addEventListener('click',function(){overlayComplete.classList.remove('show');showScreen(screenLevels)})
btnRestart.addEventListener('click',function(){overlayGameOver.classList.remove('show');setLevel(0);showScreen(screenGame);startGame()})
btnNext.addEventListener('click',function(){overlayComplete.classList.remove('show');var next=Math.min(9,levelIndex+1);selectLevel(next)})
btnRetry.addEventListener('click',function(){overlayComplete.classList.remove('show');selectLevel(levelIndex)})
btnVolume.addEventListener('click',function(){audioEnabled=!audioEnabled;setAudioEnabled(audioEnabled)})
btnVolumeIngame.addEventListener('click',function(){audioEnabled=!audioEnabled;setAudioEnabled(audioEnabled)})
document.addEventListener('keydown',function(e){if(!screenGame.classList.contains('active'))return;if(e.code==='Space'||e.code==='ArrowUp'){if(player.onSurface){player.vy=420;player.onSurface=false;player.jumps=1;playerEl.classList.remove('run');playerEl.classList.add('jump');playJump()}else if(level.features.doubleJump&&player.jumps<2){player.vy=360;player.jumps++;playJump()}}
if(e.code==='ArrowDown'){player.sliding=true;playerEl.classList.add('slide');playSlide()}if(e.code==='KeyP'){paused?resumeGame():pauseGame()}if(e.code==='ArrowLeft'){moveLeft=true}if(e.code==='ArrowRight'){moveRight=true}})
document.addEventListener('keyup',function(e){if(e.code==='ArrowDown'){player.sliding=false;playerEl.classList.remove('slide')}if(e.code==='ArrowLeft'){moveLeft=false}if(e.code==='ArrowRight'){moveRight=false}})
var tlActive=false,trActive=false,tLast=0
function onTouchZone(el,down,up){el.addEventListener('pointerdown',function(){down()});el.addEventListener('pointerup',function(){up()});el.addEventListener('pointerleave',function(){up()})}
onTouchZone(touchLeft,function(){tlActive=true;player.sliding=true;playerEl.classList.add('slide');playSlide()},function(){tlActive=false;player.sliding=false;playerEl.classList.remove('slide')})
onTouchZone(touchRight,function(){trActive=true;var now=performance.now();if(now-tLast<160&&level.features.doubleJump&&!player.onSurface&&player.jumps<2){player.vy=360;player.jumps++;playJump()}else{if(player.onSurface){player.vy=420;player.onSurface=false;player.jumps=1;playerEl.classList.remove('run');playerEl.classList.add('jump');playJump()}}tLast=now},function(){trActive=false})
onTouchZone(touchCenter,function(){paused?resumeGame():pauseGame()},function(){})
playfield.addEventListener('pointermove',function(e){var r=playfield.getBoundingClientRect();var x=e.clientX-r.left;player.x=Math.max(0,Math.min(w-player.width,x-Math.floor(player.width/2)))})
window.addEventListener('resize',resize)
loadState()
showScreen(screenStart)
