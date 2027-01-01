const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const T=1;                                  // time scale
/* A clock for time limits. Android stops the whole page when another app is in front, while the radio carries on.
   Stopped time doesn't count, so an answer that is already waiting still gets read when the page wakes up. */
let beat=performance.now(),slept=0;
const clock=()=>{const t=performance.now(),gap=t-beat;beat=t;if(gap>2500)slept+=gap-250;return t-slept};
setInterval(clock,250);
class Fault extends Error{constructor(kind,at,extra){super(kind);this.kind=kind;this.at=at;Object.assign(this,extra)}}

/* ---------------------------------------------------------------- log */
const lines=[];let onlog=()=>{};
function log(t){lines.push(new Date().toTimeString().slice(0,8)+'  '+t);onlog()}

/* ================================================================ firmware files
   Every file is checked the way the radio, or Yaesu's own tool, would check it. */
const u32=(b,o)=>new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(o,true), u16=(b,o)=>b[o]|b[o+1]<<8, be32=(b,o)=>new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(o);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''), two=n=>String(n).padStart(2,'0');
const sha=async b=>hex(await crypto.subtle.digest('SHA-256',b));
const DAMAGED='This file is damaged. Try downloading it again.';
const KNOWN=new Set(['a4cb975a1a0c6ae7596b37b670c23b38c3cf8bb88f8e9db17d2781a8f347f445','936c92dd5a60bbe87931e6bcdb5a14563812845a10a467c7a29f0e2b5aa81183','c5e5400b23eb03c2f6a148bb8caa0b7e40d276e17c17a0fd21b659161d44fa90']);

async function parseDsp(b,name){
  if(b.length<1040||u32(b,0)!==b.length)throw new Fault('This DSP file is damaged, or it is not DSP firmware.');
  let sum=0;for(let i=8;i<b.length;i++)sum=(sum+b[i])>>>0;
  if(sum!==u32(b,4))throw new Fault('This DSP file is damaged. Its checksum is wrong. Try downloading it again.');
  if(u32(b,0x3f8)!==0xdeadbeef)throw new Fault('This file is not DSP firmware for the FTDX1200.');
  if(b.length>0x3c008)throw new Fault('This DSP file is too big for the radio.');
  const h=await sha(b);return{part:'dsp',data:b,raw:b,name,version:two(u32(b,0x400))+'-'+two(u32(b,0x404)),sha:h,known:KNOWN.has(h)};
}

/* MAIN firmware is a text file of S-records, scrambled one character at a time with a repeating key. */
const KEY=[30,39,27,18,17,22,25,23,36,37,41,28,13,11,6,4,3,1,2,5,7,12,14,15,24,29,32,34,42,43,8,9,10,16,19,20,21,26,31,33,40,35,38];
const FLASH=0x60000, UNIT=128;
async function parseMain(b,name){
  const text=new TextDecoder('latin1').decode(b), head={};let on=false,k=0,end=false,last=0,n=0,used=0;
  const image=new Uint8Array(FLASH).fill(255), seen=new Uint8Array(FLASH);
  for(const line of text.split('\r\n')){
    if(!on){const m=/^;\s*\**\s*\[([^\]]+)\]\s*(.*?)\s*\**\s*$/.exec(line);if(m)head[m[1].trim().toUpperCase()]=m[2].trim()}
    if(line[0]===';'||!line)continue;
    let s='',e=line;if(line.startsWith('VS')&&!on){on=true;s='S0';e=line.slice(2)}
    if(!on)continue;
    if(end)throw new Fault('This MAIN file has extra data at the end. Try downloading it again.');
    for(let i=0;i<e.length;i++){s+=String.fromCharCode((e.charCodeAt(i)-KEY[k])&255);k=(k+1)%43}
    if(!/^S\d([0-9A-F]{2}){3,}$/i.test(s))throw new Fault('This MAIN file is damaged. Try downloading it again.');
    const r=Uint8Array.from(s.slice(2).match(/../g),x=>parseInt(x,16)), t=+s[1];
    if(r[0]!==r.length-1||(r.reduce((a,x)=>a+x,0)&255)!==255)throw new Fault('This MAIN file is damaged. A line in it has the wrong checksum. Try downloading it again.');
    n++;if(t>=7){end=true;continue}
    if(t<1||t>3)continue;
    let a=0;for(let i=1;i<t+2;i++)a=a*256+r[i];
    const d=r.subarray(t+2,-1);if(a+d.length>FLASH)throw new Fault("This MAIN file doesn't fit the radio's processor.");
    for(let i=0;i<d.length;i++){if(seen[a+i])throw new Fault('This MAIN file is damaged. Try downloading it again.');seen[a+i]=1;image[a+i]=d[i]}
    used+=d.length;last=Math.max(last,a+d.length);
  }
  if(!on)throw new Fault('This file is not MAIN firmware for the FTDX1200.');
  if(!end)throw new Fault('This MAIN file is cut short. Try downloading it again.');
  if(head['PRODUCT NAME']!=='FTDX1200')throw new Fault(head['PRODUCT NAME']?`This MAIN file is for the ${head['PRODUCT NAME']}, not the FTDX1200.`:'This MAIN file does not say which radio it is for.');
  if(!/^R5F61663/.test(head.CPU||''))throw new Fault('This MAIN file is for a different processor.');
  let sum=0x20000*255;for(const x of image)sum+=x;sum>>>=0;
  const c=/^([0-9A-F]{8})\(00000-7FFFF\)$/i.exec(head['CHECK SUM']||'');
  if(!c||parseInt(c[1],16)!==sum)throw new Fault('This MAIN file is damaged. Its checksum is wrong. Try downloading it again.');
  const start=be32(image,0);if(used<0x10000||start&1||start<0x100||start>=last)throw new Fault('This MAIN file is damaged. Try downloading it again.');
  const v=/^V(\d\d)(\d\d)$/.exec(head['FIRM VERSION']||''), h=await sha(b);
  return{part:'main',data:image.slice(0,Math.ceil(last/UNIT)*UNIT),raw:b,name,sum,version:v?v[1]+'-'+v[2]:'unknown',sha:h,known:KNOWN.has(h)};
}
/* The display file has no checksum of its own. Its layout is checked, and the original release is recognised by its fingerprint. */
async function parseTft(b,name){
  if(b.length<0x40000||b.length>0x400000||be32(b,0)!==0x08000800||be32(b,4)!==0xfff80400)throw new Fault('This file is not TFT firmware for the FTDX1200, or it is damaged.');
  const h=await sha(b),v=/V(\d\d)-(\d\d)/i.exec(name);
  return{part:'tft',data:b,raw:b,name,version:KNOWN.has(h)?'02-03':v?v[1]+'-'+v[2]:'unknown',sha:h,known:KNOWN.has(h)};
}
const KINDS=[[/\.sfl$/i,'main',parseMain],[/\.dat$/i,'dsp',parseDsp],[/\.bin$/i,'tft',parseTft]];

