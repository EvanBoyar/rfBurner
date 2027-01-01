/* ================================================================ antenna sweep */
/* Plots SWR against frequency with the radio's own meter. It transmits, always at the lowest power the radio can be set to.
   US band segments in kHz. 60 m is left out: it has fixed channels and rules of its own. */
const HAM={160:[[1800,2000]],80:[[3500,4000]],40:[[7000,7300]],30:[[10100,10150]],20:[[14000,14350]],17:[[18068,18168]],15:[[21000,21450]],12:[[24890,24990]],10:[[28000,29700]],6:[[50000,54000]]};
const LICENSES={Extra:HAM,
  Advanced:{...HAM,80:[[3525,3600],[3700,4000]],40:[[7025,7300]],20:[[14025,14150],[14175,14350]],15:[[21025,21200],[21225,21450]]},
  General:{...HAM,80:[[3525,3600],[3800,4000]],40:[[7025,7125],[7175,7300]],20:[[14025,14150],[14225,14350]],15:[[21025,21200],[21275,21450]]},
  Technician:{80:[[3525,3600]],40:[[7025,7125]],15:[[21025,21200]],10:[[28000,28500]],6:[[50000,54000]]}};
const INSIDE=1, LOWEST='005';                                     // stay this many kHz inside every limit; watts
/* The commands a sweep may use. They work only while cat.sweep is set, which only runSweep does. */
const SWEEP_OK=/^(FA(\d{8})?|MD0[1-9A-D]?|PC(\d{3})?|AC(00[01])?|FT[23]?|XT[01]|TX[01]?|RM[56]|SM0)$/;
function sweepPoints(segs,n){const lo=segs[0][0],hi=segs.at(-1)[1],o=[];for(let i=0;i<n;i++){const f=Math.round(lo+(hi-lo)*i/(n-1)),s=segs.find(s=>f>=s[0]&&f<=s[1]);if(s)o.push(Math.min(s[1]-INSIDE,Math.max(s[0]+INSIDE,f)))}return[...new Set(o)]}
/* MAIN 01-14 works out SWR in whole tenths, then bends it to the meter with three alignment bytes, its readings at 1.5, 2, and 3 to 1.
   This is the same sum. Looking a reading up in it gives the SWR back. */
function swrScale(c){const t=[];for(let x=0;x<=90;x++)t.push(x<5?Math.floor(c[0]*x/5):x<10?c[0]+Math.floor((c[1]-c[0])*(x-5)/5):x<20?c[1]+Math.floor((c[2]-c[1])*(x-10)/10):c[2]+Math.floor((255-c[2])*(x-20)/70));return t}
function swrOf(v,t){let b=0;for(let x=1;x<t.length;x++)if(Math.abs(t[x]-v)<Math.abs(t[b]-v))b=x;return 1+b/10}
/* o: band, segs, list. stop() says when to give up. show(what,done,total,points) is called as it goes.
   Always returns {pts,err,left}: the readings, what went wrong, and the settings it couldn't put back. */
