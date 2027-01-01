/* ================================================================ front panel controls
   Everything the radio's knobs, buttons, and arrow-key functions do that can be reached over CAT and isn't a numbered menu.
   Values and modes were checked by running MAIN 01-14's own command code. It differs from the CAT manual in places: the speech
   processor and mic equalizer count from 0, not 1, and several commands are refused, or answer "off", in the wrong mode.
   A setting has get (what to ask), rx (where the value is in the answer), and set (what to send). An action has does. tx marks what can transmit. */
const seq=(a,b,f,by=1)=>{const o={};for(let i=a;i<=b;i+=by){const[k,v]=f(i);o[k]=v}return o},dd=n=>String(n).padStart(2,'0');
const ONOFF={0:'OFF',1:'ON'},TONES='67.0 69.3 71.9 74.4 77.0 79.7 82.5 85.4 88.5 91.5 94.8 97.4 100.0 103.5 107.2 110.9 114.8 118.8 123.0 127.3 131.8 136.5 141.3 146.2 151.4 156.7 159.8 162.2 165.5 167.9 171.3 173.8 177.3 179.9 183.5 186.2 189.9 192.8 196.6 199.5 203.5 206.5 210.7 218.1 225.7 229.1 233.6 241.8 250.3 254.1'.split(' ');
const WIDE={ssb:{'00':'Default',...seq(9,25,i=>[dd(i),[1800,1950,2100,2200,2300,2400,2500,2600,2700,2800,2900,3000,3200,3400,3600,3800,4000][i-9]+' Hz'])},cw:{'00':'Default',...seq(10,16,i=>[dd(i),[500,800,1200,1400,1700,2000,2400][i-10]+' Hz'])}};
const NARROW={ssb:{'00':'Default',...seq(1,9,i=>[dd(i),[200,400,600,850,1100,1350,1500,1650,1800][i-1]+' Hz'])},cw:{'00':'Default',...seq(1,10,i=>[dd(i),i*50+' Hz'])}};
const pick5=(what,cmd)=>seq(1,5,i=>[cmd(i),`${what} ${i}`]);
const per=(digits,lo,hi,unit,by=1)=>({range:[lo,hi,by],digits,...(unit&&{unit})});
const PANEL=[
 // CW
 {id:'KR',g:'CW',n:'Keyer',list:ONOFF,modes:'37',note:'Off makes a paddle act like a straight key, whatever menus 018 to 022 say',find:'iambic paddle straight key electronic elekey'},
 {id:'KS',g:'CW',n:'Keyer speed',...per(3,4,60,'wpm'),find:'cw sending speed'},
 {id:'BI',tx:1,can:1,g:'CW',n:'Break-in',list:ONOFF,modes:'123457BD',note:'When on, a key or paddle press transmits. Off is for practice with the sidetone',find:'bk-in qsk semi full'},
 {id:'SD',g:'CW',n:'Break-in delay',...per(4,30,3000,'msec',10),note:'Same as menu 064',find:'semi bk-in hang'},
 {id:'KP',g:'CW',n:'CW pitch',list:seq(0,75,i=>[dd(i),300+i*10+' Hz']),note:'Same as menu 056',find:'sidetone tone'},
 {id:'CS',g:'CW',n:'Spot tone',list:ONOFF,note:'For zero-beating another station',find:'zero beat'},
 {id:'ZI',g:'CW',n:'Zero in',does:{'ZI':'Zero in'},note:'Tunes to a CW signal. Needs the FFT-1 unit',find:'auto zero beat'},
 // transmit settings
 {id:'PC',g:'Transmit settings',n:'Power',...per(3,5,100,'W'),find:'output watts rf'},
 {id:'MG',g:'Transmit settings',n:'Mic gain',...per(3,0,100),modes:'1245BD8C',find:'microphone'},
 {id:'PR0',g:'Transmit settings',n:'Speech processor',list:ONOFF,modes:'12',find:'compressor proc'},
 {id:'PL',g:'Transmit settings',n:'Speech processor level',...per(3,0,100),find:'compressor proc'},
 {id:'PR1',g:'Transmit settings',n:'Mic equalizer',list:ONOFF,modes:'1245ABD',find:'parametric eq microphone'},
 {id:'ML0',g:'Transmit settings',n:'Monitor',list:{'000':'OFF','001':'ON'},find:'moni sidetone hear'},
 {id:'ML1',g:'Transmit settings',n:'Monitor level',...per(3,0,100),note:'Same as menu 036',find:'moni sidetone volume'},
 {id:'VG',g:'Transmit settings',n:'VOX gain',...per(3,0,100),find:'voice'},
 {id:'VD',g:'Transmit settings',n:'VOX delay',...per(4,30,3000,'msec',10),find:'voice hang'},
 {id:'AC',g:'Transmit settings',n:'Antenna tuner',list:{'000':'OFF','001':'ON'},find:'atu swr'},
 {id:'AN',g:'Transmit settings',n:'Antenna',list:{1:'ANT 1',2:'ANT 2'},get:'AN0',rx:/^AN0([12])0;$/,set:v=>['AN0'+v]},
 {id:'TS',g:'Transmit settings',n:'TXW',list:ONOFF,note:'Listens on the transmit frequency',find:'split watch'},
 // receive
 {id:'AG0',g:'Receive',n:'AF gain',...per(3,0,255),find:'volume audio'},
 {id:'RG0',g:'Receive',n:'RF gain',...per(3,0,255)},
 {id:'SQ0',g:'Receive',n:'Squelch',...per(3,0,255),find:'sql'},
 {id:'GT0',g:'Receive',n:'AGC',list:{0:'OFF',1:'FAST',2:'MID',3:'SLOW',4:'AUTO'},map:v=>v>4?'4':v},
 {id:'PA0',g:'Receive',n:'Preamp',list:{0:'IPO',1:'AMP 1',2:'AMP 2'},find:'ipo amp'},
 {id:'RA0',g:'Receive',n:'Attenuator',list:{0:'OFF',1:'6 dB',2:'12 dB',3:'18 dB'},find:'att'},
 // filters
 {id:'NA0',g:'Filters',n:'Narrow',list:ONOFF,find:'nar bandwidth'},
 {id:'SH0',g:'Filters',n:'Width',size:2,modes:'1236789C',list:s=>(s.NA0==='1'?NARROW:WIDE)['12'.includes(s.MD0)?'ssb':'cw'],note:'The choices depend on the mode and on Narrow',find:'bandwidth filter dsp'},
 {id:'IS0',g:'Filters',n:'Shift',range:[-1000,1000,20],digits:5,signed:true,unit:'Hz',find:'if shift passband'},
 {id:'RF0',g:'Filters',n:'Roofing filter',list:{0:'AUTO',1:'15 kHz',2:'6 kHz',3:'3 kHz'},map:v=>v>3?'0':v,modes:'1236789C',find:'r.flt'},
 {id:'NB0',g:'Filters',n:'Noise blanker',list:{0:'OFF',1:'ON',2:'ON, wide'},find:'nb'},
 {id:'NL0',g:'Filters',n:'Noise blanker level',...per(3,0,100),find:'nb'},
 {id:'NR0',g:'Filters',n:'Noise reduction',list:ONOFF,find:'dnr nr'},
 {id:'RL0',g:'Filters',n:'Noise reduction level',...per(2,1,15),find:'dnr nr algorithm'},
 {id:'BC0',g:'Filters',n:'Auto notch',list:ONOFF,find:'dnf'},
 {id:'BP00',g:'Filters',n:'Manual notch',list:{'000':'OFF','001':'ON'}},
 {id:'BP01',g:'Filters',n:'Manual notch frequency',...per(3,1,400,'Hz'),scale:10},
 {id:'CO00',g:'Filters',n:'Contour or APF',list:{'00':'OFF','01':'Contour','02':'APF'},note:'APF works only in CW',find:'audio peak filter'},
 {id:'CO01',g:'Filters',n:'Contour frequency',...per(2,1,40,'Hz'),scale:100},
 {id:'CO02',g:'Filters',n:'APF frequency',list:seq(0,50,i=>[dd(i),(i>25?'+':'')+(i-25)*10+' Hz']),find:'audio peak filter'},
 {id:'VF',g:'Filters',n:'µTune filter',list:ONOFF,get:'VF0',rx:/^VF0([01])\d{3}[01];$/,set:v=>[`VF0${v}+0`],note:'Needs an RF µTuning Kit',find:'preselector utune'},
 {id:'VF2',g:'Filters',n:'µTune position',does:{'VF02+0':'Back to normal','VF01+1':'Up 1','VF01+5':'Up 5','VF01-1':'Down 1','VF01-5':'Down 5'},note:'Needs an RF µTuning Kit',find:'preselector utune'},
 // FM
 {id:'CT0',g:'FM',n:'Tone mode',list:{0:'OFF',1:'Encode and decode',2:'Encode'},find:'ctcss pl repeater'},
 {id:'CN0',g:'FM',n:'Tone frequency',list:seq(0,49,i=>[dd(i),TONES[i]+' Hz']),find:'ctcss pl repeater'},
 {id:'OS0',g:'FM',n:'Repeater shift',list:{0:'Simplex',1:'Plus',2:'Minus'},modes:'4B',find:'offset'},
 // tuning
 {id:'MD0',g:'Tuning',n:'Mode',list:{1:'LSB',2:'USB',3:'CW',7:'CW-R',5:'AM',D:'AM-N',4:'FM',B:'FM-N',6:'RTTY-LSB',9:'RTTY-USB',8:'DATA-LSB',C:'DATA-USB'},note:'Some other settings here depend on it'},
 {id:'FA',g:'Tuning',n:'VFO-A frequency',...per(8,30000,56000000,'Hz'),near:10},
 {id:'FB',g:'Tuning',n:'VFO-B frequency',...per(8,30000,56000000,'Hz'),near:10},
 {id:'VS',g:'Tuning',n:'Selected VFO',list:{0:'VFO-A',1:'VFO-B'}},
 {id:'FT',g:'Tuning',n:'Transmit VFO',list:{0:'VFO-A',1:'VFO-B'},set:v=>['FT'+(+v+2)],note:'Different from the receive VFO means split',find:'split'},
 {id:'FR',g:'Tuning',n:'Receive VFO',list:{0:'VFO-A',1:'VFO-A, muted',4:'VFO-B',5:'VFO-B, muted'},find:'split mute'},
 {id:'QS',g:'Tuning',n:'Quick split',does:{'QS':'Start quick split'},note:'Uses the offset in menu 042 or 043'},
 {id:'RT',g:'Tuning',n:'Receive clarifier',list:ONOFF,find:'rit clar'},
 {id:'XT',g:'Tuning',n:'Transmit clarifier',list:ONOFF,find:'xit clar'},
 {id:'CLAR',g:'Tuning',n:'Clarifier offset',range:[-9999,9999,1],digits:5,signed:true,unit:'Hz',near:10,get:'IF',rx:/^IF\d{11}([+-]\d{4})/,set:v=>+v?['RC',(v[0]==='-'?'RD':'RU')+v.slice(1)]:['RC'],find:'rit xit'},
 {id:'SC',g:'Tuning',n:'Scan',list:{0:'OFF',1:'Up',2:'Down'}},
 {id:'BS',g:'Tuning',n:'Band',does:{BS00:'1.8 MHz',BS01:'3.5 MHz',BS03:'7 MHz',BS04:'10 MHz',BS05:'14 MHz',BS06:'18 MHz',BS07:'21 MHz',BS08:'24.5 MHz',BS09:'28 MHz',BS10:'50 MHz',BS11:'General coverage',BU0:'Next band up',BD0:'Next band down'}},
 {id:'VV',g:'Tuning',n:'VFO copy and swap',does:{SV:'Swap A and B',AB:'Copy A to B',BA:'Copy B to A'}},
 {id:'MC',g:'Tuning',n:'Memory channel',...per(3,1,117),note:'100 to 117 are the band limits P1L to P9U',find:'recall'},
 {id:'MM',g:'Tuning',n:'Memory buttons',does:{VM:'Switch between VFO and memory',MA:'Copy the memory to VFO-A',CH0:'Next memory',CH1:'Previous memory',QI:'Store in quick memory',QR:'Recall quick memory',AM:'Store VFO-A in the selected memory'},note:'Storing replaces what is there',find:'qmb v/m'},
 // controls and display
 {id:'DA1',g:'Controls and display',n:'LED brightness',list:{'01':'1','02':'2'},get:'DA',rx:/^DA00(\d\d)\d\d;$/,set:(v,a)=>['DA00'+v+a.slice(6,8)],note:'Same as menu 009',find:'dimmer light'},
 {id:'DA2',g:'Controls and display',n:'Screen brightness',list:seq(0,15,i=>[dd(i),String(i)]),get:'DA',rx:/^DA00\d\d(\d\d);$/,set:(v,a)=>['DA00'+a.slice(4,6)+v],note:'Same as menu 010',find:'dimmer tft display'},
 {id:'DT',g:'Controls and display',n:'Clock',clock:1,get:'DT1',rx:/^DT1(\d{6});$/,note:'To see it on the radio, turn on “Clock on the display” in Hidden settings',find:'time utc zulu local date set'},
 {id:'LK',g:'Controls and display',n:'Dial lock',list:{4:'OFF',5:'VFO-A',6:'VFO-B',7:'VFO-A and B'}},
 {id:'FS',g:'Controls and display',n:'Fast tuning',list:{4:'OFF',5:'VFO-A',6:'VFO-B',7:'VFO-A and B'},find:'step'},
 {id:'SF',g:'Controls and display',n:'Sub-dial function',list:{1:'MHz',2:'Memory group',3:'Memory channel',4:'VFO-B',5:'Clarifier',7:'µTune'},find:'knob'},
 {id:'MS',g:'Controls and display',n:'Meter',list:{0:'COMP',1:'ALC',2:'PO',3:'SWR',4:'ID',5:'VDD'}},
 {id:'KN',g:'Controls and display',n:'Turn a knob',does:Object.fromEntries([[0,'Main dial'],[1,'Sub-dial'],[4,'MIC/SPEED'],[5,'PROC/CAR'],[6,'NOTCH'],[7,'CONT']].flatMap(([k,t])=>[[`EU${k}01`,t+', up 1'],[`EU${k}10`,t+', up 10'],[`ED${k}01`,t+', down 1'],[`ED${k}10`,t+', down 10']])),find:'encoder'},
 {id:'BT',g:'Controls and display',n:'Other buttons',does:{UP:'Mic UP',DN:'Mic DWN',EK:'ENT'},find:'microphone enter'},
 {id:'AI',g:'Controls and display',n:'Report changes over the cable',list:ONOFF,note:'For other programs. It can slow this app down, and turns off with the radio',find:'auto information cat'},
 {id:'PS',g:'Controls and display',n:'Power switch',does:{PS0:'Turn the radio off'},find:'standby'},
 {id:'RO',g:'Controls and display',n:'Antenna rotator',hold:{RO1:'Turn counterclockwise',RO2:'Turn clockwise'},off:['RO0'],limit:120,does:{RO0:'Stop',RO3:'Slower by 1%',RO4:'Faster by 1%'},note:'Needs a rotator connected to the radio'},
 // messages
 ...[1,2,3,4,5].map(i=>({id:'KM'+i,g:'Messages',n:'CW memory '+i,msg:/^[ -:<-_}]{0,50}$/,note:'Up to 50 characters. } marks the end',find:'keyer text cq contest'})),
 ...[0,1].flatMap(k=>[1,2,3,4,5].map(i=>({id:`EM${k}${i}`,g:'Messages',n:`${k?'PSK':'RTTY'} memory ${i}`,fe:1,msg:/^[ -:<-~]{0,50}$/,note:'Up to 50 characters. Needs the FFT-1 unit',find:'text cq encode'}))),
 {id:'LM',g:'Messages',n:'Record a voice message',modes:'1245BD',does:{...pick5('Start or stop recording message',i=>'LM0'+i),LM00:'Stop'},note:'Replaces what was recorded. Needs the DVS-6 unit',find:'dvs voice memory'},
 // what transmits: shown only with the switch on
 {id:'VX',tx:1,g:'Transmits',n:'VOX',list:ONOFF,modes:'1245BD',note:'When on, any sound at the mic transmits',find:'voice'},
 {id:'MX',tx:1,g:'Transmits',n:'MOX',hold:{MX1:'Transmit'},off:['MX0','TX0'],limit:30,find:'ptt key'},
 {id:'TX',tx:1,g:'Transmits',n:'Transmit by CAT',hold:{TX1:'Transmit'},off:['TX0','MX0'],limit:30,find:'ptt key'},
 {id:'TU',tx:1,g:'Transmits',n:'Tune the antenna tuner',does:{AC002:'Start tuning'},find:'atu swr'},
 {id:'KY',tx:1,g:'Transmits',n:'Send a CW message',modes:'37',does:{...pick5('Send text memory',i=>'KY'+i),...pick5('Send recorded memory',i=>'KY'+'6789A'[i-1])},note:'The app can’t stop it once it starts. It repeats if menu 024 BEACON TIME is on',find:'keyer memory cq'},
 {id:'PB',tx:1,g:'Transmits',n:'Send a voice message',modes:'1245BD',does:{...pick5('Send message',i=>'PB0'+i),PB00:'Stop'},note:'Needs the DVS-6 unit',find:'dvs voice memory playback'},
 {id:'EN0',tx:1,g:'Transmits',n:'Send an RTTY message',does:pick5('Send RTTY memory',i=>'EN0'+i),modes:'69',note:'Needs the FFT-1 unit. The app can’t stop it once it starts',find:'encode data'},
 {id:'EN1',tx:1,g:'Transmits',n:'Send a PSK message',does:pick5('Send PSK memory',i=>'EN1'+i),modes:'8C',note:'Needs the FFT-1 unit. The app can’t stop it once it starts',find:'encode data'}
];
const PAN=Object.fromEntries(PANEL.map(p=>[p.id,p]));
const isPanel=k=>Object.hasOwn(PAN,k);
/* A second, separate list of what may be sent, so a mistake above can't send anything else. */
const PANEL_OK=/^(KR[01]?|KS(\d{3})?|BI0?|SD(\d{4})?|KP(\d\d)?|CS[01]?|ZI|PC(\d{3})?|MG(\d{3})?|PR[01][01]?|PL(\d{3})?|ML[01](\d{3})?|VG(\d{3})?|VD(\d{4})?|AC(00[01])?|AN0[12]?|TS[01]?|(AG|RG|SQ|NL)0(\d{3})?|(GT|RF|PA|RA|NB|NR|BC|NA|CT|OS)0\d?|SH0(\d\d)?|IS0([+-]\d{4})?|RL0(\d\d)?|BP0[01](\d{3})?|CO0[0-2](\d\d)?|VF0([012][+-]\d)?|CN0(\d\d)?|MD0[1-9A-D]?|F[AB](\d{8})?|VS[01]?|FT[23]?|FR[0145]?|QS|RT[01]?|XT[01]?|IF|RC|R[UD]\d{4}|SC[012]?|BS\d\d|B[UD]0|SV|AB|BA|MC(\d{3})?|VM|MA|CH[01]|QI|QR|AM|DA(00\d{4})?|DT1(\d{6})?|LK[4-7]?|FS[4-7]?|SF[1-57]?|MS[0-5]?|E[UD][014567]\d\d|UP|DN|EK|AI[01]?|PS0|RO[0-4]?|KM[1-5][ -:<-_}]{0,50}|EM[01][1-5][ -:<-~]{0,50}|LM0[0-5]|VX0?|MX0?|TX0?|PB00)$/;
const PANEL_TX=/^(BI1|VX1|MX1|TX1|AC002|KY[1-9A]|PB0[1-5]|EN[01][1-5])$/;                       // only while the switch for them is on