async function unzip(b){
  let e=b.length-22;while(e>=0&&u32(b,e)!==0x06054b50)e--;
  if(e<0)throw new Fault('This zip file is damaged. Try downloading it again.');
  const out=[];let o=u32(b,e+16);
  for(let n=u16(b,e+10);n--;){
    if(o+46>b.length||u32(b,o)!==0x02014b50)throw new Fault('This zip file is damaged. Try downloading it again.');
    const method=u16(b,o+10),size=u32(b,o+20),full=u32(b,o+24),nl=u16(b,o+28),at=u32(b,o+42),name=new TextDecoder().decode(b.subarray(o+46,o+46+nl));
    out.push({name,async read(){const s=at+30+u16(b,at+26)+u16(b,at+28),raw=b.slice(s,s+size);let d=raw;
      if(method===8)d=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      else if(method)throw new Fault('This zip file uses a compression this app cannot read. Unzip it first.');
      if(d.length!==full)throw new Fault('This zip file is damaged. Try downloading it again.');return d}});
    o+=46+nl+u16(b,o+30)+u16(b,o+32);
  }
  return out;
}
/* Finds every firmware part in a file or a zip, including zips inside it. Keeps the newest of each. */
async function findFirmware(b,name,got={},bad=[],depth=0){
  const base=name.split('/').pop();
  if(b[0]!==0x50||b[1]!==0x4b){
    const k=KINDS.find(k=>k[0].test(base));if(!k)throw new Fault('This is not a firmware file for the FTDX1200. Choose the zip you downloaded from Yaesu, or a .SFL, .dat, or .bin file from it.');
    const f=await k[2](b,base),o=got[f.part];if(!o||f.version>o.version)got[f.part]=f;return{got,bad};
  }
  for(const f of (await unzip(b)).filter(f=>!/__MACOSX|\/$/.test(f.name))){
    const fn=f.name.split('/').pop(),fw=KINDS.some(k=>k[0].test(fn)),zip=/\.zip$/i.test(fn)&&depth<2;if(!fw&&!zip)continue;
    try{await findFirmware(await f.read(),fn,got,bad,depth+1)}catch(e){bad.push(e instanceof Fault?e.message:DAMAGED);log(`${fn}: ${e.message}`)}
  }
  if(!depth&&!Object.keys(got).length)throw new Fault(bad[0]||'There is no FTDX1200 firmware in this zip.');
  return{got,bad};
}

/* ================================================================ serial link */
class Link{
  constructor(port){this.port=port;this.q=[]}
  async open(baud,stopBits=2){
    this.q.length=0;
    await this.port.open({baudRate:baud,dataBits:8,stopBits,parity:'none',flowControl:'none',bufferSize:16384});
    try{await this.port.setSignals({dataTerminalReady:true,requestToSend:true})}catch{}
    this.baud=baud;this.live=true;this.gone=false;this.done=this.pump();await sleep(this.settle??300);this.q.length=0;
  }
  async pump(){
    while(this.live&&this.port.readable){           // after a framing error Chrome hands out a fresh stream
      const r=this.reader=this.port.readable.getReader();
      try{for(;;){const{value,done}=await r.read();if(done)break;for(const v of value)this.q.push(v);this.wake?.()}}
      catch(e){log('Serial: '+e.name)}finally{r.releaseLock()}
    }
    this.gone=this.live;this.wake?.();
  }
  async byte(ms){
    const end=clock()+ms;
    for(;;){
      if(this.q.length)return this.q.shift();
      if(this.gone)throw new Fault('gone');
      const left=end-clock();if(left<=0)return null;
      await new Promise(r=>{const t=setTimeout(r,left);this.wake=()=>{clearTimeout(t);r()}});
    }
  }
  async bytes(n,ms){const end=clock()+ms,o=[];while(o.length<n){const b=await this.byte(end-clock());if(b===null)return o.length?o:null;o.push(b)}return o}
  async send(bytes){
    if(!this.port.writable)throw new Fault('gone');
    const w=this.port.writable.getWriter();
    let t;const end=clock()+20000,late=new Promise((_,no)=>{const look=()=>{const left=end-clock();if(left>0)t=setTimeout(look,left);else no(new Fault('stopped'))};look()});
    try{await Promise.race([w.write(bytes instanceof Uint8Array?bytes:new Uint8Array(bytes)),late])}
    catch(e){throw e instanceof Fault?e:new Fault('gone')}finally{clearTimeout(t);w.releaseLock()}
  }
  async close(){this.live=false;try{await this.reader?.cancel()}catch{}try{await this.done}catch{}try{await this.port.close()}catch{}}
}

/* ================================================================ talking to the running radio (CAT) */
const RADIOS={'0460':'FTDX3000','0462':'FTDX3000','0310':'FT-950','0251':'FT-2000','0362':'FTDX5000','0570':'FT-991','0670':'FT-991A','0650':'FT-891','0681':'FTDX101D','0682':'FTDX101MP','0761':'FTDX10','0800':'FT-710'};
const enc=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
/* The only commands this app may ever send to a running radio. None of them can key the transmitter.
   The front panel controls (panel.js) have a list of their own, and what can transmit needs cat.tx, which only the switch in Menu settings sets.
   The antenna sweep (sweep.js) has a third list, which works only while a sweep is running.
   JP, ZZ, DT, SPR, and SPW are not in Yaesu's manual. */
const ALLOWED=/^(;|ID;|PS1?;|JP1200;|ZZPE12000[0124567];|DT1\d{6};|VERAH058H;|IF;|VM;|R[T][01];|XT[01];|EX\d{3}[^;]*;|MR\d{3};|MW\d{3}[^;]{21};|KM\d[^;]*;|SPR[^]{3};|SPW[^]{5};)$/;
class Cat{
  constructor(link){this.link=link}
  put(s){const p=s.slice(0,-1);if(!ALLOWED.test(s)&&!(this.panel&&s.endsWith(';')&&(PANEL_OK.test(p)||(this.tx===true&&PANEL_TX.test(p))))&&!(this.sweep===true&&s.endsWith(';')&&SWEEP_OK.test(p)))throw new Error('command not allowed: '+s.slice(0,3));return this.link.send(enc(s))}
  async line(ms=900,done){let s='';const end=clock()+ms;for(;;){const b=await this.link.byte(end-clock());if(b===null)return s||null;s+=String.fromCharCode(b);if(b===59||done?.(s))return s}}
  async sync(){                                        // after any doubt: clear the line and make sure the radio is listening
    for(let i=0;i<4;i++){await sleep(120);this.link.q.length=0;await this.put(';');await sleep(120);this.link.q.length=0;await this.put('ID;');if(/^ID058[0-3];$/.test(await this.line()||''))return}
    throw new Fault('quiet');
  }
  /* Asks until the answer fits. A "no" from the radio is only believed twice in a row. */
  async ask(s,re,done,tries=6){
    let no=0;
    for(let i=0;i<tries;i++){
      this.link.q.length=0;await this.put(s);const a=await this.line(900,done);
      if(a&&re.test(a))return a;
      if(a==='?;'){if(++no===2)return null}else no=0;
      if(a!=='?;'||i)await this.sync();
    }
    throw new Fault('quiet');
  }
  async menu(n){const a=await this.ask(`EX${three(n)};`,new RegExp(`^EX${three(n)}[^;]{1,16};$`));return a&&a.slice(5,-1)}
  async setMenu(n,v){                                  // true once the radio reads back the same value
    for(let i=0;i<2;i++){this.link.q.length=0;await this.put(`EX${three(n)}${v};`);if(await this.menu(n)===v)return true;await this.sync()}
    return false;
  }
  async memory(c){const a=await this.ask(`MR${three(c)};`,/^MR\d{3}\d{8}[+-]\d{4}[01][01][1-9A-D]\d\d\d\d\d;$/);return a&&a.slice(5,-1)}
  async setMemory(c,v){
    const put=async x=>{this.link.q.length=0;await this.put('RT0;');await this.put('XT0;');await this.put(`MW${three(c)}${x};`);return this.memory(c)};
    const same=a=>a&&tidy(a)===tidy(v), w=v.slice(0,16)+'0'+v.slice(17);
    for(let i=0;i<2;i++){
      const a=await put(w);if(same(a))return true;
      if(a&&/[37]/.test(v[15])&&same(await put(w.slice(0,15)+(v[15]==='3'?'7':'3')+w.slice(16))))return true;     // CW sidebands can come back swapped
      await this.sync();
    }
    return false;
  }
  async keyer(k){const a=await this.ask(`KM${k};`,new RegExp(`^KM${k}[^;]{0,60};$`));return a&&a.slice(3,-1)}
  async setKeyer(k,v){for(let i=0;i<2;i++){this.link.q.length=0;await this.put(`KM${k}${v};`);if(await this.keyer(k)===v)return true;await this.sync()}return false}
  /* Two bytes of the radio's settings memory. Hidden command, with a checksum both ways. */
  async peek(a){
    const c=raw('SPR',[a>>8,a&255]);let no=0;
    for(let i=0;i<5;i++){
      this.link.q.length=0;await this.put(c);const r=await this.link.bytes(2,900);
      if(r?.length===2&&r[0]===63){if(++no===2)return null;await this.sync();continue}
      const s=r?.length===2?await this.link.bytes(7,900):null,x=s&&[...r,...s];
      if(x?.length===9&&x[0]===83&&x[1]===80&&x[2]===82&&x[3]===a>>8&&x[4]===(a&255)&&x[8]===59&&(x.slice(0,7).reduce((p,q)=>p+q)&255)===x[7])return[x[5],x[6]];
      await this.sync();
    }
    throw new Fault('quiet');
  }
  async poke(a,d,area=USER){
    if(![USER,ALIGN,CONFIG].includes(area)||a<area[0]||a>area[1]-1||a&1)throw new Error('address not allowed');
    for(let i=0;i<3;i++){
      this.link.q.length=0;await this.put(raw('SPW',[a>>8,a&255,...d]));await this.line();
      const r=await this.peek(a);if(r&&r[0]===d[0]&&r[1]===d[1])return true;await this.sync();
    }
    return false;
  }
}
const clockText=v=>v.replace(/^(..)(..)(..)$/,'$1:$2:$3');
const isSpan=n=>n>=128&&n<=150&&!(n&1);
const three=n=>String(n).padStart(3,'0');
const raw=(name,d)=>{const s=name+String.fromCharCode(...d);return s+String.fromCharCode([...s].reduce((a,c)=>a+c.charCodeAt(0),0)&255)+';'};
/* Two memory answers mean the same if only the "memory in use" digit or the sign of a zero offset differs. */
const tidy=v=>v.slice(0,8)+(v.slice(9,13)==='0000'?'+':v[8])+v.slice(9,16)+'0'+v.slice(17);