async function runSweep({cat},o,stop,show){
  const freq=k=>String(Math.round(k*1000)).padStart(8,'0'),was={},pts=[],left=[];let quiet=true,err=null,touched=false;
  const quick=async(s,re,n=4)=>{for(let i=0;i<n;i++){cat.link.q.length=0;await cat.put(s+';');const a=await cat.line(250);if(a&&re.test(a))return a.slice(0,-1);await sleep(30)}throw new Fault('quiet')};
  const set=async(s,ask,want)=>{for(let i=0;i<4;i++){await cat.put(s+';');await sleep(25);if(await quick(ask,/^[A-Z]{2}[^;]*;$/)===want)return;await sleep(60)}throw new Fault('kept',s)};
  const hush=async()=>{for(let n=0;n<12;n++)try{await cat.put('TX0;');await sleep(40);if(await quick('TX',/^TX\d;$/,1)==='TX0')return true}catch(e){if(e.kind==='gone')return false;await sleep(50)}return false};
  const loudest=async n=>{let m=0;for(let i=0;i<n;i++){m=Math.max(m,+(await quick('SM0',/^SM0\d{3};$/)).slice(3));await sleep(45)}return m};
  const tune=async k=>{await set('FA'+freq(k),'FA','FA'+freq(k));await sleep(90)},tuner=async()=>(await quick('AC',/^AC\d{3};$/))[4]==='0'?'0':'1';
  cat.sweep=true;
  try{
    const i=await quick('IF',/^IF\d{11}[+-]\d{4}[01][01][1-9A-D]\d[^;]*;$/);if(i[21]!=='0')throw new Fault('channel');
    if(await quick('TX',/^TX\d;$/)!=='TX0')throw new Fault('onair');
    Object.assign(was,{xt:i[19],fa:await quick('FA',/^FA\d{8};$/),md:await quick('MD0',/^MD0[1-9A-D];$/),pc:await quick('PC',/^PC\d{3};$/),ac:await tuner(),ft:(await quick('FT',/^FT\d;$/))[2],menu:await cat.menu(45)});
    const at=0xf8+(o.band>=80?0:o.band>=10?4:8),a=await cat.peek(at),b=await cat.peek(at+2);let c=a&&b?[a[1],b[0],b[1]]:[0,0,0];
    o.exact=c[0]>25&&c[1]>c[0]+5&&c[2]>c[1]+5&&c[2]<220;log(`Sweep: SWR alignment ${c.join(', ')}${o.exact?'':', not plausible, so the standard values are used'}`);const scale=swrScale(o.exact?c:[60,90,128]);
    /* The radio's own time-out first: from here on it stops by itself within a minute, whatever happens to this page or the cable. */
    touched=true;if(!await cat.setMenu(45,'01'))throw new Fault('kept','menu 045');
    if(was.ft==='1')await set('FT2','FT','FT0');if(was.xt==='1')await cat.put('XT0;');
    await tune(o.list[0]);was.ac2=await tuner();await set('MD06','MD0','MD06');await set('AC000','AC','AC000');await set('PC'+LOWEST,'PC','PC'+LOWEST);
    const heard=[];for(const k of o.list){if(stop())break;show('Listening',heard.length,o.list.length,pts);await tune(k);heard.push(await loudest(2))}
    const floor=[...heard].sort((p,q)=>p-q)[heard.length>>2]??0,busy=floor+24;log(`Sweep: the band's noise reads ${floor}. Anything over ${busy} counts as a signal`);
    let weak=0;
    for(const k0 of o.list){
      if(stop())break;show('Measuring',pts.length,o.list.length,pts);let k=null;
      for(const d of[0,1,-1,2,-2]){const t=k0+d;if(!o.segs.some(s=>t>=s[0]+INSIDE&&t<=s[1]-INSIDE))continue;await tune(t);if(await loudest(5)<=busy){k=t;break}}
      if(stop())break;if(k===null){pts.push([k0,null,'In use']);log(`Sweep: ${k0} kHz is in use, skipped`);continue}
      if(await tuner()!=='0'){await set('AC000','AC','AC000');await sleep(300)}if(await quick('PC',/^PC\d{3};$/)!=='PC'+LOWEST)await set('PC'+LOWEST,'PC','PC'+LOWEST);
      const v=[];let out=0;
      try{quiet=false;await cat.put('TX1;');await sleep(170);if(await quick('TX',/^TX\d;$/)!=='TX1')throw new Fault('refused');
        for(let j=0;j<5&&!stop();j++){out=Math.max(out,+(await quick('RM5',/^RM5\d{3};$/)).slice(3));v.push(+(await quick('RM6',/^RM6\d{3};$/)).slice(3));await sleep(20)}}
      finally{quiet=await hush()}
      if(!quiet)throw new Fault('stuck');if(!v.length)break;v.sort((p,q)=>p-q);
      if(!out){pts.push([k,null,'No power']);if(++weak>2)throw new Fault('nopower');continue}weak=0;
      const s=Math.round(swrOf(v[v.length>>1],scale)*10)/10;pts.push([k,s,'']);log(`Sweep: ${k} kHz, SWR ${s.toFixed(1)}, SWR meter ${v.join(' ')}, power meter ${out}`);show('Measuring',pts.length,o.list.length,pts);await sleep(120)}
  }catch(e){err=e}
  if(!quiet)quiet=await hush();
  if(touched){
    const back=[was.ac2&&['the tuner','AC00'+was.ac2,'AC'],['the power',was.pc,'PC'],['the frequency',was.fa,'FA'],['the mode',was.md,'MD0'],['split',was.ft==='1'?'FT3':'FT2','FT','FT'+was.ft],['the tuner','AC00'+was.ac,'AC']];
    for(const q of back)if(q)try{await set(q[1],q[2],q[3]||q[1])}catch{left.push(q[0])}
    if(was.xt==='1')try{await cat.put('XT1;')}catch{left.push('the transmit clarifier')}
    try{if(!await cat.setMenu(45,was.menu))left.push('menu 045, TX TIME OUT TIMER')}catch{left.push('menu 045, TX TIME OUT TIMER')}}
  cat.sweep=false;if(!quiet)err=new Fault('stuck');return{pts:pts.sort((a,b)=>a[0]-b[0]),err,left:[...new Set(left)]};
}

