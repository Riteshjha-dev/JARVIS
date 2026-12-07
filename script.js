const $=id=>document.getElementById(id);
const start=Date.now();
let voiceOn=true,rec=null,listening=false;

/* ---------- HUD ---------- */
function tick(){
  const d=new Date();
  $('clock').textContent=d.toLocaleTimeString('en-GB');
  $('date').textContent=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).toUpperCase();
  const s=Math.floor((Date.now()-start)/1000);
  $('up').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  $('net').textContent=navigator.onLine?'ONLINE':'OFFLINE';
}
setInterval(tick,1000);tick();
$('cpu').textContent=navigator.hardwareConcurrency||'N/A';
$('mem').textContent=navigator.deviceMemory?navigator.deviceMemory+' GB':'N/A';
$('scr').textContent=screen.width+'×'+screen.height;
let batt=null;
try{navigator.getBattery&&navigator.getBattery().then(b=>{batt=b;const u=()=>$('bat').textContent=Math.round(b.level*100)+'%'+(b.charging?' ⚡':'');u();b.onlevelchange=b.onchargingchange=u;}).catch(()=>{});}catch(e){}

/* ---------- Speech ---------- */
function say(t){
  add('j',t);
  if(!voiceOn||!('speechSynthesis' in window))return;
  try{
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(t);
    const v=speechSynthesis.getVoices().find(v=>/en-GB/.test(v.lang)&&/male|daniel|google uk english male/i.test(v.name))||speechSynthesis.getVoices().find(v=>/^en/.test(v.lang));
    if(v)u.voice=v;u.pitch=.85;u.rate=1;
    u.onstart=()=>setState('speaking','SPEAKING');
    u.onend=u.onerror=()=>setState(listening?'listening':'','ONLINE');
    speechSynthesis.speak(u);
  }catch(e){}
}
function setState(c,s){$('orb').className='orb '+c;$('status').textContent=listening&&!c?'LISTENING':s;}
function add(who,t){const m=document.createElement('div');m.className='m '+who;m.textContent=t;$('log').appendChild(m);$('log').scrollTop=1e9;}

function toggleMic(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){say("Voice recognition isn't supported in this browser. Try Chrome or Edge. You can still type commands.");return;}
  if(listening){listening=false;rec&&rec.stop();$('mic').classList.remove('on');setState('','ONLINE');return;}
  rec=new SR();rec.continuous=true;rec.interimResults=false;rec.lang='en-US';
  rec.onresult=e=>{const t=e.results[e.results.length-1][0].transcript.trim();if(t)run(t);};
  rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){listening=false;$('mic').classList.remove('on');setState('','ONLINE');say("Microphone access was denied. Please allow it in your browser, or type your commands.");}};
  rec.onend=()=>{if(listening){try{rec.start()}catch(e){}}};
  try{rec.start();listening=true;$('mic').classList.add('on');setState('listening','LISTENING');}catch(e){say("I couldn't start the microphone.");}
}