/* Finds the radio and leaves the line open. Returns null if nothing answers. */
async function findRadio(port,first){
  for(const baud of [...new Set([first,38400,4800,9600,19200].filter(Boolean))]){
    const link=new Link(port);await link.open(baud);let keep=false;
    try{
      const cat=new Cat(link);await cat.put(';');await sleep(150);link.q.length=0;await cat.put('ID;');
      const id=/ID(\d{4});/.exec(await cat.line(800)||'')?.[1];if(!id)continue;
      log(`Radio answered at ${baud} baud: ID ${id}`);
      if(!/^058[0-3]$/.test(id))return{other:RADIOS[id]?'an '+RADIOS[id]:'a model with ID '+id};
      link.q.length=0;await cat.put('VERAH058H;');
      const v=/VER MV(\d\d-\d\d) DSP(\d\d-\d\d) TFT(\d\d-\d\d)/.exec(await cat.line(1500)||''),ok=x=>x&&x!=='00-00'?x:'';
      if(v)log(`Versions: MAIN ${v[1]}, DSP ${v[2]}, TFT ${v[3]}`);
      keep=true;return{cat,baud,id,main:ok(v?.[1]),dsp:ok(v?.[2]),tft:ok(v?.[3])};
    }finally{if(!keep)await link.close()}
  }
  log('No answer at 38400, 4800, 9600, or 19200 baud');return null;
}

/* Turns the radio on. When it is off, with its power supply on, its processor sleeps until something arrives on the cable. It then listens
   for about three seconds: PS; is answered with PS0; and PS1; turns it on. So the right speed is found before anything is switched. */
async function wakeRadio(port,first){
  const speeds=[...new Set([first,38400,4800,9600,19200].filter(Boolean))];
  for(const baud of speeds){
    const link=new Link(port);await link.open(baud);
    try{
      const cat=new Cat(link),ask=async()=>{link.q.length=0;await cat.put('PS;');return await cat.line(400)||''};
      await cat.put(';');await sleep(1200);                                   // the first byte only wakes it
      let a=await ask();if(!/PS[01];/.test(a))a=await ask();
      if(/PS1;/.test(a)){log(`The radio was already on, at ${baud} baud`);return{baud,was:'on'}}
      if(!/PS0;/.test(a))continue;
      log(`The radio is off, and answered at ${baud} baud`);await cat.put('PS1;');
      const end=clock()+25000;let last='';
      while(clock()<end){await sleep(600);link.q.length=0;await cat.put('ID;');
        for(let n=0;n<4;n++){const x=await cat.line(500);if(!x)break;last=x;if(/ID058[0-3];/.test(x)){log('The radio is on');await sleep(1500);return{baud,was:'off'}}}}     // other answers can come first
      log('Last heard: '+(last?JSON.stringify(last):'nothing'));
      throw new Fault('noboot');
    }finally{await link.close()}
  }
  log('Nothing answered at any speed, on or off');return null;
}