/* ---------------------------------------------------------------- saved sweeps, and what they say */
const SWEEPS='ftdx1200-sweeps',read=s=>s.pts.filter(p=>p[1]!==null),mhz3=k=>(k/1000).toFixed(3),swrText=v=>v>=5?'5 or more':v.toFixed(1);
const goodSweep=s=>s&&typeof s.t==='number'&&HAM[s.band]&&Array.isArray(s.pts)&&s.pts.length>0&&s.pts.every(p=>Array.isArray(p)&&typeof p[0]==='number'&&(p[1]===null||typeof p[1]==='number'));
const W={real:null,pretend:[],lic:'',band:'40',n:'21',name:'',lo:'',hi:'',cur:null,ref:null};
const sweeps=()=>{if(S.practice)return W.pretend;if(!W.real){try{W.real=(JSON.parse(localStorage.getItem(SWEEPS))||[]).filter(s=>goodSweep(s)&&!s.practice)}catch{W.real=[]}W.lic=memo_('license')||localLic()}return W.real};
const localLic=()=>{try{return localStorage.getItem('ftdx1200-lic')||''}catch{return''}};
const keepSweeps=()=>{if(S.practice)return true;try{localStorage.setItem(SWEEPS,JSON.stringify(W.real));return true}catch{return false}};
const sweepName=s=>`${s.name?s.name+', ':''}${s.band} m, ${new Date(s.t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}`;
function sweepFacts(s){const g=read(s);if(!g.length)return null;const m=Math.min(...g.map(p=>p[1])),b=g.filter(p=>p[1]===m),at=b[b.length>>1][0];let a=g.findIndex(p=>p[0]===at),z=a;while(a>0&&g[a-1][1]<=2)a--;while(z<g.length-1&&g[z+1][1]<=2)z++;return{m,at,lo:g[a][0],hi:g[z][0],all:a===0&&z===g.length-1,ok:m<=2,step:g.length>1?(g.at(-1)[0]-g[0][0])/(g.length-1):0}}
function sweepWords(s,ref){
  const f=sweepFacts(s);if(!f)return'';const skip=s.pts.length-read(s).length;
  let h=`<h3>${f.m>=5?'SWR is 5 or more everywhere':`Lowest SWR ${f.m.toFixed(1)} at ${mhz3(f.at)} MHz`}</h3><p>${f.ok?`2 to 1 or better from ${mhz3(f.lo)} to ${mhz3(f.hi)} MHz${f.all?', everything that was measured':''}.`:'It never gets down to 2 to 1.'}${skip?` ${plural(skip,'point')} ${skip>1?'were':'was'} skipped.`:''}</p>`;
  const o=ref&&sweepFacts(ref);if(o){const d=f.at-o.at,far=Math.abs(d)>Math.max(f.step,o.step)*1.5,w=f.m-o.m;h+=`<p>Compared with the earlier one, the lowest point ${far?`moved ${d<0?'down':'up'} by ${Math.abs(Math.round(d))} kHz`:'is in about the same place'}, and the lowest SWR ${Math.abs(w)<.15?'is about the same':`went from ${o.m.toFixed(1)} to ${f.m.toFixed(1)}`}.</p>`}
  if(s.sure===false)h+='<p>The radio’s own SWR alignment couldn’t be read, so these numbers are less exact.</p>';return h}
