/* ================================================================ practice radio */
class PracticePort{
  constructor(fail){Object.assign(this,{fail,quick:true,mode:'on',v:{main:'01-10',dsp:'05-54',tft:'01-06'},vfo:'07000000+000000100000'});this.pan={KR:'0',KS:'020',BI:'0',KP:'40',SD:'0200',CS:'0',PC:'050',MG:'050',PR0:'0',PR1:'0',PL:'050',ML0:'001',ML1:'050',VG:'050',VD:'0300',VX:'0',AC:'000',TS:'0',AG0:'060',RG0:'255',SQ0:'000',GT0:'5',PA0:'1',RA0:'0',NA0:'0',SH0:'00',IS0:'+0000',RF0:'5',NB0:'0',NL0:'050',NR0:'0',RL0:'05',BC0:'0',BP00:'000',BP01:'150',CO00:'00',CO01:'15',CO02:'25',CT0:'0',CN0:'12',OS0:'0',MD0:'2',FA:'14250000',FB:'07150000',VS:'0',FR:'0',RT:'0',XT:'0',SC:'0',MC:'001',DA:'000108',LK:'4',FS:'4',SF:'4',MS:'2',AI:'0',MX:'0',TX:'0'};this.an='1';this.ft='0';this.clar='+0000';this.menus=[...FACTORY];this.menus[4]='FTDX1200    ';this.mem={};this.keys=['','CQ CQ DE K1ABC K}','599}','}','DE FTDX1200 K}','R 5NN K}'];this.mem[1]='07000000+000000110000';
    for(const[n,v]of[[1,'0300'],[17,'075'],[56,'06'],[110,'08'],[128,'02'],[181,'035']])this.menus[n-1]=v;
    for(const[c,v]of[[1,'07074000+0000008'],[2,'14074000+000000C'],[3,'03573000+000000C'],[4,'07185000+0000001'],[5,'14300000+0000002'],[6,'10136000+000000C'],[7,'50125000+0000002'],[8,'29600000+0000004'],[100,'07000000+0000001'],[101,'07300000+0000001']])this.mem[c]=v+(c===8?'12002':'10000');
    this.ee=new Uint8Array(0x46ca).map((_,i)=>i*7+(i>>8));this.ee.set([0xa5,0x5a,0,0x60],4);this.live=0x60;for(let i=0;i<16;i++)this.ee[0x23e0+i]=0;for(const a of[0x1cd,0x197,0x1a9])this.ee[a]=0;for(const a of[0xf9,0xfd,0x101])this.ee.set([60,90,128],a);for(const[a,h,l]of SPANS)this.ee[a]=(h?+this.menus[h-1]:0)<<4|(l?+this.menus[l-1]:0)}
  async open(o){this.baud=o.baudRate;this.txt='';this.q=[];this.st=0;this.got=0;this.readable=new ReadableStream({start:c=>this.c=c});this.writable=new WritableStream({write:b=>this['rx_'+this.mode](b)})}
  async setSignals(){}
  async close(){try{this.c.close()}catch{}this.readable=this.writable=null}
  say(b,ms=0){const u=typeof b==='string'?enc(b):Uint8Array.from(b);const c=this.c,go=()=>{try{c.enqueue(u)}catch{}};ms?setTimeout(go,ms):queueMicrotask(go)}
  rx_off(){}
  rx_on(b){if(this.asleep){for(const x of b){if(!this.heard||clock()-this.heard>3000){this.heard=clock();this.txt='';continue}this.heard=clock();if(this.baud!==4800)continue;if(x!==59){this.txt+=String.fromCharCode(x);continue}
      if(this.txt==='PS')this.say('PS0;',9);if(this.txt==='PS1'){this.asleep=false;this.boot=clock()+1500}this.txt=''}return}
    if(this.baud!==4800||this.boot>clock())return;for(const x of b){this.txt+=String.fromCharCode(x);const n={SPR:7,SPW:9}[this.txt.slice(0,3)];
    if(n){if(this.txt.length<n)continue;const c=enc(this.txt),a=c[3]<<8|c[4];this.txt='';if(n===9){this.ee.set([c[5],c[6]],a);this.say('A;')}else this.say(raw('SPR',[c[3],c[4],this.ee[a],this.ee[a+1]]));continue}
    if(x===59){const a=this.cat(this.txt.slice(0,-1));this.txt='';if(a)this.say(a.endsWith('\xfe')?a:a+';',9)}}}
  cat(s){
    const c=s.slice(0,2),n=+s.slice(2,5),h=v=>v.toString(16).toUpperCase().padStart(4,'0');
    if(s==='JP1200')return s+h(this.live)+h(this.live^0xffff);if(/^ZZPE1200[12]$/.test(s))this.reset();if(/^DT1/.test(s)){const day=864e5,n=Date.now()%day;if(s.length===3)return s+new Date((n+(this.off||0))%day).toISOString().slice(11,19).replaceAll(':','');if(!/^DT1([01]\d|2[0-3])[0-5]\d[0-5]\d$/.test(s))return'?';this.off=((+s.slice(3,5)*3600+ +s.slice(5,7)*60+ +s.slice(7))*1000-n+2*day)%day;return''}if(/^ZZPE/.test(s))return'';
    if(s==='SM0')return'SM0'+(Math.abs(this.pan.FA-7060000)<1500?'150':'020');if(s==='RM5')return'RM5'+(this.pan.TX==='1'?'060':'000');if(s==='RM6')return'RM6'+String(this.pan.TX==='1'?swrScale([60,90,128])[this.swr()]:0).padStart(3,'0');
    if(s==='ID')return'ID0583';if(s==='VERAH058H')return`VER MV${this.v.main} DSP${this.v.dsp} TFT${this.v.tft} L00-00`;
    if(c==='EX'&&n>0&&n<197){if(s.length===5)return s+this.menus[n-1];if(meaning(STOCK.menus[three(n)],s.slice(5))===null)return'?';this.menus[n-1]=s.slice(5);return''}
    if(c==='MR'&&n>0&&n<118)return this.mem[n]?s+this.mem[n]:'?';if(c==='MW'){this.mem[n]=s.slice(5,21)+'1'+s.slice(22);return''}
    if(c==='KM'){if(s.length===3)return s+this.keys[+s[2]];this.keys[+s[2]]=s.slice(3);return''}
    if(this.baud&&s!=='IF'&&s!=='RT0'&&s!=='XT0'){const r=this.panel(s);if(r!==null)return r}
    if(c==='IF')return'IF001'+this.vfo.slice(0,8)+this.clar+this.vfo.slice(13);if(/^(RT|XT|VM)/.test(s))return'';return'?';
  }
  /* Front panel controls, refused in the same modes as on the radio. */
  panel(s){
    const p=this.pan,cw='37'.includes(p.MD0);if(s==='PS')return'PS1';if(s==='PS0'){this.asleep=true;this.heard=0;return''}
    if(s==='AN0')return`AN0${this.an}0`;if(/^AN0[12]$/.test(s)){this.an=s[3];return''}if(s==='FT')return'FT'+this.ft;if(/^FT[23]$/.test(s)){this.ft=String(s[2]-2);return''}
    if(s==='RC'){this.clar='+0000';return''}if(/^R[UD]\d{4}$/.test(s)){this.clar=(s[1]==='D'?'-':'+')+s.slice(2);return''}
    if(s==='SV'){[p.FA,p.FB]=[p.FB,p.FA];return''}if(s==='AB'){p.FB=p.FA;return''}if(s==='BA'){p.FA=p.FB;return''}if(/^BS\d\d$/.test(s)){p.FA=['01810000','03750000','','07150000','10120000','14250000','18130000','21300000','24950000','28500000','50125000','15000000'][+s.slice(2)];return''}
    if(s==='AC002'||/^(CH[01]|B[UD]0|E[UD]\d{3}|UP|DN|EK|QS|QI|QR|MA|AM|PS0)$/.test(s)||(cw&&/^KY[1-9A]$/.test(s)))return'';if(/^EM[01][1-5]/.test(s)){this.em??={'01':'CQ CQ DE K1ABC'};const k=s.slice(2,4);if(s.length===4)return s+(this.em[k]===undefined?'\xff'.repeat(50):this.em[k]+'\xfe');this.em[k]=s.slice(4);return''}if(/^(RO|EN|VF|LM|PB|ZI|KY)/.test(s))return'?';
    const k=Object.keys(p).filter(k=>s.startsWith(k)).sort((a,b)=>b.length-a.length)[0];if(!k)return null;
    const d=PAN[k],v=s.slice(k.length);if(!v)return s+(k==='KR'&&!cw?'0':p[k]);
    if(v.length!==p[k].length||d?.modes&&!d.modes.includes(p.MD0)||(k==='CO00'&&v==='02'&&!cw))return'?';
    p[k]=v;if(k==='RF0'&&v==='0')p.RF0='5';if(k==='GT0'&&v==='4')p.GT0='5';if(k==='MX'||k==='TX')this.air=(this.air||[]).concat(s);return'';
  }
  /* A made-up dipole on every band, cut a little wrong. In tenths above 1. */
  swr(){const k=this.pan.FA/1e3,b=Object.values(HAM).flat().find(s=>k>=s[0]&&k<=s[1])||[k,k],m=(b[0]+b[1])/2*(1+(this.pull??=Math.random()*.014-.007)),x=(k/m-m/k)*(k<6000?16:24),g=Math.min(.9,Math.hypot(.25,x)/Math.hypot(2.25,x));return Math.min(90,Math.floor((1+g)/(1-g)*10)-10)}
  reset(){this.menus=[...FACTORY];this.menus[4]='FTDX1200    ';this.mem={1:'07000000+000000110000'};this.keys=['','}','}','}','DE FTDX1200 K}','R 5NN K}']}
  rx_dsp(b){if(b.length===1&&b[0]===7)this.say([6],150);else{this.got++;this.say([this.fail()&&this.got===70?21:6],this.got%64===1?700:40)}}
  rx_main(b){
    const c=b[0],s=d=>{const x=[...d];return[...x,-x.reduce((p,q)=>p+q,0)&255]};
    if(!this.st){if(b.length===1&&c===0&&this.baud===9600)this.say([0],40);else if(c===0x55){this.st=1;this.say([0xe6],20)}else if(c===6&&this.baud===38400){this.st=1;this.say([6],20)}return}
    if(c===0x27)this.say(s([0x37,2,0,128]));else if(c===0x29)this.say(s([0x39,1,0]));else if(c===0x40){this.sum=0x7f80000;this.say([6],1800)}
    else if(c===0x4f)this.say(s([0x5f,2,0x3f,0]));else if(c===0x4b)this.say(s([0x5b,4,this.sum>>>24,this.sum>>16&255,this.sum>>8&255,this.sum&255]),900);
    else if(c===0x50&&b.length>6){this.got++;if(this.fail()&&this.got===800)return;for(let i=5;i<133;i++)this.sum+=b[i]-255;this.say([6],this.got&7?0:4)}
    else this.say([6],20);
  }
  rx_tft(b){
    if(b[1]===0x11)this.say(packet(0x81),200);else if(b[1]===0x12){this.got++;this.size=be32(b,3)+b[2]-9;if(this.fail()&&this.got===400)return this.say(packet(0xff));this.say(packet(0x82),this.got&7?0:4)}
    else if(b[1]===0x13){this.say(packet(0x83),100);for(let i=1;i<=50;i++){const o=Math.floor(this.size*i/50);this.say(packet(0x14,[o>>>24,o>>16&255,o>>8&255,o&255]),300+i*160)}this.say(packet(0x15),8600)}
  }
}
/* Made-up firmware for trying the app before downloading anything. It can only be used in practice mode. */
function pretend(){
  const g={};for(const[part,version,size]of[['main','01-14',0x34000],['dsp','05-55',150084],['tft','02-03',246*900]]){const data=new Uint8Array(size);for(let i=0;i<size;i++)data[i]=i*31+(i>>8);g[part]={part,version,data,raw:data,name:'Practice file',sha:'',known:true,fake:true}}
  let s=0x80000*255;for(const x of g.main.data)s+=x-255;g.main.sum=s>>>0;return g;
}