/* ================================================================ settings: backup and restore */
const MENUS='FAST DELAY|MID DELAY|SLOW DELAY|AGC SLOPE|MY CALL|MY CALL TIME|VFO COLOR|TFT LAYOUT|DIMMER LED|DIMMER TFT|BAR DISPLAY SELECT|METER TYPE SELECT|BAR MTR PEAK HOLD|ROTATOR START UP|ROTATOR OFFSET ADJ|RX OUT LEVEL|TX OUT LEVEL|F KEYER TYPE|F CW KEYER|R KEYER TYPE|R CW KEYER|ELEKEY TYPE|CW WEIGHT|BEACON TIME|NUMBER STYLE|CONTEST NUMBER|CW MEMORY 1|CW MEMORY 2|CW MEMORY 3|CW MEMORY 4|CW MEMORY 5|ANT SELECT|ANT2 SETTING|NB LEVEL|BEEP LEVEL|MONITOR LEVEL|MOX|RF/SQL VR|CAT RATE|CAT TIME OUT TIMER|CAT RTS|MEM GROUP|QUICK SPLIT FREQ|TXW DIAL SELECT|TX TIME OUT TIMER|uTUNE DIAL STEP|MIC SCAN|MIC SCAN RESUME|FREQ ADJ|AM LCUT FREQ|AM LCUT SLOPE|AM HCUT FREQ|AM HCUT SLOPE|AM MIC GAIN|AM MIC SEL|CW PITCH|CW LCUT FREQ|CW LCUT SLOPE|CW HCUT FREQ|CW HCUT SLOPE|CW AUTO MODE|CW BFO|CW BK-IN|CW BK-IN DELAY|CW WAVE SHAPE|CW FREQ DISPLAY|PC KEYING|QSK|DATA MODE|PSK TONE|OTHER DISP (SSB)|OTHER SHIFT (SSB)|DATA LCUT FREQ|DATA LCUT SLOPE|DATA HCUT FREQ|DATA HCUT SLOPE|DATA MIC GAIN|DATA OUT LEVEL|DATA VOX GAIN|DATA VOX DELAY|FM LCUT FREQ|FM LCUT SLOPE|FM HCUT FREQ|FM HCUT SLOPE|FM MIC GAIN|FM MIC SEL|RPT SHIFT (28MHz)|RPT SHIFT (50MHz)|TONE FREQ|RTTY LCUT FREQ|RTTY LCUT SLOPE|RTTY HCUT FREQ|RTTY HCUT SLOPE|POLARITY-R|POLARITY-T|RTTY OUT LEVEL|RTTY SHIFT|RTTY MARK FREQ|SSB LCUT FREQ|SSB LCUT SLOPE|SSB HCUT FREQ|SSB HCUT SLOPE|SSB MIC SELECT|SSB TX BPF|LSB RX CARRIER|USB RX CARRIER|APF WIDTH|CONTOUR LEVEL|CONTOUR WIDTH|DNR LEVEL|IF NOTCH WIDTH|HF CW SHAPE|HF CW SLOPE|6M CW SHAPE|6M CW SLOPE|HF PSK SHAPE|HF PSK SLOPE|HF FSK SHAPE|HF FSK SLOPE|HF SSB SHAPE|HF SSB SLOPE|6M SSB SHAPE|6M SSB SLOPE|SCOPE MODE|SCOPE SPEED|SCOPE AUTO TIME|START DIAL SPEED|CENTER SPAN FREQ|FIX 1.8MHz|FIX 1.8MHz SPAN|FIX 3.5MHz|FIX 3.5MHz SPAN|FIX 5.0MHz|FIX 5.0MHz SPAN|FIX 7.0MHz|FIX 7.0MHz SPAN|FIX 10MHz|FIX 10MHz SPAN|FIX 14MHz|FIX 14MHz SPAN|FIX 18MHz|FIX 18MHz SPAN|FIX 21MHz|FIX 21MHz SPAN|FIX 24MHz|FIX 24MHz SPAN|FIX 28MHz|FIX 28MHz SPAN|FIX 50MHz|FIX 50MHz SPAN|CW DIAL STEP|DATA DIAL STEP|AM/FM DIAL STEP|RTTY DIAL STEP|SSB DIAL STEP|AM CH STEP|FM CH STEP|1MHz/100kHz SELECT|PRMTRC EQ1 FREQ|PRMTRC EQ1 LEVEL|PRMTRC EQ1 BWTH|PRMTRC EQ2 FREQ|PRMTRC EQ2 LEVEL|PRMTRC EQ2 BWTH|PRMTRC EQ3 FREQ|PRMTRC EQ3 LEVEL|PRMTRC EQ3 BWTH|P-PRMTRC EQ1 FREQ|P-PRMTRC EQ1 LEVEL|P-PRMTRC EQ1 BWTH|P-PRMTRC EQ2 FREQ|P-PRMTRC EQ2 LEVEL|P-PRMTRC EQ2 BWTH|P-PRMTRC EQ3 FREQ|P-PRMTRC EQ3 LEVEL|P-PRMTRC EQ3 BWTH|TX PWR/PROC CONTROL|EXT AMP TUNING PWR|TUNER SELECT|VOX SELECT|VOX GAIN|VOX DELAY|ANTI VOX GAIN|EMERGENCY FREQ TX|FFT DISPLAY MODE|FFT ATT|CW DECODE BW|RX USOS|TX USOS|RX NEW LINE CODE|TX AUTO CR+LF|TX DIDDLE|BAUDOT CODE|PSK MODE|DECODE AFC RANGE|QPSK POLARITY REV'.split('|');
const FACTORY='0500 1000 4000 0 FTDX1200 1 0 0 1 08 1 0 0 0 00 050 050 2 0 2 0 1 30 000 0 0001 1 1 1 0 0 0 0 050 050 050 1 0 0 0 1 0 +05 1 00 1 1 1 +00 00 0 00 0 0030 0 40 04 1 11 1 0 0 0 0200 2 1 0 0 0 0 +0000 +1000 05 1 47 1 1000 050 050 0300 04 1 00 0 0030 0 0100 1000 00 05 1 00 1 0 0 050 0 1 03 0 47 1 0 3 +000 +000 1 -15 10 03 1 0 1 0 1 1 1 1 1 1 1 0 1 0 0 0 4 04 01800 05 03500 06 05250 05 07000 06 10100 03 14000 06 18068 04 21000 06 24890 04 28000 07 50000 07 2 1 1 1 2 1 0 0 02 +00 01 02 +00 01 07 +05 01 02 -03 02 02 +00 01 07 +05 01 0 3 0 0 050 0500 050 0 0 1 2 1 1 0 1 1 1 0 1 0'.split(' ');
const MODES={1:'LSB',2:'USB',3:'CW',4:'FM',5:'AM',6:'RTTY-LSB',7:'CW-R',8:'DATA-LSB',9:'RTTY-USB',A:'DATA-FM',B:'FM-N',C:'DATA-USB',D:'AM-N'};
const chan=n=>n<100?String(n):'P'+(((n-100)>>1)+1)+(n&1?'U':'L');
const CHANNELS=117, EE=0x46ca, CONFIG=[6,8], ALIGN=[0x0a,0x16a], USER=[0x16a,EE], MEM=0x23fe, MEMSZ=0x44, BITS=0x23e0;
/* Twelve display settings the radio accepts over CAT but forgets when it is turned off. On MAIN 01-14 they are written where the radio keeps them. */
const SPANS=[[0x18a,130,132],[0x18b,134,136],[0x18c,138,140],[0x18d,142,144],[0x18e,146,148],[0x18f,150,0],[0x1a0,0,128]];

/* Writes those twelve where they last. The value of each comes from get(menu number). */
async function keepSpans(cat,get){
  const want=k=>{const v=k?get(k):'';return/^0[0-9]$/.test(v||'')?+v:null},now={};
  for(const a of[0x18a,0x18c,0x18e,0x1a0]){const d=await cat.peek(a);if(d){now[a]=d[0];now[a+1]=d[1]}}
  const next={...now};for(const[a,h,l]of SPANS){if(!(a in now))continue;const x=want(h),y=want(l);next[a]=(x===null?now[a]&0xf0:x<<4)|(y===null?now[a]&15:y)}
  let ok=true;for(const a of[0x18a,0x18c,0x18e,0x1a0])if(a in now&&(next[a]!==now[a]||next[a+1]!==now[a+1]))ok=await cat.poke(a,[next[a],next[a+1]])&&ok;
  return ok&&Object.keys(now).length===8;
}