/* Drawn at the size it is shown, so the text stays readable on a phone. */
function sweepChart(box,s,ref,limits){
  const w=Math.max(300,box.clientWidth),h=Math.round(Math.min(310,Math.max(230,w*.38))),L=38,R=14,T=14,B=32,all=[...s.pts,...ref?.pts||[],...limits||[]].map(p=>p[0]),x0=Math.min(...all),x1=Math.max(...all)+.001,X=k=>L+(k-x0)/(x1-x0)*(w-L-R),Y=v=>T+(5-Math.min(5,v))/4*(h-T-B);
  const line=q=>{const gap=(q.pts.at(-1)[0]-q.pts[0][0])/Math.max(4,q.pts.length-1)*2.5;let d='',pen=false,last=0;for(const p of q.pts){if(p[1]===null){pen=false;continue}d+=(pen&&p[0]-last<gap?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1);pen=true;last=p[0]}return d};
  const st=[1,2,5,10,20,50,100,200,500,1000].find(t=>(x1-x0)/t<=w/110)||1000;let t='';for(let k=Math.ceil(x0/st)*st;k<=x1;k+=st)t+=`<text x="${X(k)}" y="${h-8}" text-anchor="middle">${(k/1000).toFixed(st<10?3:2)}</text>`;
  const g=read(s);box.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="SWR against frequency. The table below has every reading."><rect x="${L}" y="${Y(2)}" width="${w-L-R}" height="${Y(1)-Y(2)}" fill="var(--soft)"/>${[1,2,3,4,5].map(v=>`<line x1="${L}" x2="${w-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="${L-8}" y="${Y(v)+5}" text-anchor="end">${v===5?'5+':v}</text>`).join('')}${t}${ref?`<path d="${line(ref)}" class="old"/>`:''}<path d="${line(s)}" class="new"/>${g.map(p=>`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5"/>`).join('')}<line class="cross" y1="${T}" y2="${h-B}" visibility="hidden"/></svg><div class="tip" hidden></div>`;
  const v=box.firstChild,tip=box.lastChild,c=v.querySelector('.cross'),near=(q,k)=>read(q).reduce((a,p)=>Math.abs(p[0]-k)<Math.abs(a[0]-k)?p:a);if(!g.length)return;
  v.onpointermove=e=>{const b=v.getBoundingClientRect(),p=near(s,x0+((e.clientX-b.left)/b.width*w-L)/(w-L-R)*(x1-x0)),x=X(p[0]);c.setAttribute('x1',x);c.setAttribute('x2',x);c.setAttribute('visibility','visible');tip.hidden=false;
    tip.innerHTML=`<b>${mhz3(p[0])} MHz</b><br>SWR ${swrText(p[1])}${ref&&read(ref).length?`<br>Earlier: ${swrText(near(ref,p[0])[1])}`:''}`;const px=x/w*b.width;tip.style.left=Math.max(0,Math.min(b.width-tip.offsetWidth,px+(px>b.width/2?-tip.offsetWidth-12:12)))+'px'};
  v.onpointerleave=()=>{tip.hidden=true;c.setAttribute('visibility','hidden')}}

/* ---------------------------------------------------------------- its screen */
const sweepTable=()=>W.lic==='own'||!W.lic?HAM:LICENSES[W.lic]||HAM;
function sweepSegs(){if(!W.lic)return null;if(W.lic!=='own')return sweepTable()[W.band]||null;const s=HAM[W.band][0],lo=Math.round(+W.lo),hi=Math.round(+W.hi);return lo>=s[0]&&hi<=s[1]&&hi-lo>=10?[[lo,hi]]:null}
function sweepLimits(){const s=HAM[W.band][0];W.lo=String(s[0]);W.hi=String({80:3800,40:7200}[W.band]||s[1])}
function sweepSetup(){
  const t=sweepTable();if(!t[W.band])W.band=t[40]?'40':Object.keys(t)[0];if(W.lic==='own'&&!W.lo)sweepLimits();
  const pick=(id,label,o)=>`<label>${label}<select id="${id}">${o.map(([v,n])=>`<option value="${v}"${String(W[id.slice(2)])===v?' selected':''}>${n}</option>`).join('')}</select></label>`,num=(id,label)=>`<label>${label}<input type="number" id="${id}" value="${esc(W[id.slice(2)])}"></label>`;
  return pick('w-lic','Your license',[['','Choose'],...Object.keys(LICENSES).map(l=>[l,l]),['own','Outside the US']])+pick('w-band','Band',Object.keys(t).sort((a,b)=>b-a).map(b=>[b,b+' m']))+(W.lic==='own'?num('w-lo','From, kHz')+num('w-hi','To, kHz'):'')+pick('w-n','Points',['11','21','41'].map(n=>[n,n]))+`<label class="wide">Name<input type="text" id="w-name" maxlength="40" placeholder="80 m dipole" value="${esc(W.name)}"></label>`}
function sweepReady(){const b=view.querySelector('[data-do=wask]'),p=$('w-plan'),s=sweepSegs(),n=s&&sweepPoints(s,+W.n).length;if(b)b.disabled=!n;if(p)p.textContent=!W.lic?'Choose your license first.':!n?'Those limits must be inside the band, and at least 10 kHz apart.':`${plural(n,'point')}, about ${Math.max(10,Math.round(n*2/5)*5)} seconds, at 5 watts.`}
function sweepSheet(){
  const all=sweeps(),s=W.cur,r=W.ref;return`${s?`<div class="sw-say">${sweepWords(s,r)}</div><div class="sw-chart" id="w-chart"></div><div class="sw-key"><span><i></i>${esc(sweepName(s))}</span>${r?`<span><i class="old"></i>${esc(sweepName(r))}</span>`:''}</div><details><summary>Every reading</summary><table><tr><th>MHz</th><th>SWR</th></tr>${s.pts.map(p=>`<tr><td>${mhz3(p[0])}</td><td>${p[1]===null?esc(p[2]):swrText(p[1])}</td></tr>`).join('')}</table></details>`:''}
   <h3>Saved sweeps</h3>${all.length?`<ul>${all.map((q,i)=>`<li><span>${esc(sweepName(q))}</span>${q===s?'<em>Shown</em>':`<button data-do="wsee" data-i="${i}">Show</button>`}${s&&q!==s&&q.band===s.band?`<button data-do="wcmp" data-i="${i}">${q===r?'Stop comparing':'Compare'}</button>`:''}<button data-do="wcsv" data-i="${i}">CSV</button><button data-do="wdel" data-i="${i}">${W.sure===q?'Really delete?':'Delete'}</button></li>`).join('')}</ul>`:'<p>None yet. Each sweep is kept in this browser.</p>'}
   <div class="sw-files">${all.length?'<button data-do="wsave">Save all to a file</button>':''}<button data-do="wload">Open a file</button></div>`}
screens.sweep=function(){
  sweeps();if(S.now)return draw(head(esc(S.now),'')+`<div class="mid testing">${wire('')}</div>`);
  if(S.sub==='trouble')return draw(head(S.note.h)+notice(S.note.b)+acts(btn('wagain',W.sent?'Back to the sweep':'Try again'),btn('wother','Choose another adapter','alt'),btn('leave','Back','alt')),S.note.bad);
  if(S.sub==='ask')return draw(head(`Transmit on ${W.band} m?`,`The radio sends ${plural(sweepPoints(sweepSegs(),+W.n).length,'short carrier')} at 5 watts, the lowest it can be set to.`)+
    notice(`<ul><li>Stay at the radio.</li><li>Connect an antenna or a dummy load. Switch off any amplifier, and bypass any external tuner.</li><li>Listen first, and make sure you may transmit on this band. The app skips frequencies where it hears something, but it can miss a weak station.</li></ul><p style="margin-top:10px">It stops when you press Stop. If this app or the cable fails, the radio stops by itself within a minute. Your frequency, mode, power, tuner, and split are put back afterwards.</p>`)+acts(btn('wgo','Transmit now'),btn('wback','Back','alt')));
  if(S.sub==='hold'){draw(head('<span id="w-what">Starting</span>','<span id="w-left">Stay at the radio.</span>')+'<div class="mid" style="align-items:stretch"><div class="sheet sweep"><div class="sw-chart" id="w-chart"></div></div></div>'+acts(btn('mstop','Stop','go stop')));return}
  const old=S.info?.main&&S.info.main!=='01-14'?'This was worked out for MAIN 01-14. Your radio has another version, so the SWR may be wrong.':'';
  draw(head('Antenna sweep',S.note||old||(W.cur?'':'Plots your antenna’s SWR across a band, using only the radio and its CAT cable. It transmits.'))+`<div class="mid" style="align-items:stretch"><div class="book"><div class="sw-form">${sweepSetup()}</div><div class="sheet sweep" tabindex="0">${sweepSheet()}</div></div></div>`+`<div>`+acts(btn('wask','Start a sweep'),btn('leave','Back','alt'),'<span class="small" id="w-plan"></span>')+'</div>');
  sweepReady();if(W.cur)sweepChart($('w-chart'),W.cur,W.ref)};
function openSweep(){if(busy||S.now||midway())return;if(!TOOLS.includes(S.step))holdPlace();const a=sweeps();if(!a.includes(W.cur)){W.cur=a[0]||null;W.ref=null}go('sweep')}
const WHY={channel:['The radio is on a memory channel','<p>Press V/M on the radio to go back to the VFO, then start again.</p>'],onair:['The radio is already transmitting','<p>Stop that first, then start again.</p>'],refused:['The radio wouldn’t transmit','<p>Look at its display for a lock or a warning.</p>'],nopower:['The radio is sending no power','<p>There was nothing to measure, so the sweep stopped.</p>'],quiet:['The radio stopped answering','<p>The sweep stopped. Radio energy getting into the cable can cause this.</p>'],kept:['The radio wouldn’t take a setting','<p>The sweep stopped.</p>'],gone:['The adapter was disconnected','<p>If the radio was transmitting, it stops by itself within a minute.</p>'],
  stuck:['Check the radio now','<p><b>It may still be transmitting. If it is, turn it off with its own power button.</b> Otherwise it stops by itself within a minute.</p>']};
Object.assign(doing,{
  wask(){if(!sweepSegs())return;W.sure=null;go('sweep','','ask')},wback(){go('sweep')},wagain(){return W.sent?go('sweep'):doing.wgo()},
  wother(){S.port=null;return getPort(true).then(ok=>ok&&go('sweep'))},
  async wgo(){
    if(midway())return;if(!S.port&&!await getPort())return;
    const segs=sweepSegs(),o={band:+W.band,segs,list:sweepPoints(segs,+W.n)},x=S.act={stop:false},meta={t:Date.now(),band:o.band,name:W.name.trim(),watts:+LOWEST};let r=null;W.sent=false;
    S.now='Looking for the radio';go('sweep');
    const n=await guard(()=>withRadio(async i=>{S.now='';go('sweep','','hold');
      r=await runSweep(i,o,()=>x.stop,(what,a,b,pts)=>{const e=$('w-what');if(!e)return;e.textContent=what;$('w-left').textContent=`${Math.min(a+1,b)} of ${b}. Stay at the radio.`;if(read({pts}).length)sweepChart($('w-chart'),{pts:[...pts].sort((p,q)=>p[0]-q[0])},null,segs.flat().map(k=>[k]))});
      if(r.err?.kind==='gone')throw r.err}));S.now='';
    if(!r)return go('sweep',n,'trouble');W.sent=true;let kept=true;
    if(read(r).length){const s=W.cur={...meta,pts:r.pts,sure:o.exact},a=sweeps();W.ref=a.find(q=>q.band===s.band&&q.name===s.name)||null;a.unshift(s);kept=keepSweeps()}
    const undone=r.left.length?`<p><b>Please check ${listed(r.left)} on the radio.</b> The app couldn’t put ${r.left.length>1?'them':'it'} back.</p>`:'',call=read(r).length&&!S.practice?'Send your call sign now to identify.':'';
    log(`Sweep: ${r.err?'stopped, '+(r.err.kind||r.err.stack):x.stop?'stopped by you':'finished'}${r.left.length?', not put back: '+r.left.join(', '):', settings put back'}`);
    if(r.err||undone){const w=WHY[r.err?.kind]||(r.err?['The sweep stopped','<p>Something went wrong in the app. The activity log has the details.</p>']:['The sweep is done, but check the radio','']);return go('sweep',{h:w[0],b:w[1]+undone+(call&&r.err?.kind!=='stuck'?`<p>${call}</p>`:''),bad:r.err?.kind==='stuck'},'trouble')}
    go('sweep',`${x.stop?'Stopped':'Finished'}. The radio is back on its earlier settings. ${kept?'':'This browser couldn’t save the sweep, so save it to a file. '}${call}`)},
  wsee(b){W.cur=sweeps()[b.dataset.i];W.ref=W.sure=null;go('sweep')},wcmp(b){const q=sweeps()[b.dataset.i];W.ref=W.ref===q?null:q;W.sure=null;go('sweep')},
  wdel(b){const a=sweeps(),q=a[b.dataset.i];if(W.sure!==q){W.sure=q;b.textContent='Really delete?';return}W.sure=null;a.splice(a.indexOf(q),1);if(W.cur===q)W.cur=null;if(W.ref===q)W.ref=null;keepSweeps();go('sweep')},
  wcsv(b){const s=sweeps()[b.dataset.i];download('kHz,SWR\n'+s.pts.map(p=>p[0]+','+(p[1]??'')).join('\n')+'\n',`sweep_${s.band}m_${new Date(s.t).toISOString().slice(0,16).replace(/[:T]/g,'-')}.csv`,'text/csv')},
  wsave(){download(JSON.stringify({sweeps:sweeps()}),'ftdx1200_sweeps.json','application/json')},
  wload(){$('pickbook').value='';$('pickbook').onpicked=async t=>{let n=0;try{const a=sweeps();for(const s of JSON.parse(t).sweeps.filter(goodSweep))if(!a.some(q=>q.t===s.t&&q.band===s.band)){a.push(s);n++}a.sort((p,q)=>q.t-p.t);keepSweeps();go('sweep',n?`Added ${plural(n,'sweep')}.`:'Those sweeps are already here.')}catch{go('sweep','That file isn’t a file of saved sweeps.')}};$('pickbook').click()}
});
view.addEventListener('input',e=>{const t=e.target;if(S.step!=='sweep'||!/^w-/.test(t.id))return;const k=t.id.slice(2);W[k]=t.value;
  if(k==='lic'||k==='band'){if(k==='lic'&&!S.practice)memo_('license',t.value);if(W.lic==='own')sweepLimits();view.querySelector('.sw-form').innerHTML=sweepSetup();$(t.id).focus()}sweepReady()});
let swWide=0;addEventListener('resize',()=>{clearTimeout(swWide);swWide=setTimeout(()=>{if(S.step==='sweep'&&!S.sub&&!S.now&&W.cur&&$('w-chart'))sweepChart($('w-chart'),W.cur,W.ref)},150)});
$('btn-sweep').onclick=()=>CAN||S.practice?openSweep():0;
