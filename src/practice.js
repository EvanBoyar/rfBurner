/* ================================================================ practice radio */
class PracticePort{
  constructor(fail){Object.assign(this,{fail,quick:true,mode:'on',v:{main:'01-10',dsp:'05-54',tft:'01-06'},vfo:'07000000+000000100000'});this.menus=[...FACTORY];this.menus[4]='FTDX1200    ';this.mem={};this.keys=['','CQ CQ DE K1ABC K}','599}','}','DE FTDX1200 K}','R 5NN K}'];this.mem[1]='07000000+000000110000';
    for(const[n,v]of[[1,'0300'],[17,'075'],[56,'06'],[110,'08'],[128,'02'],[181,'035']])this.menus[n-1]=v;
    for(const[c,v]of[[1,'07074000+0000008'],[2,'14074000+000000C'],[3,'03573000+000000C'],[4,'07185000+0000001'],[5,'14300000+0000002'],[6,'10136000+000000C'],[7,'50125000+0000002'],[8,'29600000+0000004'],[100,'07000000+0000001'],[101,'07300000+0000001']])this.mem[c]=v+(c===8?'12002':'10000');
    this.ee=new Uint8Array(0x46ca).map((_,i)=>i*7+(i>>8));this.ee.set([0xa5,0x5a,0,0x60],4);this.live=0x60;for(let i=0;i<16;i++)this.ee[0x23e0+i]=0;for(const a of[0x1cd,0x197,0x1a9])this.ee[a]=0;for(const[a,h,l]of SPANS)this.ee[a]=(h?+this.menus[h-1]:0)<<4|(l?+this.menus[l-1]:0)}
  async open(o){this.baud=o.baudRate;this.txt='';this.q=[];this.st=0;this.got=0;this.readable=new ReadableStream({start:c=>this.c=c});this.writable=new WritableStream({write:b=>this['rx_'+this.mode](b)})}
  async setSignals(){}
  async close(){try{this.c.close()}catch{}this.readable=this.writable=null}
  say(b,ms=0){const u=typeof b==='string'?enc(b):Uint8Array.from(b);const c=this.c,go=()=>{try{c.enqueue(u)}catch{}};ms?setTimeout(go,ms):queueMicrotask(go)}
  rx_off(){}
  rx_on(b){if(this.baud!==4800)return;for(const x of b){this.txt+=String.fromCharCode(x);const n={SPR:7,SPW:9}[this.txt.slice(0,3)];
    if(n){if(this.txt.length<n)continue;const c=enc(this.txt),a=c[3]<<8|c[4];this.txt='';if(n===9){this.ee.set([c[5],c[6]],a);this.say('A;')}else this.say(raw('SPR',[c[3],c[4],this.ee[a],this.ee[a+1]]));continue}
    if(x===59){const a=this.cat(this.txt.slice(0,-1));this.txt='';if(a)this.say(a+';',9)}}}
  cat(s){
    const c=s.slice(0,2),n=+s.slice(2,5),h=v=>v.toString(16).toUpperCase().padStart(4,'0');
    if(s==='JP1200')return s+h(this.live)+h(this.live^0xffff);if(/^ZZPE1200[12]$/.test(s))this.reset();if(/^(ZZPE|DT1)/.test(s))return'';
    if(s==='ID')return'ID0583';if(s==='VERAH058H')return`VER MV${this.v.main} DSP${this.v.dsp} TFT${this.v.tft} L00-00`;
    if(c==='EX'&&n>0&&n<197){if(s.length===5)return s+this.menus[n-1];if(meaning(STOCK.menus[three(n)],s.slice(5))===null)return'?';this.menus[n-1]=s.slice(5);return''}
    if(c==='MR'&&n>0&&n<118)return this.mem[n]?s+this.mem[n]:'?';if(c==='MW'){this.mem[n]=s.slice(5,21)+'1'+s.slice(22);return''}
    if(c==='KM'){if(s.length===3)return s+this.keys[+s[2]];this.keys[+s[2]]=s.slice(3);return''}
    if(c==='IF')return'IF001'+this.vfo;if(/^(RT|XT|VM)/.test(s))return'';return s?'?':'';
  }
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