const packCopy=m=>{const o=[];for(let i=0;i<m.length;i++){if(m[i]===null)continue;let j=i;while(j<m.length&&m[j]!==null)j++;o.push([i,hex(m.slice(i,j))]);i=j}return o};
const openCopy=c=>{const m=Array(EE).fill(null);for(const[a,h]of c)for(let i=0;i<h.length/2;i++)m[a+i]=parseInt(h.substr(i*2,2),16);return m};
/* Which addresses are worth copying: everything except memory channels that are empty. */
function wanted(bits){const w=[];for(let a=0;a<EE;a+=2){const c=Math.floor((a-MEM)/MEMSZ),d=Math.floor((a+1-MEM)/MEMSZ),on=c=>c<0||c>=CHANNELS||bits[c>>3]>>(c&7)&1;if(a<MEM-1||on(c)||on(d))w.push(a)}return w}
async function readCopy(cat,tick){
  const mark=await cat.peek(4);if(!mark||mark[0]!==0xa5||mark[1]!==0x5a)return null;
  const m=Array(EE).fill(null),bits=[];for(let i=0;i<16;i+=2)bits.push(...(await cat.peek(BITS+i))||[]);
  if(bits.length<16)return null;
  const w=wanted(bits);let i=0;for(const a of w){tick(i++,w.length);const d=await cat.peek(a);if(!d)return null;m[a]=d[0];m[a+1]=d[1]}
  return m;
}
async function backup(info,tick){
  const{cat}=info,b={app:'rfBurner',kind:'settings',format:1,made:new Date().toISOString(),radio:{id:info.id,main:info.main,dsp:info.dsp,tft:info.tft},menus:{},memories:{},keyer:{}};
  for(let n=1;n<=MENUS.length;n++){tick('menus',n-1,MENUS.length);const v=await cat.menu(n);if(v!==null)b.menus[three(n)]=v}
  for(let c=1;c<=CHANNELS;c++){tick('memories',c-1,CHANNELS);const v=await cat.memory(c);if(v)b.memories[three(c)]=v}
  for(let k=1;k<=5;k++){const v=await cat.keyer(k);if(v!==null)b.keyer[k]=v}
  if(Object.keys(b.menus).length<150)throw new Fault('few');
  const m=await readCopy(cat,(i,n)=>tick('copy',i,n));if(m)b.copy=packCopy(m);
  if(info.practice)b.practice=true;
  b.sha256=await sealOf(b);
  log(`Backup: ${Object.keys(b.menus).length} menus, ${Object.keys(b.memories).length} memories, ${Object.keys(b.keyer).length} keyer messages, ${b.copy?'with a full copy':'no full copy on this MAIN version'}`);
  return b;
}
const sealOf=b=>{const c={...b};delete c.sha256;return sha(enc(JSON.stringify(c)))};
async function openBackup(text,practice){
  let b;try{b=JSON.parse(text)}catch{throw new Fault("This isn't a settings backup from this app.")}
  if(!['rfBurner','FTDX1200 Updater'].includes(b?.app)||b.kind!=='settings')throw new Fault("This isn't a settings backup from this app.");
  if(b.practice&&!practice)throw new Fault('This backup came from practice mode, not from a real radio.');
  if(b.format!==1)throw new Fault('This backup was made by a newer version of this app.');
  if(b.sha256!==await sealOf(b))throw new Fault('This backup file is damaged or was edited, so the app will not write it to a radio.');
  const ok=Object.entries(b.menus).every(([k,v])=>/^\d{3}$/.test(k)&&+k>=1&&+k<=196&&/^[^;]{1,16}$/.test(v))&&Object.entries(b.memories).every(([k,v])=>/^\d{3}$/.test(k)&&+k>=1&&+k<=CHANNELS&&/^\d{8}[+-]\d{4}[01][01][1-9A-D]\d{5}$/.test(v))&&Object.entries(b.keyer).every(([k,v])=>/^[1-5]$/.test(k)&&/^[^;]{0,60}$/.test(v));
  if(!ok)throw new Fault('This backup file is damaged, so the app will not write it to a radio.');
  return b;
}
const pairs=o=>Object.entries(o).sort((a,b)=>a[0]-b[0]);                    // JavaScript lists "100" before "001" otherwise
const shape=v=>v.length+(/^[+-]/.test(v)?'s':'');
const LAST=[40,41,39];                                 // cable settings go last: changing them can end the conversation
/* What is different between the radio and a backup. */
async function compare(cat,b,tick){
  const d={menus:[],memories:[],keyer:[],odd:[]};let i=0;const M=pairs(b.menus),C=pairs(b.memories),K=pairs(b.keyer),n=M.length+C.length+K.length;
  for(const[k,v]of M){tick(i++,n);const r=await cat.menu(+k);if(r===null||shape(r)!==shape(v))d.odd.push([+k,v,r]);else if(r!==v)d.menus.push([+k,v,r])}
  for(const[k,v]of C){tick(i++,n);const r=await cat.memory(+k);if(!r||tidy(r)!==tidy(v))d.memories.push([+k,v,r])}
  for(const[k,v]of K){tick(i++,n);const r=await cat.keyer(+k);if(r!==v)d.keyer.push([+k,v,r])}
  return d;
}
/* Can the byte-for-byte copy go back? Only to the same radio on the same, tested MAIN version. */
async function exactCheck(info,b,tick=()=>{}){
  if(!b.copy)return'none';if(info.main!=='01-14'||b.radio.main!==info.main)return'version';
  const m=openCopy(b.copy);if(m[4]!==0xa5||m[5]!==0x5a)return'none';
  for(let a=ALIGN[0];a<ALIGN[1];a+=2){tick(a-ALIGN[0],ALIGN[1]-ALIGN[0]);const d=await info.cat.peek(a);if(!d)return'none';if(d[0]!==m[a]||d[1]!==m[a+1])return'other'}
  return'yes';
}
async function restore(info,b,diff,exact,tick){
  const{cat}=info,left=[];
  if(diff.odd.length>3)throw new Fault('layout');
  const at=/^IF.{16}([01])([01])/.exec(await cat.ask('IF;',/^IF.{24};$/)||'');
  if(exact){
    const m=openCopy(b.copy),rate=0x202,list=[];for(let a=USER[0];a<EE;a+=2)if(m[a]!==null&&m[a+1]!==null&&a!==rate)list.push(a);
    let i=0,w=0;for(const a of list){tick('exact',i++,list.length);const d=await cat.peek(a);if(!d)throw new Fault('quiet');if(d[0]!==m[a]||d[1]!==m[a+1]){if(!await cat.poke(a,[m[a],m[a+1]]))left.push('settings memory at '+a.toString(16));w++}}
    log(`Exact copy: ${w} of ${list.length} places were different and have been written`);
  }else if(info.main==='01-14'){                       // the twelve span menus, kept properly
    if(diff.menus.some(([k])=>isSpan(k)))await keepSpans(cat,k=>b.menus[three(k)]);
  }
  const menus=pairs(b.menus).filter(([k])=>!diff.odd.some(o=>o[0]===+k)).map(([k,v])=>[+k,v]).sort((a,c)=>LAST.indexOf(a[0])-LAST.indexOf(c[0]));
  const mem=pairs(b.memories),key=pairs(b.keyer),n=menus.length+mem.length+key.length;let i=0,did=0;
  for(const[k,v]of menus.filter(m=>!LAST.includes(m[0]))){tick('menus',i++,n);if(await cat.menu(k)!==v){did++;if(!await cat.setMenu(k,v))left.push(`Menu ${three(k)} ${MENUS[k-1]}: ${v}`)}}
  let wrote=0;for(const[k,v]of mem){tick('memories',i++,n);const r=await cat.memory(+k);if(!r||tidy(r)!==tidy(v)){did++;wrote++;if(!await cat.setMemory(+k,v))left.push(`Memory ${chan(+k)}: ${mhz(v)} MHz ${MODES[v[15]]}`)}}
  for(const[k,v]of key){tick('keyer',i++,n);if(await cat.keyer(k)!==v){did++;if(!await cat.setKeyer(k,v))left.push(`Keyer message ${k}`)}}
  if(wrote){                                           // writing memories leaves the radio on the last one; go back to the VFO
    const f=await cat.ask('IF;',/^IF.{24};$/);if(f&&f[21]==='1'){await cat.put('VM;');await sleep(80);await cat.sync()}
    if(at?.[1]==='1')await cat.put('RT1;');if(at?.[2]==='1')await cat.put('XT1;');
  }
  for(const[o,v]of diff.odd.map(x=>[x[0],x[1]]))left.push(`Menu ${three(o)} ${MENUS[o-1]}: ${v}`);
  for(const k of LAST){const v=b.menus[three(k)];if(v===undefined||diff.odd.some(o=>o[0]===k))continue;tick('menus',i++,n);if(await cat.menu(k)!==v){did++;try{if(!await cat.setMenu(k,v))left.push(`Menu ${three(k)} ${MENUS[k-1]}: ${v}`)}catch(e){if(k!==39||e.kind!=='quiet')throw e}}}
  did=Math.max(0,diff.menus.length+diff.memories.length+diff.keyer.length-left.length+diff.odd.length);log(`Restore: ${did} settings put back, ${left.length} could not be`);return{did,left};
}
const mhz=v=>(+v.slice(0,8)/1e6).toFixed(5);
function memoriesCsv(b){
  const rows=[['Channel','MHz','Mode','Clarifier Hz','RX clarifier','TX clarifier','Tone','Shift']];
  for(const[k,v]of pairs(b.memories))rows.push([chan(+k),mhz(v),MODES[v[15]],+v.slice(8,13),v[13]==='1'?'on':'off',v[14]==='1'?'on':'off',['off','encode and decode','encode'][v[17]]||v[17],['simplex','plus','minus'][v[20]]||v[20]]);
  return rows.map(r=>r.join(',')).join('\r\n')+'\r\n';
}