/* ---------- Brain ---------- */
const jokes=["I would tell you a UDP joke, but you might not get it.","There are 10 kinds of people: those who understand binary and those who don't.","I'd tell you a joke about infinite loops, but you'd never hear the end of it.","Why do programmers prefer dark mode? Because light attracts bugs."];
const sites={youtube:'https://www.youtube.com',google:'https://www.google.com',github:'https://github.com',gmail:'https://mail.google.com',wikipedia:'https://www.wikipedia.org',maps:'https://maps.google.com',spotify:'https://open.spotify.com',netflix:'https://www.netflix.com',twitter:'https://x.com',reddit:'https://www.reddit.com',claude:'https://claude.ai'};
const colors={cyan:'#2de2ff',blue:'#3d8bff',red:'#ff3d4f',green:'#37ff8b',gold:'#ffc83d',orange:'#ff8a2d',purple:'#b366ff',pink:'#ff5fd2'};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const greet=()=>{const h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening';};

function run(raw){
  add('u',raw);
  let t=raw.toLowerCase().replace(/^(hey |ok |okay )?jarvis[,.!]?\s*/,'').replace(/[?!.]+$/,'').trim();
  if(!t)return say('Yes? I am listening.');
  let m;
  if(/^(hi|hello|hey|yo|good (morning|afternoon|evening))/.test(t))return say(`${greet()}, sir. All systems are operational. How may I assist?`);
  if(/who are you|your name|what are you/.test(t))return say("I am J.A.R.V.I.S., your personal assistant, running right here in your browser. Just A Rather Very Intelligent System.");
  if(/how are you/.test(t))return say("Operating at peak efficiency, thank you for asking.");
  if(/thank/.test(t))return say("Always a pleasure, sir.");
  if(/\btime\b/.test(t))return say('It is '+new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})+'.');
  if(/\b(date|day|today)\b/.test(t)&&!/timer/.test(t))return say('Today is '+new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})+'.');
  if(/battery|power|charge/.test(t))return say(batt?`Battery is at ${Math.round(batt.level*100)} percent and ${batt.charging?'charging':'running on battery'}.`:"I can't read the battery in this browser.");
  if(/status|diagnos|system|report/.test(t))return say(`Diagnostics complete. ${navigator.hardwareConcurrency||'Unknown'} processor cores, ${navigator.deviceMemory?navigator.deviceMemory+' gigabytes of memory, ':''}network ${navigator.onLine?'online':'offline'}${batt?', battery '+Math.round(batt.level*100)+' percent':''}. All systems nominal.`);
  if(/joke|funny/.test(t))return say(pick(jokes));
  if(/^(mute|be quiet|silence)/.test(t)){voiceOn=false;$('voice').textContent='OFF';speechSynthesis&&speechSynthesis.cancel();return add('j','Voice output muted.');}
  if(/^(unmute|speak|talk to me)/.test(t)){voiceOn=true;$('voice').textContent='ON';return say('Voice output restored.');}
  if(/stop listening|go to sleep/.test(t)){if(listening)toggleMic();return say('Standing by.');}
  if(m=t.match(/(?:change|set|make).*?(cyan|blue|red|green|gold|orange|purple|pink)/)||t.match(/^(cyan|blue|red|green|gold|orange|purple|pink)$/)){document.documentElement.style.setProperty('--c',colors[m[1]]);return say(`Interface recolored to ${m[1]}.`);}
  if(m=t.match(/(?:set a |start a )?timer (?:for )?(\d+(?:\.\d+)?)\s*(second|sec|minute|min|hour)s?/)){const n=parseFloat(m[1]),u=m[2],ms=n*(u[0]==='h'?3600:u[0]==='m'?60:1)*1000;setTimeout(()=>say(`Sir, your ${n} ${u} timer has finished.`),ms);return say(`Timer set for ${n} ${u}${n==1?'':'s'}.`);}
  if(m=t.match(/(?:search|google|look up|find)(?: for)? (.+)/)){window.open('https://www.google.com/search?q='+encodeURIComponent(m[1]),'_blank');return say(`Searching for ${m[1]}.`);}
  if(m=t.match(/^(?:open|launch|go to) (.+)/)){const k=m[1].replace(/\s/g,'');const u=sites[k]||(/\./.test(k)?'https://'+k.replace(/^https?:\/\//,''):null);if(u){window.open(u,'_blank');return say(`Opening ${m[1]}. If nothing appeared, your browser may have blocked the pop-up.`);}return say(`I don't know how to open ${m[1]}.`);}
  if(/\d/.test(t)&&/^(what is|what's|calculate|compute|solve)?\s*[\d\s.+\-*/()%x×÷a-z]+$/.test(t)){
    let e=t.replace(/^(what is|what's|calculate|compute|solve)\s*/,'').replace(/plus/g,'+').replace(/minus/g,'-').replace(/(times|multiplied by|x|×)/g,'*').replace(/(divided by|over|÷)/g,'/').replace(/percent of/g,'/100*').replace(/to the power of/g,'**');
    if(/^[\d\s.+\-*/()%]+$/.test(e)){try{const r=Function('"use strict";return ('+e+')')();if(isFinite(r))return say(`That equals ${+r.toFixed(6)}.`);}catch(x){}}
  }
  if(/help|what can you do|commands/.test(t))return say('Try: what time is it, battery, system status, open youtube, search for black holes, set a timer for 5 minutes, calculate 12 times 8, tell me a joke, change color to red, mute.');
  say(`I'm not sure how to help with "${raw}" yet, sir. Say "help" to see what I can do.`);
}

/* ---------- Wiring ---------- */
function submit(){const v=$('in').value.trim();if(v){$('in').value='';run(v);}}
$('send').onclick=submit;
$('in').onkeydown=e=>{if(e.key==='Enter')submit();};
$('mic').onclick=toggleMic;
$('orb').onclick=toggleMic;
if('speechSynthesis' in window)speechSynthesis.onvoiceschanged=()=>{};
add('j',`${greet()}, sir. J.A.R.V.I.S. is online. Press MIC or type "help" to begin.`);