/* A control's definition as it is now: some lists depend on other settings. */
const panelDef=(k,now)=>{const p=PAN[k];return typeof p.list==='function'?{...p,list:p.list(now)}:p};
const askOf=p=>p.get||p.id;
function pull(p,a){                                                                             // the value inside an answer, or null
  if(p.rx)return p.rx.exec(a)?.[1]??null;
  if(p.msg)return a.slice(askOf(p).length).replace(/;$/,'').replace(/[^ -~][^]*$/,'').trimEnd();       // never written ones are full of byte 255
  const v=a.slice(askOf(p).length,-1);return p.map?p.map(v):v;
}
/* The firmware leaves the ; off its answers for the RTTY and PSK memories: it counts one character short. They end with byte 254, or after 50. */
const unended=p=>p.fe?s=>s.length>=54||s.endsWith('\xfe'):undefined;
/* Asks for one control. One that gives no usable answer is left out, as long as the radio itself still answers. */
async function askPanel(cat,p){
  try{return await cat.ask(askOf(p)+';',fits(p),unended(p),3)}
  catch(e){if(e.kind!=='quiet')throw e;await cat.sync();log(`${p.g}: ${p.n}: no usable answer to ${askOf(p)}`);return null}
}
const fits=p=>p.rx||p.fe&&new RegExp(`^${askOf(p)}[^;]{0,50}$`)||new RegExp(`^${askOf(p)}${p.msg?'[^;]{0,60}':'[^;]{1,10}'};$`);
async function readPanel(info,tick){
  const o={},ask=PANEL.filter(p=>!p.does&&!p.hold);let i=0;info.cat.panel=true;
  for(const p of ask){tick('panel',i++,ask.length);const a=await askPanel(info.cat,p);if(a!==null)o[p.id]=pull(p,a)}
  log(`Front panel: ${Object.keys(o).length} of ${ask.length} controls read`);return o;
}
const plain=v=>v.replace(/}[^]*$/,'').trimEnd();
function agrees(p,a,b){if(a===b)return true;if(a===null)return false;if(p.msg)return p.fe?a.trimEnd()===b.trimEnd():plain(a)===plain(b);if(p.near)return Math.abs(a-b)<p.near;return!!p.signed&&+a===+b}
/* Sends one thing and says whether the radio objected. */
async function tell(cat,s){cat.link.q.length=0;await cat.put(s+';');return(await cat.line(160))!=='?;'}
/* Mode, band, and VFO come first, because what the others accept depends on them. */
const FIRST=['VS','FR','FT','FA','FB','MD0','NA0'];
async function writePanel(info,changes,tick){
  const{cat}=info,did=[],left=[];let i=0;cat.panel=true;const at=k=>{const x=FIRST.indexOf(k);return k==='AI'?99:x<0?50:x};
  for(const[k,was,v]of[...changes].sort((a,b)=>at(a[0])-at(b[0]))){
    tick('write',i++,changes.length);const p=PAN[k];let ok=false,got=null;
    const was2=p.set?await askPanel(cat,p):'';if(was2===null){log(`${p.g}: ${p.n}: left alone, because it could not be read first`);left.push([k,was,v]);continue}
    const send=p.msg?[p.id+(!p.fe&&v.length<50&&!v.includes('}')?v+'}':p.fe&&!v?' ':v)]:p.set?p.set(v,was2):[askOf(p)+v];
    let took=true;for(const s of send)took=await tell(cat,s)&&took;
    if(!took)await cat.sync();
    else for(let n=0;n<6&&!ok;n++){if(n)await sleep(150);const a=await askPanel(cat,p);got=a&&pull(p,a);ok=agrees(p,got,v)}   // some take a moment to show up
    log(`${p.g}: ${p.n}: ${was} to ${v}: ${ok?'done':took?'the radio still says '+got:'refused'}`);(ok?did:left).push([k,was,v]);
  }
  return{did,left};
}
/* Keeps something going until stop() says so or its time is up, and always turns it off again. Radio noise can upset the cable
   while transmitting, so nothing in here waits long for an answer. */
async function holdOn(info,p,cmd,stop,tick){
  const{cat}=info,end=clock()+p.limit*1000,rf=cmd[0]!=='R';let why='time',missed=0;cat.panel=true;
  const quick=async(s,re)=>{cat.link.q.length=0;await cat.put(s+';');const a=await cat.line(250);return a&&re.test(a)?a:null};
  try{
    if(!await tell(cat,cmd))return'refused';
    log(`${p.n}: ${cmd} on`);
    while(clock()<end){tick(Math.ceil((end-clock())/1000));if(stop())return'stopped';
      if(await quick('ID',/^ID/))missed=0;else if(++missed===6)return'quiet';
      const t=clock()+300;while(clock()<t&&!stop())await sleep(30)}
    return why;
  }finally{
    let off=false;
    for(let n=0;n<10&&!off;n++)try{for(const s of p.off)await cat.put(s+';');await sleep(120);off=rf?await quick('TX',/^TX0;$/)!==null&&await quick('MX',/^MX0;$/)!==null:await quick('ID',/^ID/)!==null}catch(e){if(e.kind==='gone')break}
    log(`${p.n}: ${off?'off again':'the app could not confirm that it is off'}`);if(!off)throw new Fault('stuck');
  }
}