/* ================================================================ menu definitions: what each menu's values mean
   STOCK (src/menus.json) describes Yaesu's MAIN 01-14. Other firmware can bring its own file in the same form. Nothing here is trusted
   blindly: a menu whose value doesn't fit its definition is shown as the radio sends it, and every write is read back. */
function openDefs(text){
  const no=()=>{throw new Fault('This is not a menu definitions file, or it has a mistake in it.')};let d;try{d=JSON.parse(text)}catch{no()}
  if(d?.kind!=='rfBurner menus')no();if(d.format!==1)throw new Fault('These definitions were made for a newer version of this app.');
  const str=(s,n)=>typeof s==='string'&&s.length<=n,obj=o=>o&&typeof o==='object'&&!Array.isArray(o),value=s=>str(s,16)&&/^[ -:<-~]+$/.test(s),list=l=>obj(l)&&Object.keys(l).length>0&&Object.entries(l).every(([v,t])=>value(v)&&str(t,60));
  if(!str(d.name,60)||!Array.isArray(d.main)||!d.main.every(v=>/^\d\d-\d\d$/.test(v))||!obj(d.menus)||(d.lists!==undefined&&!(obj(d.lists)&&Object.values(d.lists).every(list))))no();
  for(const[k,m]of Object.entries(d.menus)){
    if(!/^\d{3}$/.test(k)||k==='000'||!obj(m)||!str(m.group,30)||!str(m.name,40)||(m.default!==undefined&&!value(m.default))||(m.note!==undefined&&!str(m.note,200))||(m.find!==undefined&&!str(m.find,200)))no();
    if(typeof m.list==='string'){if(!Object.hasOwn(d.lists||{},m.list))no();m.list=d.lists[m.list]}
    const kinds=['list','range','text'].filter(x=>m[x]!==undefined);if(kinds.length>1)no();          // none at all is fine: that menu is edited raw
    if(m.list&&!list(m.list))no();
    if(m.range&&!(Array.isArray(m.range)&&m.range.length===3&&m.range.every(Number.isInteger)&&m.range[0]<=m.range[1]&&m.range[2]>0&&Number.isInteger(m.digits)&&m.digits>0&&m.digits<9&&(m.signed||m.range[0]>=0)&&(m.unit===undefined||str(m.unit,12))))no();
    if(m.text!==undefined&&!(Number.isInteger(m.text)&&m.text>0&&m.text<=16))no();
  }
  return d;
}
const encode=(m,x)=>m.scale?encode({...m,scale:0},Math.round(x/m.scale)):m.signed?(x<0?'-':'+')+String(Math.abs(x)).padStart(m.digits-1,'0'):String(x).padStart(m.digits,'0');
/* What a value means under a definition, or null if it doesn't fit. */
function meaning(m,v){
  if(!m||typeof v!=='string')return null;
  if(m.list)return Object.hasOwn(m.list,v)?m.list[v]:null;
  if(m.range){const x=/^[+-]?\d+$/.test(v)?+v:NaN,[lo,hi,by]=m.range;return x>=lo&&x<=hi&&(x-lo)%by===0&&encode({...m,scale:0},x)===v.replace(/^-(0+)$/,'+$1')?x*(m.scale||1)+(m.unit?' '+m.unit:''):null}
  if(m.clock)return clockText(v);
  if(m.msg)return(m.fe?v.trimEnd():plain(v))||'(empty)';
  if(m.text)return v.length===m.text?v.trimEnd()||'(empty)':null;
  return null;
}
/* Every menu the radio has, including any past the last one that is defined. */
async function readMenus(info,defs,tick){
  const top=Math.max(MENUS.length,...Object.keys(defs.menus).map(Number)),o={};let n=1;
  for(;n<=top;n++){tick('menus',n-1,top);const v=await info.cat.menu(n);if(v!==null)o[n]=v}
  for(;n<1000;n++){const v=await info.cat.menu(n);if(v===null)break;o[n]=v}
  if(!Object.keys(o).length)throw new Fault('few');
  log(`Menus: ${Object.keys(o).length} read, described by ${defs.name}`);return o;
}
/* Writes the changes, [menu, value before, new value], and says which ones the radio took. */
async function writeMenus(info,changes,stock,tick){
  const{cat}=info,did=[],left=[],spans=changes.filter(c=>isSpan(c[0]));let i=0,forgets=[];
  for(const[n,was,v]of[...changes].sort((a,b)=>LAST.indexOf(a[0])-LAST.indexOf(b[0]))){
    tick('write',i++,changes.length);if(!/^[ -:<-~]{1,16}$/.test(v))throw new Error('value not allowed');
    let ok;try{ok=await cat.setMenu(n,v)}catch(e){if(!LAST.includes(n)||e.kind!=='quiet')throw Object.assign(e,{did});ok=null}     // changing the cable settings can end the conversation
    log(`Menu ${three(n)}: ${was} to ${v}: ${ok?'done':ok===null?'the radio stopped answering, as it can after this menu':'refused'}`);
    if(ok===false)left.push([n,was,v]);else did.push([n,was,v]);if(ok===null)break}
  const now=spans.filter(c=>did.some(d=>d[0]===c[0]));
  if(now.length){let ok=false;                         // only on the firmware whose settings memory is known, and only if it looks as expected
    if(stock&&info.main==='01-14'&&await spansFit(cat)){const v={};for(const[n,,x]of now)v[n]=x;ok=await keepSpans(cat,k=>v[k])}
    if(!ok)forgets=now.map(c=>c[0]);log('Scope spans: '+(ok?'stored where the radio keeps them':'the radio will forget these when it is turned off'))}
  return{did,left,forgets};
}
async function spansFit(cat){for(const[a,h,l]of SPANS){const d=await cat.peek(a&~1);if(!d)return false;const b=d[a&1];if((h&&(b>>4<2||b>>4>7))||(l&&((b&15)<2||(b&15)>7)))return false}return true}

/* ================================================================ hidden settings (MAIN 01-14)
   Found in Yaesu's firmware and checked by running it. Two bytes at address 6 hold the transmit range, region, and power version. */
const RANGES=[[0x00,'Normal','Only the bands for the region below.'],[0x08,'Wider bands','1.8 to 2, 3.5 to 4, 7 to 7.5, 10 to 10.5, 14 to 14.5, 18 to 18.5, 21 to 21.5, 24.5 to 25, 28 to 30, and 50 to 54 MHz.'],[0x10,'All of HF, and 6 m','1.8 to 30 and 50 to 54 MHz.'],[0x18,'Everything','1.8 to 56 MHz with no gaps.']];
const REGIONS=[['USA','160 m from 1.8, 80 m to 4.0, 40 m to 7.3, 6 m to 54'],['Japan','Same limits as the USA in this firmware'],['Region 2','80 m to 3.8, 60 m from 5.25 to 5.4065, 40 m to 7.2, 6 m to 52'],['Region 3','80 m to 3.8, 60 m from 5.3515 to 5.3665, 40 m to 7.2, 6 m to 52'],['Region 4','160 m from 1.83 to 1.85, 80 m to 3.8, 40 m to 7.1, 6 m to 52'],['Region 5','160 m from 1.82 to 1.85, 80 m to 3.8, 40 m to 7.1, 6 m to 52'],['Region 6','Same limits as the USA'],['Region 7','160 m to 1.825, 80 m from 3.5 to 3.55 and 3.79 to 3.8, 40 m to 7.1, 6 m to 54']];
const POWERS=[[0x60,'100 watts'],[0x00,'50 watts'],[0x20,'10 watts, 20 on 6 m'],[0x40,'10 watts']];
const SWITCHES=[[0x1cd,'Clock on the display','Shows the time where the clarifier offset normally is.'],[0x197,'Extra SSB transmit filter','When menu 104 SSB TX BPF is 3000WB, the radio uses a filter named TTBF instead. Its width is not known.'],[0x1a9,'Later squeeze on the keyer','With ELEKEY-B, a squeezed dot paddle is ignored for the first dot-length of each dash.']];
const RESTARTS=[[5,'Version screen','Shows every firmware version on the display.'],[4,'Display test','Fills the display with test colors. The down key changes them.'],[6,'DSP update mode','Same as holding MOX and BK-IN.'],[7,'TFT update mode','Same as holding NOTCH and CONT/APF.'],[1,'Full reset','Clears menus and memories, and sets the transmit range back to normal. Same as holding FAST and LOCK.',1],[2,'Full reset, with region','A full reset that also reloads the region and power version the radio was built with.',1],[0,'Alignment mode','Yaesu’s service menu. Changes made there alter the factory alignment.',1]];
async function readHidden(info){
  const{cat}=info;if(info.main!=='01-14'&&!info.practice)throw new Fault('old');
  const w=await cat.peek(6),j=/^JP1200([0-9A-F]{4})([0-9A-F]{4});$/.exec(await cat.ask('JP1200;',/^JP1200[0-9A-F]{8};$/)||'');
  if(!w||!j||(parseInt(j[1],16)^parseInt(j[2],16))!==0xffff)throw new Fault('old');
  const h={word:w[0]<<8|w[1],live:parseInt(j[1],16),sw:{}};
  for(const[a]of SWITCHES){const d=await cat.peek(a&~1);if(!d)throw new Fault('old');h.sw[a]=!!(d[a&1]&0x80)}
  let id='';for(let a=ALIGN[0];a<ALIGN[0]+32;a+=2){const d=await cat.peek(a);if(!d)throw new Fault('old');id+=hex(d)}
  h.id=(await sha(enc(id))).slice(0,12);             // tells two radios apart by their alignment
  return h;
}
async function writeHidden(info,was,want){
  const{cat}=info;let n=0;
  if(want.word!==was.word){
    const w=await cat.peek(6);if(!w||(w[0]<<8|w[1])!==was.word)throw new Fault('moved');       // someone else changed it since it was read
    if((want.word^was.word)&~0x7f)throw new Error('bits not allowed');
    if(!await cat.poke(6,[want.word>>8,want.word&255],CONFIG))throw new Fault('kept');n++;log(`Hidden: configuration ${was.word.toString(16).padStart(4,'0')} is now ${want.word.toString(16).padStart(4,'0')}`)}
  for(const[a,t]of SWITCHES)if(want.sw[a]!==was.sw[a]){
    const b=a&~1,d=await cat.peek(b);if(!d)throw new Fault('quiet');d[a&1]=d[a&1]&0x7f|(want.sw[a]?0x80:0);
    if(!await cat.poke(b,d))throw new Fault('kept');n++;log(`Hidden: ${t} ${want.sw[a]?'on':'off'}`)}
  return n;
}
async function restart(info,n){await info.cat.sync();await info.cat.put('ZZPE12000'+n+';');const a=await info.cat.line(700);if(a==='?;')throw new Fault('old');log('Hidden: restart '+n)}
/* to is 'local', 'utc', or hhmmss. Returns what the radio says afterwards. */
async function setClock(info,to){
  const{cat}=info,auto=to==='local'||to==='utc';cat.panel=true;if(auto)await sleep(1000-Date.now()%1000);        // start on a whole second
  const d=new Date(),t=!auto?to:(to==='utc'?[d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()]:[d.getHours(),d.getMinutes(),d.getSeconds()]).map(two).join('');
  cat.link.q.length=0;await cat.put('DT1'+t+';');if(await cat.line(400)==='?;')throw new Fault('old');
  const a=await cat.ask('DT1;',/^DT1\d{6};$/),now=a&&a.slice(3,9),secs=s=>+s.slice(0,2)*3600+ +s.slice(2,4)*60+ +s.slice(4);
  if(!now||(secs(now)-secs(t)+86400)%86400>5)throw new Fault('kept');
  log(`Clock: set to ${t}${to==='utc'?' UTC':auto?' local time':''}, and the radio says ${now}`);return now;
}
/* Factory alignment. Only written back when the user asks for exactly that. */
async function compareAlign(cat,b,tick){const m=openCopy(b.copy),d=[];for(let a=ALIGN[0];a<ALIGN[1];a+=2){tick('align',a-ALIGN[0],ALIGN[1]-ALIGN[0]);const x=await cat.peek(a);if(!x)throw new Fault('old');if(m[a]===null||m[a+1]===null)throw new Fault('few');if(x[0]!==m[a]||x[1]!==m[a+1])d.push([a,[m[a],m[a+1]],(x[0]!==m[a])+(x[1]!==m[a+1])])}return d}
async function restoreAlign(cat,d,tick){let i=0;for(const[a,v]of d){tick('align',i++,d.length);if(!await cat.poke(a,v,ALIGN))throw new Fault('kept')}log(`Alignment: ${d.length} places put back`)}

/* ================================================================ update: DSP. Protocol of Yaesu's FW-DSP */
const ACK=6,NAK=21,BLOCK=1024;
async function reply(link,ms){          // true, false, or null if the radio said nothing
  const end=clock()+ms;
  for(;;){const b=await link.byte(Math.max(0,end-clock()));if(b===null)return null;if(b===ACK)return true;if(b===NAK)return false}
}
async function writeDsp(port,f,tick){
  const link=new Link(port);await link.open(38400);
  try{
    let ok;tick('wait',0);
    for(let i=0;i<3;i++){await link.send([7]);ok=await reply(link,10000*T);if(ok!==false)break}
    if(!ok)throw new Fault('silent');
    log('DSP: radio is in update mode. Sending '+f.data.length+' bytes');
    const n=Math.ceil(f.data.length/BLOCK);
    for(let i=0;i<n;i++){
      tick(i?'write':'erase',i/n);
      const b=new Uint8Array(BLOCK);b.set(f.data.subarray(i*BLOCK,(i+1)*BLOCK));
      try{await link.send(b);ok=await reply(link,40000*T)}catch(e){throw new Fault(e.kind||'gone',i/n)}
      if(ok===null)throw new Fault('stopped',i/n);if(!ok)throw new Fault('refused',i/n);
    }
    log('DSP: the radio accepted all the data and its checksum');
    for(let s=port.quick?4:Math.ceil(20*T);s>0;s--){tick('save',1,s);await sleep(1000)}
  }finally{await link.close()}
}

/* ================================================================ update: MAIN. The processor's built-in boot mode, as described in Renesas' hardware manual
   Everything before the erase command only asks questions. Any wrong answer there stops the update with nothing changed. */
const BOOTERR={0x11:'checksum error',0x21:'different processor',0x22:'different clock',0x24:'speed not accepted',0x25:'frequency not accepted',0x26:'frequency not accepted',0x27:'frequency not accepted',0x2a:'address error',0x51:'erase error',0x52:'not blank after erasing',0x53:'write error',0x54:'could not start writing',0xff:'speed not confirmed'};
const summed=d=>[...d,-d.reduce((a,x)=>a+x,0)&255];
async function writeMain(port,f,tick){
  let link=new Link(port),erased=false,at=0;link.settle=port.quick?20:120;
  const okay=async(cmd,ms,what)=>{                      // send a command and expect 06
    link.q.length=0;await link.send(cmd);const r=await link.byte(ms);
    if(r===ACK)return;if(r===null)throw new Fault('stopped');
    const e=await link.byte(1000);throw new Fault('chip',0,{code:e,why:`${what}: ${BOOTERR[e]||'answer '+hex([r,e??0])}`});
  };
  const answer=async(cmd,n,ms,what)=>{                  // send a command and expect n bytes that add up to zero
    link.q.length=0;await link.send(cmd);const r=await link.bytes(n,ms);
    if(!r)throw new Fault('stopped');if(r.length!==n||r.reduce((a,x)=>a+x,0)&255)throw new Fault('chip',0,{why:`${what}: answer ${hex(r)}`});return r;
  };
  const status=async(want,what)=>{const r=await answer([0x4f],5,5000*T,what);if(r[0]!==0x5f||r[2]!==want||r[3]!==0)throw new Fault('chip',0,{why:`${what}: status ${hex(r)}`})};
  try{
    tick('wait',0);let hit=false;
    for(const baud of[9600,4800,2400]){
      await link.open(baud,1);
      for(let i=0;i<20&&!hit;i++){await sleep(10);await link.send([0]);hit=await link.byte(500*T)===0}
      if(hit)break;await link.close();link=new Link(port);link.settle=port.quick?20:120;
    }
    if(!hit)throw new Fault('silent');
    link.q.length=0;await link.send([0x55]);let r;do r=await link.byte(2000);while(r===0);
    if(r!==0xe6)throw new Fault('silent');
    log(`MAIN: the processor answered in boot mode at ${link.baud} baud`);
    r=await answer([0x27],5,2000,'Block size');if(r[0]!==0x37||r[2]!==0||r[3]!==UNIT)throw new Fault('chip',0,{why:'Block size: '+hex(r)});
    r=await answer([0x29],4,2000,'Memory layout');if(r[2]!==0)throw new Fault('chip',0,{why:'Memory layout: '+hex(r)});
    await okay(summed([0x10,4,0x31,0x5a,0x30,0x31]),2000,'Processor type');
    await okay(summed([0x11,1,0]),2000,'Clock');
    await okay(summed([0x3f,7,1,0x80,4,0x56,2,4,2]),2000,'Speed');
    await sleep(20);await link.close();await sleep(50);await link.open(38400,1);
    await okay([6],3000,'Speed check');
    log('MAIN: processor type, clock, and speed confirmed. Erasing');
    tick('erase',0);erased=true;await okay([0x40],60000*T,'Erase');
    await status(0x3f,'After erasing');await okay([0x4d],20000*T,'Blank check');await okay([0x43],5000*T,'Start writing');
    const n=f.data.length/UNIT;
    for(let i=0;i<n;i++){
      at=i/n;tick('write',at);const a=i*UNIT,p=summed([0x50,a>>>24,a>>16&255,a>>8&255,a&255,...f.data.subarray(a,a+UNIT)]);
      for(let k=0;;k++)try{await okay(p,5000*T,'Block '+i);break}catch(e){if(e.code===0x11&&k<3){log(`MAIN: block ${i} arrived damaged and is being sent again`);continue}throw e}
    }
    at=1;tick('check',1);await okay(summed([0x50,255,255,255,255]),5000*T,'Finish');await status(0x3f,'After writing');
    r=await answer([0x4b],7,20000*T,'Checksum');const got=(r[2]*0x1000000+(r[3]<<16|r[4]<<8|r[5]))>>>0;
    log(`MAIN: the processor's own checksum is ${got.toString(16)}, the file's is ${f.sum.toString(16)}`);
    if(r[0]!==0x5b||got!==f.sum)throw new Fault('sum',1);
    await link.close();
  }catch(e){
    try{await link.close()}catch{}
    if(!(e instanceof Fault))throw e;                   // the adapter could not be opened
    if(e.why)log('MAIN: '+e.why);
    e.at=at;e.erased=erased;if(!erased&&e.kind!=='silent'&&e.kind!=='gone')e.kind='early';throw e;
  }
}

/* ================================================================ update: TFT. Protocol of Yaesu's TFW */
const TFTDATA=246;
const packet=(cmd,d=[])=>{const p=new Uint8Array(d.length+5);p[0]=2;p[1]=cmd;p[2]=d.length+5;p.set(d,3);p[p.length-2]=3;let s=0;for(const x of p)s+=x;p[p.length-1]=s;return p};
async function readPacket(link,ms){
  const end=clock()+ms,q=[];
  for(;;){
    const b=await link.byte(Math.max(0,end-clock()));if(b===null)return null;q.push(b);
    while(q.length){
      if(q[0]!==2||(q.length>2&&q[2]<5)){q.shift();continue}
      if(q.length<3||q.length<q[2])break;
      const p=q.slice(0,q[2]);if(p[p.length-2]===3&&(p.slice(0,-1).reduce((a,x)=>a+x,0)&255)===p[p.length-1])return{cmd:p[1],data:p.slice(3,-2)};
      q.shift();
    }
  }
}
async function writeTft(port,f,tick){
  const link=new Link(port);await link.open(115200);const n=f.data.length;let at=0,writing=false;
  const expect=async(want,ms)=>{const r=await readPacket(link,ms);if(!r)throw new Fault('stopped');if(r.cmd===0xff)throw new Fault('refused');if(r.cmd!==want)throw new Fault('odd');return r};
  try{
    tick('wait',0);let hit=null;
    for(let i=0;i<3&&!hit;i++){link.q.length=0;await link.send(packet(0x11));hit=await readPacket(link,5000*T)}
    if(!hit||hit.cmd!==0x81)throw new Fault('silent');
    log('TFT: the display is in update mode. Sending '+n+' bytes');
    for(let o=0;o<n;o+=TFTDATA){
      at=o/n;tick('send',at);const d=f.data.subarray(o,o+TFTDATA),p=new Uint8Array(d.length+4);p.set([o>>>24,o>>16&255,o>>8&255,o&255]);p.set(d,4);
      await link.send(packet(0x12,p));await expect(0x82,5000*T);
    }
    log('TFT: the display has the whole file. Writing');
    tick('burn',0);at=0;writing=true;await link.send(packet(0x13));await expect(0x83,30000*T);
    for(;;){
      const r=await readPacket(link,300000*T);if(!r)throw new Fault('stopped');
      if(r.cmd===0x14&&r.data.length>=4){at=Math.min(1,be32(Uint8Array.from(r.data),0)/n);tick('burn',at)}
      else if(r.cmd===0x15)break;else if(r.cmd===0xff)throw new Fault('refused');
    }
    tick('burn',1);log('TFT: the display reports it is finished');
  }catch(e){if(e instanceof Fault){e.at=at;e.writing=writing;if(!writing&&e.kind!=='silent'&&e.kind!=='gone'){e.was=e.kind;e.kind='early'}}throw e}
  finally{await link.close()}
}
