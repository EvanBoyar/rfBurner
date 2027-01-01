/* ================================================================ pictures */
const chip=(l1,l2='')=>`<svg viewBox="0 0 340 230" role="img" aria-label="Chip: ${esc(l1)} ${esc(l2)}">${[...Array(9)].map((_,i)=>`<path d="M${42+i*32} 8v26M${42+i*32} 196v26" stroke="var(--pale)" stroke-width="13"/>`).join('')}<rect x="14" y="30" width="312" height="170" rx="10" fill="#0a1230"/><path d="M24 30h292a10 10 0 0 1 10 10v12H14V40a10 10 0 0 1 10-10z" fill="#1d2a5c"/><circle cx="40" cy="174" r="9" fill="#1d2a5c"/><text x="170" y="${l2?122:134}" text-anchor="middle" fill="#fff" font-family="Barlow Semi Condensed,Arial" font-weight="700" font-size="${l1.length>7?38:54}">${esc(l1)}</text>${l2?`<text x="170" y="162" text-anchor="middle" fill="#c6d3ff" font-family="Barlow,Arial" font-weight="500" font-size="25">${esc(l2)}</text>`:''}</svg>`;
const wire=cls=>`<svg class="wire ${cls}" viewBox="0 0 940 250" role="img" aria-label="Computer, USB-C adapter, straight-through cable, radio's CAT jack">
<rect x="24" y="52" width="176" height="112" rx="9" fill="#0a1230"/><rect x="34" y="62" width="156" height="92" rx="3" fill="var(--mid)"/><path d="M6 164h212l-12 18H18z" fill="#fff"/>
<path class="run" d="M218 172C262 172 262 108 304 108"/><rect x="304" y="82" width="92" height="52" rx="8" fill="#0a1230"/><path d="M396 86h16l8 6v32l-8 6h-16z" fill="var(--pale)"/>
<path d="M424 92l8-6h16v44h-16l-8-6z" fill="#fff"/><rect x="448" y="80" width="40" height="56" rx="6" fill="#0a1230"/><path class="run" d="M488 108C560 108 540 156 610 156"/><rect x="610" y="128" width="40" height="56" rx="6" fill="#0a1230"/>
<path d="M664 34h252a10 10 0 0 1 10 10v140a10 10 0 0 1-10 10H664z" fill="#0a1230"/><path d="M650 134h14v44h-14z" fill="var(--pale)"/><rect x="690" y="56" width="136" height="70" rx="4" fill="${cls.includes('good')?'#fff':'var(--mid)'}"/><circle cx="878" cy="92" r="28" fill="#2a3873"/><circle cx="878" cy="92" r="17" fill="#0a1230"/>${[0,1,2,3,4].map(i=>`<rect x="${690+i*30}" y="146" width="20" height="12" rx="3" fill="#2a3873"/>`).join('')}
${cls.includes('good')?'<path d="M738 91l14 15 27-31" stroke="#1036a3" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':''}
<circle class="pulse" r="9" fill="var(--red)"><animateMotion dur="1.5s" repeatCount="indefinite" path="M218 172C262 172 262 108 304 108H488C560 108 540 156 610 156H664"/></circle>
<text x="112" y="222">${PHONE?'This phone':'This computer'}</text><text x="350" y="222">USB-C adapter</text><text x="548" y="222">Straight-through cable</text><text x="795" y="222">CAT jack, on the back</text></svg>`;
const key=(t,cls,sub='')=>`<div class="key ${cls}${t.length>5?' long':''}"><span>${t}${sub?`<small>${sub}</small>`:''}</span></div>`;
const hold=(a,b)=>`<div><p>Hold both of these</p><div class="pair">${a}${b}</div></div>`;

/* The row of lights above the main dial, with one of them on. */
const lights=(on,color,say)=>`<svg class="lamps" viewBox="0 0 600 92" role="img" aria-label="${say}"><rect width="600" height="92" rx="10" fill="#07090c"/>${['MEM','VFO-A','VFO-B'].map((t,i)=>`<text x="${84+i*128}" y="38" text-anchor="middle" fill="#dfe4ec" font-family="Barlow Semi Condensed,Arial" font-weight="600" font-size="21">${t}</text>${[0,1].map(k=>{const lit=on===i*2+k;return`${lit?`<rect class="glow" x="${26+i*128+k*62}" y="50" width="54" height="24" rx="8" fill="${color}" opacity=".35"/>`:''}<rect x="${32+i*128+k*62}" y="57" width="42" height="10" rx="2" fill="${lit?color:'#2b3038'}"/>`}).join('')}`).join('')}${['VFO-A','VFO-B'].map((t,i)=>`<rect x="${418+i*88}" y="20" width="80" height="54" rx="6" fill="none" stroke="#3a4049" stroke-width="2"/><text x="${458+i*88}" y="40" text-anchor="middle" fill="#6d7580" font-family="Barlow Semi Condensed,Arial" font-weight="600" font-size="15">${t}</text><text x="${458+i*88}" y="62" text-anchor="middle" fill="#3f4650" font-family="Barlow Semi Condensed,Arial" font-weight="600" font-size="14">FAST LOCK</text>`).join('')}</svg>`;

/* ================================================================ app */
const PART={
  main:{name:'MAIN',what:'Runs the radio',size:'About 3 minutes, plus a reset',
    steps:['Turn the radio off, then switch off its power supply.','Hold the ▲ UP and ▼ DOWN keys on the front panel.','Keep holding them and switch the power supply on. Then let go.'],
    look:'<p>The display stays blank, as if the radio were off. There is no light to look for, so the app checks for you. If the radio isn’t in this mode, nothing is written. Don’t press POWER.</p>',lamp:'',
    pic:()=>`${hold(key('▲','hold','UP'),key('▼','hold','DOWN'))}<div><p>and switch the supply on</p><div class="switch" style="margin:auto"><i></i></div></div>`,
    foot:'The processor’s built-in loader. Updates can’t change it.',cells:168},
  dsp:{name:'DSP',what:'Processes the audio',size:'About 1 minute',
    steps:['Turn the radio off with its POWER key. Leave the power supply on.','Hold MOX and BK-IN.','Keep holding them and press POWER.'],
    look:lights(0,'#3ddc3a','Only the left MEM light is on, in green')+'<p>In the row above the main dial, only the <b>left MEM light</b> is on, in <b>green</b>. Go by that light, whatever the display shows. If it blinks, turn the radio off and start again.</p>',lamp:'left MEM light on, in green',
    pic:()=>`${hold(key('MOX','hold'),key('BK-IN','hold'))}<div><p>and press</p>${key('POWER','pw tap')}</div>`,
    foot:'The DSP’s startup area. Updates don’t touch it.',cells:147},
  tft:{name:'TFT',what:'Draws the display',size:'About 5 to 8 minutes',
    steps:['Turn the radio off with its POWER key. Leave the power supply on.','Hold NOTCH and CONT/APF.','Keep holding them and press POWER.'],
    look:lights(3,'#ff3b30','Only the right VFO-A light is on, in red')+'<p>In the row above the main dial, only the <b>right VFO-A light</b> is on, in <b>red</b>. Go by that light, whatever the display shows. If it blinks, turn the radio off and start again.</p>',lamp:'right VFO-A light on, in red',
    pic:()=>`${hold(key('NOTCH','hold'),key('CONT','hold','APF'))}<div><p>and press</p>${key('POWER','pw tap')}</div>`,
    foot:'',cells:168}};
const PARTS=['main','dsp','tft'];
const S={step:'file',sub:'',files:{},bad:[],info:undefined,port:null,baud:0,practice:false,plan:new Set,queue:[],qi:-1,backup:null,written:{},note:'',good:'',now:'',fault:null,saved:null,shelf:[],book:null,tab:'menus',only:true,diff:null,exact:'none',result:null,job:null,via:PHONE&&'usb' in navigator?'usb':'serial',hid:null,want:null,first:null,menus:null,mset:{},mdefs:null,mraw:false,mfind:'',mgroup:'',monly:false,mdone:null,mtx:false,act:null};
const TOOLS=['settings','hidden','menus','power','sweep'];               // screens that stand apart from the update
let busy=false,running=false;
const memo_=(k,v)=>{try{if(v===undefined)return localStorage.getItem('rfburner-'+k);v===null?localStorage.removeItem('rfburner-'+k):localStorage.setItem('rfburner-'+k,v)}catch{return null}};   // small things this browser remembers
let shown=memo_('hidden')==='1';                // are the hidden settings visible?
const view=$('view'),now=()=>S.queue[S.qi];
const portName=()=>{const v=S.port?.getInfo?.()?.usbVendorId;return v===0x0403?'FTDI adapter':v===0x10c4?'Silicon Labs adapter (SCU-17 type)':v===0x067b?'Prolific adapter':'Serial adapter'};
const plural=(n,w)=>`${n} ${n===1?w:w==='memory'?'memories':w+'s'}`;
const listed=(a,w='and')=>a.length<3?a.join(` ${w} `):`${a.slice(0,-1).join(', ')}, ${w} ${a.at(-1)}`;
const counts=b=>`${plural(Object.keys(b.menus).length,'menu')}, ${plural(Object.keys(b.memories).length,'memory')}, and ${plural(Object.keys(b.keyer).length,'keyer message')}`;

/* ---------------------------------------------------------------- what this browser remembers: Yaesu's original files, recent backups, an unfinished update */
const store=(mode,fn)=>new Promise(res=>{try{const q=indexedDB.open('rfburner',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>res();q.onsuccess=()=>{const db=q.result,r=fn(db.transaction('f',mode).objectStore('f'));r.onsuccess=()=>{res(r.result);db.close()};r.onerror=()=>{res();db.close()}}}catch{res()}});
const keep=(k,v)=>S.practice?0:store('readwrite',o=>o.put(v,k)),recall=k=>store('readonly',o=>o.get(k)),forget=k=>S.practice?0:store('readwrite',o=>o.delete(k));
async function shelve(b){if(S.practice){S.shelf=[b,...S.shelf].slice(0,6);return}S.shelf=[b,...S.shelf.filter(x=>x.sha256!==b.sha256)].slice(0,6);await keep('backups',S.shelf)}
function saveJob(){if(S.practice)return;return keep('job',{queue:S.queue,qi:S.qi,written:S.written,began:S.began,backup:S.backup,when:Date.now(),files:Object.fromEntries(S.queue.filter(q=>PART[q]).map(p=>[p,{raw:S.files[p].raw,name:S.files[p].name}]))})}

/* ---------------------------------------------------------------- left rail */
const LABEL={backup:'Save settings',main:'MAIN',reset:'Full reset',restore:'Restore settings',dsp:'DSP',tft:'TFT',check:'Final check'};
/* A part is being updated, so the radio's power is not the app's to switch. */
const midway=()=>S.queue.length>0&&(!!PART[now()]||now()==='reset');
function rail(){
  const have=PARTS.filter(p=>S.files[p]),i=S.info;
  const it=[['Firmware',have.length?have.map(p=>PART[p].name).join(', '):'Not chosen yet',S.step==='file'||S.step==='resume'?'now':have.length?'ok':''],['Radio',i?'Answered'+(i.main?`, MAIN ${i.main}`:''):i===null?'Check skipped':'Not checked yet',S.step==='radio'?'now':i!==undefined?'ok':'']];
  if(S.queue.length)S.queue.forEach((q,k)=>it.push([LABEL[q],PART[q]?(k<S.qi?`Now ${S.files[q].version}`:`${i?.[q]&&i[q]!==S.files[q].version?i[q]+' to ':''}${S.files[q].version}`):q==='backup'&&S.backup?'Saved':k<S.qi?'Done':'',k<S.qi||(k===S.qi&&S.sub==='end')?'ok':k===S.qi?'now':'']));
  else it.push(['Update',S.plan.size?PARTS.filter(p=>S.plan.has(p)).map(p=>PART[p].name).join(', '):'Nothing chosen yet',S.step==='plan'?'now':''],['Final check','','']);
  if(TOOLS.includes(S.step))it.forEach(x=>x[2]==='now'&&(x[2]=''));
  document.querySelector('.rail').classList.toggle('long',it.length>5);const tick='<svg viewBox="0 0 16 16"><path d="M3 8.5 6.5 12 13 4.5"/></svg>',at=it.findIndex(x=>x[2]==='now');
  $('path').innerHTML=it.map(([t,s,c],k)=>`<li class="${c}"${c==='now'?' aria-current="step"':''}><i aria-hidden="true">${c==='ok'?tick:k+1}</i><div><b>${t}${c==='ok'?'<em class="sr">, done</em>':''}</b><span>${esc(s)}</span></div></li>`).join('');
  $('where').textContent=at>=0?`Step ${at+1} of ${it.length}: ${it[at][0]}`:'';
  for(const[b,s]of[['btn-menus','menus'],['btn-settings','settings'],['btn-hidden','hidden'],['btn-sweep','sweep']])S.step===s?$(b).setAttribute('aria-current','page'):$(b).removeAttribute('aria-current');
}
function draw(html,bad){
  view.innerHTML=html;$('stage').classList.toggle('bad',!!bad);$('practice').hidden=!S.practice;rail();$('stage').scrollTop=0;
  const h=view.querySelector('h2');$('say').textContent=h?.textContent||'';
  const f=view.querySelector('.go:not(:disabled)')||h;if(f===h&&h)h.tabIndex=-1;f?.focus({preventScroll:true,focusVisible:false});
  document.title=(h?.textContent||'')+' · rfBurner';
  $('btn-hidden').hidden=!shown;for(const e of document.querySelectorAll('[data-hidden]'))e.hidden=!shown;
  awake.check();awake.show();
  $('btn-practice').hidden=S.practice||S.queue.length>0;for(const b of['btn-practice','btn-leave','btn-menus','btn-settings','btn-hidden','btn-sweep'])$(b).disabled=busy;
  for(const b of['btn-on','btn-off'])$(b).disabled=busy||!!S.now||midway();
}
const head=(h,lead)=>`<div><h2>${h}</h2>${lead?`<p class="lead">${lead}</p>`:''}</div>`;
const btn=(a,t,c='go',x='')=>`<button class="${c}" data-do="${a}" ${x}>${t}</button>`;
const acts=(...b)=>`<div class="acts">${b.filter(Boolean).join('')}</div>`;
const notice=n=>`<div class="mid"><div class="msg" role="alert">${n}</div></div>`;

/* ---------------------------------------------------------------- screens */
const screens={
  gate(){document.body.classList.add('gate');
    draw(head('This can destroy your radio')+`<div class="mid"><div class="terms"><p>rfBurner writes firmware and settings into a Yaesu FTDX1200.</p><p>It is provided <b>as is, with absolutely no warranty</b> of any kind. Using it could permanently destroy your radio. Depending on your jurisdiction, it could also remove your ability to file a warranty claim.</p>
      <label for="oath">To continue, type this sentence:</label><p class="oath" aria-hidden="true">${[...OATH].map(c=>`<i>${c}</i>`).join('')}</p><p class="sr" id="oath-text">${OATH}</p><input id="oath" aria-describedby="oath-text oath-hint" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"><p class="small" id="oath-hint" role="status"></p></div></div>`+acts(btn('agree','Continue','go','disabled')));$('oath').focus()},
  browser(){draw(head('Open this in Chrome',"This browser can't talk to serial cables. Google Chrome can, and so can Microsoft Edge.")+
    `<div class="mid"><div class="msg"><ul>${location.protocol==='file:'?'<li><b>Mac:</b> right-click this file in Finder, choose Open With, then Google Chrome.</li><li><b>Ubuntu:</b> right-click this file, choose Open With, then Google Chrome.</li><li><b>Android:</b> open the web version instead. Chrome on Android can’t use adapters from a downloaded file.</li>':'<li>Copy this page’s address and open it in Chrome.</li>'}<li>Don't have it? Get it from <a href="https://www.google.com/chrome/">google.com/chrome</a>.</li></ul></div></div>`+acts(btn('practice','Practice without a radio','alt')))},
  resume(){const j=S.job,q=j.queue[j.qi];draw(head('An update isn’t finished',`You started it on ${new Date(j.when).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}. ${{main:'MAIN still needs writing, and the radio may not turn on normally until it is.',dsp:'The DSP still needs writing.',tft:'The TFT still needs writing.',reset:'The radio still needs its full reset.',restore:'Your settings still need putting back.'}[q]} The firmware${j.backup?' and your settings are':' is'} still here, so you can carry on.`)+
    `<div class="mid"><div class="found">${j.queue.filter(x=>PART[x]).map(p=>`<div>${chip(PART[p].name,j.queue.indexOf(p)<j.qi?'Done':'To do')}</div>`).join('')}</div></div>`+acts(btn('resume','Carry on'),btn('drop','Forget it and start over','alt')))},
  file(){const f=S.files,have=PARTS.filter(p=>f[p]),odd=have.filter(p=>!f[p].known);
    if(have.length)return draw(head(odd.length?(odd.length>1?"The app doesn't know some of these files":`The app doesn't know this ${PART[odd[0]].name} file`):have.length===3?'All three parts are here':`Found ${have.map(p=>PART[p].name).join(' and ')}`,
        odd.length?"It passed the checks, but it isn't a Yaesu release the app recognises. Firmware for other models can look almost the same.":'Each file passed its checks and matches Yaesu’s original release.')+
      `<div class="mid"><div class="found">${PARTS.map(p=>`<div${f[p]?'':' class="no"'}>${chip(PART[p].name,f[p]?f[p].version:'Not in this file')}</div>`).join('')}${S.bad.length?`<div class="msg" style="grid-column:1/-1">${S.bad.map(esc).join('<br>')}</div>`:''}</div></div>
      <div style="display:grid;gap:18px">${odd.length?`<label class="sure"><input type="checkbox" data-sure><span>I know where ${listed(odd.map(p=>esc(f[p].name)))} came from, and it is for the FTDX1200.</span></label>`:''}${acts(btn('usefile','Continue','go',odd.length?'disabled data-needs-sure':''),btn('pick','Choose another file','alt'))}</div>`);
    draw(head('Choose the firmware','Use the zip you downloaded from Yaesu, or a single firmware file: .SFL for MAIN, .dat for DSP, or .bin for TFT. The app checks each part it finds.')+
      `<div class="mid"><div class="drop" id="drop">${chip('Firmware')}<div>${S.note?`<div class="msg" role="alert">${esc(S.note)}</div>`:'<p class="lead" style="margin:0">Drop a .zip, .SFL, .dat, or .bin here</p>'}${btn('pick','Choose a file')}</div></div></div>`+
      acts(S.practice&&btn('fake','Use a pretend file','alt'),S.saved&&!S.practice&&btn('saved',`Use the copy saved here (${PARTS.filter(p=>S.saved[p]).map(p=>PART[p].name).join(', ')})`,'alt'),`<p class="small"><a href="${YAESU}">Get it from Yaesu</a>. On that page, choose “All current Firmware”.</p>`))},
  radio(){
    if(S.now)return draw(head(esc(S.now),'This takes a few seconds.')+`<div class="mid testing">${wire('')}</div>`+acts(btn('connect','Connect','go','disabled')));
    if(S.note)return draw(head(esc(S.note.h))+notice(S.note.b)+acts(btn('connect','Try again'),btn('other','Choose another adapter','alt'),S.note.skip&&btn('skip','The radio can’t start normally','alt')));
    draw(head('Connect the radio','Turn the radio on as usual and plug in the cable. The app asks which versions it is running. Nothing is changed.')+`<div class="mid">${wire('')}</div>`+acts(btn('connect','Connect'),`<p class="small">Chrome will show a list. Pick your adapter.${PHONE?' It has to have an FTDI or Silicon Labs chip.':''}</p>`))},
  plan(){const i=S.info,f=S.files,old=PARTS.filter(p=>f[p]&&i?.[p]&&f[p].version>i[p]),n=S.plan.size;
    const row=p=>{const a=i?.[p],b=f[p]?.version,s=!b?'Not in your download':!a?'':a===b?'Up to date':b>a?'Update available':'Older than the radio has';
      return`<label class="part${b?' pick':''}"${b?'':' style="opacity:.6"'}><input type="checkbox" data-part="${p}" ${S.plan.has(p)?'checked':''} ${b?'':'disabled'} aria-label="Update ${PART[p].name}"><div><b>${PART[p].name}</b><span>${PART[p].what}. ${PART[p].size}.</span></div><div class="v"><small>On the radio</small>${a||(i?'Not reported':'Unknown')}</div><div class="v"><small>In your download</small>${b||'None'}</div><div class="s">${s}</div></label>`};
    const why=S.plan.has('main')?(i?'Updating MAIN resets the radio. The app saves your settings first and puts them back afterwards.':'Updating MAIN resets the radio’s settings.'):n&&old.includes('main')?'MAIN is out of date too. Yaesu says to update MAIN before the others.':'';
    draw(head(!i?'What do you want to write?':old.length?`${old.length===3?'All three parts':plural(old.length,'part')} can be updated`:'Your radio is up to date',!i?'The app couldn’t read the radio, so choose the part that needs fixing.':old.length?'The parts to update are ticked.':'There is nothing you need to do. If something is misbehaving, you can tick a part to write it again.')+
      `<div class="mid"><div class="parts">${PARTS.map(row).join('')}</div></div><div style="display:grid;gap:16px"><p class="small" style="min-height:1.5em">${why}</p>${acts(btn('start',n>1?`Update ${n} parts`:'Update','go',n?'':'disabled'),i&&btn('hub','Back up or restore settings','alt'))}</div>`)},
  backup(){
    if(S.sub==='work')return draw(head('Saving your settings','Nothing on the radio is changed. Leave it on.')+bars(['menus','Menus'],['memories','Memories and keyer'],['copy','Full copy of its settings memory'])+'<p class="small" id="left"></p>');
    if(S.sub==='end')return draw(head('Your settings are saved',`The app read ${counts(S.backup)}${S.backup.copy?', and made a full copy of the settings memory':''}. The file is in your downloads folder, and a copy stays in this browser.`)+`<div class="mid"><div class="msg"><b>${esc(fileName(S.backup))}</b><br>Keep this file. It can put your settings back at any time.</div></div>`+acts(btn('next','Continue'),btn('savebook','Save the file again','alt')));
    draw(head(S.note?.h||'Your settings can’t be read')+notice(S.note?.b||'The radio isn’t answering, so the app can’t save its menus and memories. Updating MAIN sets them back to factory values.')+acts(S.info&&btn('runbackup','Try again'),btn('openbackup','Use a backup I have',S.info?'alt':'go'),btn('nobackup','Continue without a backup','alt')))},
  how(){const p=now(),P=PART[p],f=S.files[p],n=S.note;
    draw(head(n==='silent'?'The radio is not in update mode':`Put the radio in ${P.name} update mode`,n==='silent'?'It didn’t answer, so nothing was written. Switch it off completely, try the keys again, and check it looks like this before you press the button.':n?.h?'':S.good||'')+(n?.h?`<div class="msg" role="alert"><b>${esc(n.h)}</b> ${n.b}</div>`:'')+
      `<div class="mid"><div class="how"><ol class="steps">${P.steps.map(s=>`<li><span>${s}</span></li>`).join('')}</ol><div class="keys">${P.pic()}</div><div class="look"><h3>How to tell it worked</h3>${P.look}</div></div></div>
      <div style="display:grid;gap:18px"><p class="small">${P.name} ${esc(f.version)} will be written. ${P.size.replace(', plus a reset','')}. Keep the power supply on and this window open.${p==='main'?' Unplug every cable from the radio except power and CAT.':''}</p><p class="small" id="awake" role="status"></p>${acts(btn('write',`Write ${P.name}`),S.qi===0&&btn('toplan','Back','alt'),p!=='main'&&shown&&S.info?.main==='01-14'&&btn('enter','Switch it for me','alt'),p!=='main'&&S.qi>0&&btn('skippart',`Skip ${P.name}`,'alt'))}</div>`)},
  write(){const P=PART[now()];draw(`<div class="top2"><div class="pct" id="pct">0%</div><div><h2 class="sr">Writing ${P.name}</h2><p id="left" style="font-weight:600">Waiting for the radio</p><p id="warn">${now()==='main'?"Don't switch the power supply off.":"Don't turn the radio off."}</p></div></div>
      <div class="mid" style="align-items:stretch"><div class="prog"><div class="grid" id="grid" aria-hidden="true">${'<i></i>'.repeat(P.cells)}</div>${P.foot?`<div class="lock"><span>${P.foot}</span></div>`:'<span></span>'}</div></div><div><p class="small" id="phase"></p><p class="small" id="awake" role="status"></p></div>`)},
  reset(){
    if(S.now)return draw(head(esc(S.now),'This takes a few seconds.')+`<div class="mid testing">${wire('')}</div>`);
    draw(head(S.note?.h||'MAIN is written. Now reset the radio',S.note?'':'The processor checked every byte. Yaesu requires a full reset before the new MAIN firmware is used.')+(S.note?`<div class="msg" role="alert">${S.note.b}</div>`:'')+
      `<div class="mid"><div class="how"><ol class="steps"><li><span>Switch the power supply off. Wait a few seconds, then switch it on.</span></li><li><span>Hold FAST and LOCK.</span></li><li><span>Keep holding them and press POWER.</span></li><li><span>Wait for the normal screen.</span></li></ol><div class="keys">${hold(key('FAST','hold'),key('LOCK','hold'))}<div><p>and press</p>${key('POWER','pw tap')}</div></div><div class="look"><h3>How to tell it worked</h3><p>The radio starts on 7.000.000 MHz, LSB.${S.queue.indexOf('tft')>S.qi?' If the display looks wrong, carry on. The TFT update comes later.':''}</p><p class="small">If you have a µ-Tuning Kit, unplug it before the reset.</p></div></div></div>`+acts(btn('didreset','The radio is on'),shown&&btn('autoreset','Reset it for me','alt'),S.note?.go&&btn('forcereset','Carry on anyway','alt')))},
  restore(){
    if(S.sub==='work')return draw(head('Putting your settings back','Leave the radio on.')+bars(['compare','Comparing'],...(S.exact==='yes'?[['exact','Exact copy']]:[]),['menus','Menus'],['memories','Memories and keyer'])+'<p class="small" id="left"></p>');
    if(S.sub==='end')return draw(head(S.result.left.length?'Most of your settings are back':'Your settings are back',S.result.left.length?'The radio didn’t keep these. Set them by hand:':`${plural(S.result.did,'setting')} put back, and each one checked on the radio.`)+`<div class="mid">${S.result.left.length?leftovers():chip('Settings','Restored')}</div>`+acts(btn('next','Continue')));
    draw(head(S.note?.h||'Your settings aren’t back yet')+notice(S.note?.b||'')+acts(btn('runrestore','Try again'),btn('next','Skip this','alt')))},
  check(){
    if(S.now)return draw(head(esc(S.now),'')+`<div class="mid testing">${wire('')}</div>`);
    if(S.sub==='end'){const w=Object.entries(S.written),bad=w.filter(([p,v])=>S.info[p]!==v);
      return draw(head(bad.length?'Something doesn’t match':'All done',bad.length?bad.map(([p,v])=>`The radio reports ${PART[p].name} ${S.info[p]||'nothing'}, but ${v} was written.`).join(' ')+' Turn it off and on, then check again.':`Your radio is running ${listed(w.map(([p,v])=>`${PART[p].name} ${v}`))}.${S.result?.left.length?' A few settings need setting by hand:':S.backup&&w.some(x=>x[0]==='main')&&S.result?' Your settings are back too.':''}`)+
        `<div class="mid">${S.result?.left.length?leftovers():`<div class="found">${PARTS.map(p=>`<div${S.written[p]?'':' class="no"'}>${chip(PART[p].name,S.info[p]||'')}</div>`).join('')}</div>`}</div>`+acts(bad.length&&btn('final','Check again'),btn('restart',bad.length?'Start over':'Finish',bad.length?'alt':'go')))}
    draw(head(S.note?.h||'Turn the radio off and on',S.note?'':`${S.good} Press and hold POWER to turn it off, then turn it on as usual. The app then checks what it is running.`)+(S.note?notice(S.note.b):`<div class="mid"><div class="keys">${key('POWER','pw tap')}</div></div>`)+acts(btn('final','Check the radio')))},
  fault(){const f=S.fault,p=now(),P=PART[p],pct=Math.floor((f.at||0)*100);
    const why={refused:'The radio found an error. A loose or poor cable is the usual cause.',stopped:'The radio stopped answering. Check the cable and the power supply.',gone:'The USB adapter was disconnected.',sum:'The processor’s checksum doesn’t match the file, so something was damaged on the way.',chip:'The radio’s processor reported an error.',odd:'The radio sent an answer the app didn’t expect.'}[f.kind]||'Something unexpected happened. The activity log has the details.';
    const off=p==='main'?'Switch the power supply off, wait a few seconds, and check both ends of the cable.':'Check both ends of the cable. Turn the radio off, switch its supply off for a few seconds, then switch it on.';
    if(f.kind==='early')return draw(head('The update didn’t start',p==='tft'?`The display ${f.was==='stopped'?'stopped answering':'reported an error'} at ${pct}%, before it was told to write anything.`:'The radio answered, but not the way an FTDX1200 should. Nothing was erased or written.')+`<div class="mid"><div class="msg"><b>${p==='tft'?'The display should still have its old firmware.':'Your radio is unchanged.'}</b><ol><li>${off}</li><li>Press the button below and follow the steps again.</li></ol></div></div>`+acts(btn('again','Try again'),btn('log','Open the activity log','alt')),true);
    if(p==='tft'&&f.writing&&f.kind!=='refused')return draw(head('Leave the radio on',`The app lost touch with the display at ${pct}% of the writing stage. The display already has the whole file and may still be working.`)+`<div class="mid"><div class="msg"><ol><li>Wait 5 minutes with the radio on.</li><li>Turn it off, then on as usual. If the display works, press “Check the radio”.</li><li>If it doesn’t, press “Write it again”.</li></ol></div></div>`+acts(btn('tftcheck','Check the radio'),btn('again','Write it again','alt'),btn('log','Open the activity log','alt')),true);
    draw(head(`${P.name} stopped at ${pct}%`,why)+`<div class="mid"><div class="msg"><b>${{main:'You can fix this by writing MAIN again.',dsp:'You can fix this by writing the DSP again.',tft:'Write the TFT again.'}[p]}</b> ${{main:'The radio won’t turn on normally until that is finished. Its built-in loader can’t be erased, so update mode still works.',dsp:'The part that accepts updates has not been changed. Until this is finished, the radio may not receive or transmit properly.',tft:'The display may stay blank until this is finished.'}[p]}<ol><li>${off}</li><li>Press the button below and follow the steps again.</li></ol></div></div>`+acts(btn('again','Try again'),btn('log','Open the activity log','alt')),true)},
  settings(){
    if(S.now)return draw(head(esc(S.now),'')+`<div class="mid testing">${wire('')}</div>`);
    if(S.sub==='read')return draw(head('Saving your settings','Nothing on the radio is changed. Leave it on.')+bars(['menus','Menus'],['memories','Memories and keyer'],['copy','Full copy of its settings memory'])+'<p class="small" id="left"></p>');
    if(S.sub==='compare')return draw(head('Comparing with the radio','Nothing on the radio is changed.')+bars(['compare','Menus, memories, and keyer'])+'<p class="small" id="left"></p>');
    if(S.sub==='put')return draw(head('Putting your settings back','Leave the radio on.')+bars(...(S.exact==='yes'&&S.useExact?[['exact','Exact copy']]:[]),['menus','Menus'],['memories','Memories and keyer'])+'<p class="small" id="left"></p>');
    if(S.sub==='diff'){const d=S.diff,n=d.menus.length+d.memories.length+d.keyer.length;
      return draw(head(n?`${plural(n,'setting')} ${n===1?'is':'are'} different`:'The radio already matches this backup',n?'Putting them back changes only these. Memories that aren’t in the backup are left alone.':d.odd.length?'Some menus don’t exist in the same form on this MAIN version. They are left alone.':'')+
        `<div class="mid" style="align-items:stretch">${n?`<div class="sheet" tabindex="0" aria-label="Differences"><table><thead><tr><th>Setting</th><th>Backup</th><th>Radio now</th></tr></thead><tbody>${d.menus.map(([k,v,r])=>`<tr><td class="w">${three(k)} ${esc(MENUS[k-1])}</td><td>${esc(v)}</td><td>${esc(r)}</td></tr>`).join('')}${d.memories.map(([k,v,r])=>`<tr><td>Memory ${chan(k)}</td><td>${memo(v)}</td><td>${r?memo(r):'Empty'}</td></tr>`).join('')}${d.keyer.map(([k,v,r])=>`<tr><td>Keyer message ${k}</td><td class="w">${esc(v)}</td><td class="w">${esc(r??'')}</td></tr>`).join('')}</tbody></table></div>`:''}</div>
        <div style="display:grid;gap:14px">${S.exact==='yes'?`<label class="sure"><input type="checkbox" id="exact"><span>Also bring back band positions and the filter settings inside each memory. Takes ${S.baud<9600?'about 5 minutes':'1 to 2 minutes'}.</span></label>`:S.exact==='other'?'<p class="small">The factory alignment in this backup is not the same as in this radio, so it probably came from another FTDX1200. Menus and memories can still be copied.</p>':''}${acts((n||S.exact==='yes')&&btn('put','Put them back'),btn('tobook','Back',n||S.exact==='yes'?'alt':'go'))}</div>`)}
    if(S.sub==='done')return draw(head(S.result.left.length?'Most of your settings are back':'Your settings are back',S.result.left.length?'The radio didn’t keep these. Set them by hand:':`${plural(S.result.did,'setting')} put back, and each one checked on the radio. Turn the radio off with its POWER key so it saves everything, then turn it on.`)+`<div class="mid">${S.result.left.length?leftovers():chip('Settings','Restored')}</div>`+acts(btn('tobook','Done')));
    if(S.sub==='trouble')return draw(head(S.note.h)+notice(S.note.b)+acts(btn(S.note.redo,'Try again'),btn('other2','Choose another adapter','alt'),btn('tobook','Back','alt')));
    if(S.book)return draw(head(S.fresh?'Your settings are saved':'Settings backup',`${S.fresh?`The file is in your downloads folder. `:''}Made ${new Date(S.book.made).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}${S.book.radio.main?`, MAIN ${esc(S.book.radio.main)}`:''}. ${S.book.copy?'Includes a full copy of the settings memory and factory alignment.':''}`)+
      `<div class="mid" style="align-items:stretch"><div class="book"><div class="tabs" role="tablist">${[['menus','Menus'],['memories','Memories'],['keyer','Keyer']].map(([k,t])=>`<button role="tab" aria-selected="${S.tab===k}" data-tab="${k}">${t}</button>`).join('')}${S.tab==='menus'?`<label><input type="checkbox" id="only" ${S.only?'checked':''}>Only what I changed from factory</label>`:''}</div><div class="sheet" tabindex="0" aria-label="${S.tab}">${sheet()}</div></div></div>`+
      acts(btn('compare','Compare with the radio'),btn('savebook','Save the file','alt'),btn('csv','Save memories as a spreadsheet','alt'),btn('shut','Close','alt')));
    draw(head('Settings backup','Save every menu, memory, and keyer message to a file. Put them back after a reset, or if you change your mind.')+
      `<div class="mid"><div style="width:100%;max-width:900px">${S.note?`<div class="msg" role="alert" style="margin-bottom:16px">${esc(S.note)}</div>`:''}<div class="two"><button class="big" data-do="readnow"><b>Back up this radio</b><span>Radio on as usual, cable plugged in. Takes 1 to 5 minutes.</span></button><button class="big" data-do="openbook"><b>Open a backup</b><span>Look through it, compare it with the radio, or put it back.</span></button></div>${S.shelf.length?`<div class="list"><p class="small">Recent backups in this browser</p>${S.shelf.slice(0,4).map((b,k)=>`<button data-do="shelf" data-k="${k}">${new Date(b.made).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}: ${counts(b)}</button>`).join('')}</div>`:''}</div></div>`+acts(btn('leave','Back to updating','alt')))}
  ,hidden(){
    if(S.now)return draw(head(esc(S.now),'')+`<div class="mid testing">${wire('')}</div>`);
    if(S.sub==='align')return draw(head(S.doing||'Checking the alignment','Leave the radio on.')+bars(['align','Factory alignment'])+'<p class="small" id="left"></p>');
    if(S.sub==='trouble')return draw(head(S.note.h)+notice(S.note.b)+acts(btn('hread','Read the radio again'),btn('other3','Choose another adapter','alt'),btn('leave','Back','alt')));
    if(S.sub==='said')return draw(head(S.note.h,S.note.b)+'<div class="mid"></div>'+acts(btn('hread','Read the radio again'),btn('leave','Back','alt')));
    if(S.sub==='sure'){const[n,t,d]=RESTARTS.find(x=>x[0]===S.ask),safe=S.shelf.find(b=>b.copy);
      return draw(head(t+'?',d)+notice(safe?`<b>Your last full backup is from ${when(safe.made)}.</b>`:'<b>There is no full backup of this radio in this browser.</b> Make one first, so the settings and alignment can be put back.')+acts(btn('dorestart','Go ahead'),!safe&&btn('hub','Back up first','alt'),btn('hidden','Cancel','alt')))}
    if(S.sub==='align-diff'){const n=S.adiff.reduce((t,d)=>t+d[2],0);return draw(head(n?`${n} alignment ${n===1?'value differs':'values differ'}`:'The alignment already matches',n?`Compared with the backup from ${when(S.abook.made)}. The factory sets these for each radio, and they are not the same from one FTDX1200 to the next.`:`It is the same as in the backup from ${when(S.abook.made)}.`)+'<div class="mid"></div>'+
      (n?`<div style="display:grid;gap:18px"><label class="sure"><input type="checkbox" data-sure><span>This backup came from this same radio.</span></label>${acts(btn('aput','Put the alignment back','go','disabled data-needs-sure'),btn('hidden','Cancel','alt'))}</div>`:acts(btn('hidden','Back'))))}
    const h=S.hid;if(!h)return draw(head('Hidden settings','Yaesu left these out of the manual. Turn the radio on as usual, and the app will read how they are set.')+`<div class="mid">${wire('')}</div>`+acts(btn('hread','Read the radio'),btn('leave','Back','alt')));
    const w=S.want,rg=w.word&0x18,re=w.word&7,pw=w.word&0x60,ch=(w.word!==h.word)+SWITCHES.filter(([a])=>w.sw[a]!==h.sw[a]).length,first=S.first?.word;
    const opt=(n,v,on,t,d)=>`<label class="opt"><input type="radio" name="${n}" value="${v}" ${on?'checked':''}><span><b>${t}</b>${d?`<small>${d}</small>`:''}</span></label>`;
    draw(head('Hidden settings',h.live!==h.word?'The transmit settings have changed in memory. Turn the radio off and on to start using them.':'')+`<div class="mid" style="align-items:stretch"><div class="sheet" tabindex="0" id="hsheet"><form class="hid" onsubmit="return false">
      <fieldset><legend>Transmit range</legend>${RANGES.map(([v,t,d])=>opt('range',v,v===rg,t,d)).join('')}<p>This lifts the radio’s limit, not your license’s. A full reset sets it back to normal.</p></fieldset>
      <fieldset><legend>Region</legend><div class="cols">${REGIONS.map(([t,d],i)=>opt('region',i,i===re,t,d)).join('')}</div><p>The region also sets the 5 MHz memories, but only at the next full reset.</p></fieldset>
      <fieldset><legend>Power version</legend><div class="cols">${POWERS.map(([v,t])=>opt('power',v,v===pw,t)).join('')}</div><p>Yaesu built versions of this radio for different license classes. Choosing more power than yours was built for can damage it.</p></fieldset>
      <fieldset><legend>Switches</legend>${SWITCHES.map(([a,t,d],i)=>`<label class="opt"><input type="checkbox" name="sw" value="${a}" ${w.sw[a]?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>${i?'':'<div class="line"><button type="button" data-do="clock" data-k="local">Set the clock to local time</button><button type="button" data-do="clock" data-k="utc">Set the clock to UTC</button></div>'}`).join('')}</fieldset>
      <fieldset><legend>Restart the radio into</legend>${RESTARTS.map(([n,t,d])=>`<div class="act"><button type="button" data-do="restart1" data-k="${n}">${t}</button><small>${d}</small></div>`).join('')}</fieldset>
      <fieldset><legend>Factory alignment</legend><div class="act"><button type="button" data-do="acheck">Compare with a backup</button><small>Puts the alignment back from a full backup of this same radio.</small></div></fieldset></form></div></div>`+
      acts(btn('hwrite',ch?`Write ${plural(ch,'change')}`:'No changes yet','go',ch?'':'disabled'),first!==undefined&&(first^w.word)&0x7f&&btn('hfirst','Choose the original transmit settings','alt'),btn('leave','Back','alt')))}
};
const when=t=>new Date(t).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
const memo=v=>`${mhz(v)} ${MODES[v[15]]}`;
const leftovers=()=>`<div class="msg"><ul>${S.result.left.slice(0,14).map(x=>`<li>${esc(x)}</li>`).join('')}${S.result.left.length>14?`<li>and ${S.result.left.length-14} more, listed in the activity log</li>`:''}</ul></div>`;
function sheet(){const b=S.book;
  if(S.tab==='menus'){const r=pairs(b.menus).filter(([k,v])=>!S.only||v.trim()!==FACTORY[k-1]);return r.length?`<table><thead><tr><th>Menu</th><th>Value</th><th>Factory</th></tr></thead><tbody>${r.map(([k,v])=>`<tr><td class="w">${k} ${esc(MENUS[k-1])}</td><td>${esc(v)}</td><td>${esc(FACTORY[k-1])}</td></tr>`).join('')}</tbody></table>`:'<p>Every menu is at its factory value.</p>'}
  if(S.tab==='memories')return Object.keys(b.memories).length?`<table><thead><tr><th>Channel</th><th>MHz</th><th>Mode</th><th>Clarifier</th><th>Tone</th><th>Shift</th></tr></thead><tbody>${pairs(b.memories).map(([k,v])=>`<tr><td>${chan(+k)}</td><td>${mhz(v)}</td><td>${MODES[v[15]]}</td><td>${v[13]==='1'||v[14]==='1'?`${+v.slice(8,13)} Hz${v[13]==='1'?' RX':''}${v[14]==='1'?' TX':''}`:'Off'}</td><td>${['Off','On','Send only'][v[17]]||''}</td><td>${['None','+','−'][v[20]]||''}</td></tr>`).join('')}</tbody></table>`:'<p>No memories are stored.</p>';
  return`<table><thead><tr><th>Message</th><th>Text</th></tr></thead><tbody>${pairs(b.keyer).map(([k,v])=>`<tr><td>${k}</td><td class="w">${esc(v)||'Empty'}</td></tr>`).join('')}</tbody></table>`}
const bars=(...b)=>`<div class="mid"><ul class="stages">${b.map(([k,t])=>`<li><span>${t}</span><div class="bar"><i data-bar="${k}"></i></div></li>`).join('')}</ul></div><p class="small" id="awake" role="status"></p>`;
/* Fills the bars and works out the time left from how long the current one is taking. */
function ticker(){let cur='',t0=0,seen=[];const alias={keyer:'memories'};return(k,i,n)=>{
  k=alias[k]||k;if(k!==cur){for(const s of seen)setBar(s,1);cur=k;t0=performance.now();if(!seen.includes(k))seen.push(k)}
  setBar(k,n?i/n:0);const s=(performance.now()-t0)/1000,l=$('left');if(l&&s>4&&i>10)l.textContent='This part: '+span(s/i*(n-i))+' left'}}
const setBar=(k,x)=>{const e=view.querySelector(`[data-bar="${k}"]`);if(e)e.style.width=(x*100).toFixed(1)+'%'};
const span=s=>s>100?`about ${Math.round(s/60)} minutes`:s>50?'about a minute':`about ${Math.max(5,Math.ceil(s/5)*5)} seconds`;
function go(step,note='',sub=''){S.step=step;S.note=note;S.sub=sub;(screens[step]||screens.how)()}
function step(note='',sub=''){const q=now();S.step=q;S.note=note;S.sub=sub;(screens[q]&&!PART[q]?screens[q]:screens.how)()}
function next(good=''){S.good=good;S.qi++;S.note='';saveJob();step();if(now()==='backup'&&S.info)return doBackup();if(now()==='restore')return doRestore()}

/* ---------------------------------------------------------------- files */
async function openFile(b,name){
  if(S.step==='gate')return;
  try{const{got,bad}=await findFirmware(b,name);S.files=got;S.bad=[...new Set(bad)];
    for(const f of Object.values(got))log(`Firmware: ${f.name}, ${PART[f.part].name} ${f.version}, SHA-256 ${f.sha}${f.known?' (Yaesu’s original release)':' (not recognised)'}`);
    if(!S.practice&&Object.values(got).some(f=>f.known)){S.saved={...S.saved,...Object.fromEntries(Object.values(got).filter(f=>f.known).map(f=>[f.part,{raw:f.raw,name:f.name}]))};keep('files',S.saved)}
    go('file');
  }catch(e){log('File rejected: '+name+': '+e.message);S.files={};go('file',e instanceof Fault?e.message:'This file could not be read.')}
}
const reopen=async set=>{const got={};for(const p of PARTS)if(set?.[p])try{await findFirmware(set[p].raw,set[p].name,got)}catch(e){log(e.message)}return got};
const fileName=b=>`FTDX1200 ${b.practice?'practice ':''}settings ${b.made.slice(0,10)} ${new Date(b.made).toTimeString().slice(0,5).replace(':','')}.json`;
function download(text,name,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
const saveBook=b=>download(JSON.stringify(b),fileName(b),'application/json');

/* ---------------------------------------------------------------- the radio */
function portTrouble(e){
  log('Could not open the adapter: '+e.name+': '+e.message);
  if(S.via==='usb'&&'serial' in navigator){S.via='serial';return{h:'Android is using the adapter',b:'Press the button below and choose the adapter from the next list. The app will reach it a different way.'}}
  return{h:"The adapter won't open",b:PHONE?`<ul><li>Close other apps that use the adapter.</li><li>Unplug the adapter, plug it back in, and choose it again.</li></ul>`:LINUX?`<ul><li>If you haven't done this yet, run it once in a terminal, then log out and back in: <code>sudo usermod -aG dialout $USER</code></li><li>Close other programs that use the radio, such as WSJT-X or a logger.</li></ul>`:`<ul><li>Close other programs that use the radio, such as WSJT-X or a logger.</li><li>Unplug the adapter, plug it back in, and choose it again.</li></ul>`};
}
const GONE={h:'The adapter was disconnected',b:'Plug it back in, then choose it again.'};
const MUTE={h:"The radio didn't answer",skip:true,b:`<ul><li>Is the radio on, and showing its normal screen?</li><li>Is the cable in the CAT jack, and pushed in at both ends?</li><li>Is it a straight-through cable? A null modem cable won't work.</li><li>If your adapter shows up twice, try the other one. On an SCU-17, use the Enhanced port.</li></ul>`};
async function getPort(fresh){
  if(S.practice){S.port??=new PracticePort(()=>$('fail').checked);return true}
  if(S.port&&!fresh)return true;
  try{
    if(S.via==='usb'){const known=d=>USBIDS.some(u=>u.vendorId===d.vendorId),had=fresh?[]:(await navigator.usb.getDevices()).filter(known);S.port=new UsbPort(had.length===1?had[0]:await navigator.usb.requestDevice({filters:USBIDS}))}
    else{const had=fresh?[]:await navigator.serial.getPorts();S.port=had.length===1?had[0]:await navigator.serial.requestPort()}
    log(`Adapter: ${portName()}${S.via==='usb'?' over WebUSB':''}`);return true}
  catch(e){if(e.name!=='NotFoundError')log(e.name+': '+e.message);return false}
}
/* Finds the running radio, does something with it, and always lets go of the adapter. Returns a problem to show, or nothing. */
async function withRadio(fn){
  let i;if(S.practice)S.port.mode='on';
  try{i=await findRadio(S.port,S.baud)}catch(e){const gone=e instanceof Fault;S.port=null;return gone?GONE:portTrouble(e)}
  if(i?.other){S.port=null;return{h:'This is not an FTDX1200',b:`The radio says it is ${esc(i.other)}. This app is only for the FTDX1200. Nothing was changed.`}}
  if(!i)return MUTE;
  i.practice=S.practice;const{cat,...plain}=i;S.baud=i.baud;S.info=plain;
  try{await fn?.(i)}
  catch(e){log('Stopped: '+(e.kind||e.stack||e.message));if(e.kind==='gone'){S.port=null;return S.sub==='hold'?{h:'The adapter was disconnected',b:'<p><b>The radio may still be on. Look at it, and turn it off with its own power button if it is.</b></p>'}:GONE}
    return e.kind==='stuck'?{h:'The radio may still be transmitting',b:'<p>The app told it to stop but couldn’t confirm that it did. <b>Look at the radio. If it is still transmitting or turning a rotator, turn it off with its own power button.</b></p>'}:e.kind==='few'?{h:'The radio left too much out',b:'It answered, but the app couldn’t read enough of its menus to make a useful backup.'}:e.kind==='layout'?{h:'The menus don’t line up',b:'This backup came from a MAIN version with a different set of menus, so the app won’t copy them across. Open the backup to see your values and set them by hand.'}:e instanceof Fault?{h:'The radio stopped answering',b:'Check the cable at both ends, and make sure the radio is still on.'}:{h:'Something went wrong',b:'The activity log has the details.'}}
  finally{await cat.link.close()}
}
async function connect(fresh){
  if(!await getPort(fresh))return;
  S.now='Looking for the radio';S.info=undefined;go('radio');const n=await withRadio();S.now='';
  if(n){S.info=undefined;return go('radio',n)}
  S.plan=new Set(PARTS.filter(p=>S.files[p]&&S.info[p]&&S.files[p].version>S.info[p]));go('plan');
}
async function guard(fn){busy=true;awake.back=false;trap();await awake.set(true);try{return await fn()}finally{busy=false;touched=Date.now();catcher?.destroy();catcher=null;awake.check()}}
/* Keeps the screen on for as long as an update is under way, and takes the lock back if the browser drops it.
   If nothing is running and nobody has touched the page for ten minutes, it lets the screen go off. */
let touched=Date.now(),left=0,catcher=null;
const awake={want:false,lock:null,bad:false,back:false,timer:0,
  check(){return this.set(busy||(S.queue.length>0&&S.step!=='resume'&&!(now()==='check'&&S.sub==='end')&&Date.now()-touched<6e5))},
  again(ms){clearTimeout(this.timer);this.timer=setTimeout(()=>this.want&&this.set(true),ms)},
  async set(on){
    this.want=on;
    if(!on){clearTimeout(this.timer);const l=this.lock;this.lock=null;this.bad=this.back=false;try{await l?.release()}catch{}}
    else if(!this.lock&&!this.asking&&document.visibilityState==='visible'){
      this.asking=true;
      try{const l=await navigator.wakeLock.request('screen');this.lock=l;this.bad=false;l.addEventListener('release',()=>{if(this.lock===l){this.lock=null;if(this.want)this.again(300)}})}
      catch(e){if(!this.bad)log('The browser would not keep the screen on: '+e.name);this.bad=true;this.again(5000)}
      this.asking=false;if(!this.want)return this.set(false)}
    this.show()},
  show(){const e=$('awake');if(!e)return;
    const h=!this.want?'':this.back?'<b>Don’t press Back.</b> It was caught this time. The next press could close this page and cut the writing short. Tap here first if it might happen again.':
      PHONE?(this.bad?'<b>This phone won’t let the app keep the screen on.</b> Turning off battery saver may help. Until this message goes away, tap the screen now and then so it doesn’t lock.':this.lock?'The screen will stay on by itself.':'')+' Don’t press the phone’s power button or switch to another app.':
      this.bad?'<b>This computer won’t let the app keep it awake.</b> Make sure it won’t go to sleep before the update finishes.':'';
    if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}};
setInterval(()=>awake.want&&!busy&&awake.check(),30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(left&&busy)log(`You were away from this page for ${Math.round((Date.now()-left)/1000)} seconds during an update`);left=0;if(awake.want)awake.set(true)}else left=Date.now()});
/* A stray back swipe or back button during an update stays on this page. Chrome only lets a page do this once per tap,
   so the app says so when it happens. On a phone, a close watcher catches the press before the page history does. */
function trap(){
  if(!history.state?.rf)try{history.pushState({rf:1},'')}catch{}
  if(PHONE&&self.CloseWatcher&&!catcher)try{const w=catcher=new CloseWatcher();w.onclose=()=>{if(catcher===w){catcher=null;caught()}}}catch{}}
function caught(){if(!busy)return;awake.back=true;awake.show();trap()}
addEventListener('popstate',caught);
addEventListener('pointerdown',()=>{touched=Date.now();if(busy){awake.back=false;trap();awake.show()}else if(!awake.want)awake.check()},true);

/* ---------------------------------------------------------------- update steps */
async function doBackup(){
  if(!S.port)await getPort(true);let b;
  const n=S.port?await guard(async()=>{step('','work');const t=ticker();return withRadio(async i=>{b=await backup(i,t)})}):GONE;
  if(n)return step(n);
  S.backup=b;await openBackup(JSON.stringify(b),S.practice);await shelve(b);await saveJob();saveBook(b);step('','end');
}
async function write(){
  const p=now(),f=S.files[p],P=PART[p];if(!S.port&&!await getPort())return;
  let fault=null,trouble=null;
  await guard(async()=>{
    S.now='';S.step='write';S.note='';screens.write();if(S.practice)S.port.mode=p;
    const cells=$('grid').children,G=$('grid'),t0=performance.now();let ph='',t1=0,shown=0;await saveJob();
    const tick=(phase,x,s)=>{
      if(phase!==ph){if((phase==='erase'||phase==='send')&&!S.began){S.began=true;saveJob()}ph=phase;t1=performance.now();shown=0;G.className='grid'+(phase==='erase'?' wipe':phase==='burn'?' sent':'');if(phase==='burn')for(const c of cells)c.className='';
        $('phase').textContent={wait:p==='main'?'The app is calling the processor’s built-in loader. This can take half a minute.':'',erase:p==='main'?'From here until it finishes, the radio has no MAIN firmware.':'',write:p==='main'?'Each square is a group of blocks the processor has stored and confirmed.':'Each square is 1,024 bytes the radio has stored and confirmed.',send:'Step 1 of 2. Sending the file to the display.',burn:'Step 2 of 2. The display is replacing its firmware by itself.',check:'The processor is adding up everything it holds.'}[phase]??$('phase').textContent}
      const n=Math.floor(x*cells.length+1e-9),on=phase==='send'?'half':'on';if(phase!=='wait'&&phase!=='erase'){for(;shown<n;shown++)cells[shown].className=on;if(shown<cells.length&&x<1&&phase!=='save')cells[shown].className='at'}
      const pc=Math.floor(x*100)+'%';if($('pct').textContent!==pc&&phase!=='save'){$('pct').textContent=pc;document.title=pc+' · rfBurner'}
      const e=(performance.now()-t1)/1000,l=span(e/x*(1-x));
      $('left').textContent=phase==='wait'?'Looking for the radio':phase==='erase'?'Erasing the old firmware':phase==='save'?`Saving. Leave the radio on for ${s} more second${s===1?'':'s'}.`:phase==='check'?'Checking':x>.03&&e>3?l[0].toUpperCase()+l.slice(1)+' left':phase==='send'?'Sending':'Writing';
    };
    try{await{main:writeMain,dsp:writeDsp,tft:writeTft}[p](S.port,S.practice&&p==='tft'?{...f,data:f.data.subarray(0,246*900)}:f,tick);
      log(`${P.name}: finished in ${Math.round((performance.now()-t0)/1000)} seconds`);S.written[p]=f.version;if(S.practice){S.port.v[p]=f.version;S.port.mode='on';if(p==='main')S.port.reset()}}
    catch(e){if(!(e instanceof Fault)){trouble=portTrouble(e);S.port=null}else fault=e}
  });
  if(trouble){S.step='trouble';return draw(head(trouble.h)+notice(trouble.b)+acts(btn('write','Try again')))}
  if(!fault)return next(`${P.name} ${esc(f.version)} is written.`);
  if(fault.kind==='silent'){log(`${P.name}: no answer in update mode. Nothing was written`);return step('silent')}
  log(`${P.name}: stopped at ${Math.floor((fault.at||0)*100)}%: ${fault.kind||fault.message}`);S.fault=fault;if(fault.kind==='gone')S.port=null;S.step='fault';screens.fault();
}
async function didReset(force){
  if(!S.port&&!await getPort(true))return;
  S.now='Looking for the radio';step();S.baud=4800;let still=false;
  const n=await withRadio(async i=>{const b=S.backup;if(!b||force)return;const mine=pairs(b.menus).filter(([k,v])=>v.trim()!==FACTORY[k-1]&&![39,40,41].includes(+k)).slice(0,12);let kept=0;for(const[k,v]of mine)if(await i.cat.menu(+k)===v)kept++;still=mine.length>1&&kept===mine.length});S.now='';
  if(n)return step({...n,h:n===MUTE?'The radio didn’t answer':n.h,b:n===MUTE?'If it isn’t on, do these steps again. If it is on, check the cable at both ends.':n.b});
  if(S.info.main&&S.info.main!==S.files.main.version)return step({h:'The radio reports a different version',b:`It says MAIN ${esc(S.info.main)}, but ${esc(S.files.main.version)} was written. Switch the power supply off and on, and do these steps again.`});
  if(still)return step({h:'The reset didn’t happen',b:'The radio still has your old settings. Yaesu requires a full reset after a MAIN update, so do these steps again.',go:true});
  log('Full reset done');return next();
}
async function doRestore(){
  if(!S.port&&!await getPort(true))return step(GONE);
  const n=await guard(async()=>{step('','work');const t=ticker();return withRadio(async i=>{const d=await compare(i.cat,S.backup,(k,m)=>t('compare',k,m));S.exact=await exactCheck(i,S.backup);if(S.exact==='yes')step('','work');log('Exact copy possible: '+S.exact);S.result=await restore(i,S.backup,d,S.exact==='yes',t)})});
  if(n)return step(n);S.result.left.forEach(x=>log('Not restored: '+x));step('','end');
}
async function finalCheck(){
  if(!S.port&&!await getPort(true))return;
  S.now='Checking the radio';step();
  const n=await withRadio(async i=>{if(!S.result)return;const d=await compare(i.cat,S.backup,()=>{});S.result.left=[...d.menus.map(([k,v])=>`Menu ${three(k)} ${MENUS[k-1]}: ${v}`),...d.memories.map(([k,v])=>`Memory ${chan(k)}: ${memo(v)}`),...d.keyer.map(([k])=>`Keyer message ${k}`),...d.odd.map(([k,v])=>`Menu ${three(k)} ${MENUS[k-1]}: ${v}`)];S.result.left.forEach(x=>log('Different from the backup: '+x))});S.now='';
  if(n)return step({...n,h:n===MUTE?'The radio didn’t answer':n.h});
  if(Object.entries(S.written).every(([p,v])=>S.info[p]===v))await forget('job');
  step('','end');
}

/* ---------------------------------------------------------------- settings tool */
async function book(work,redo,sub,after){
  if(!S.port&&!await getPort())return;S.now='Looking for the radio';go('settings');
  const n=await guard(()=>withRadio(async i=>{S.now='';go('settings','',sub);await work(i,ticker())}));S.now='';
  if(n)return go('settings',{...n,redo},'trouble');await after?.();
}
const tools={
  readnow(){let b;return book(async(i,t)=>{b=await backup(i,t)},'readnow','read',async()=>{S.book=b;S.fresh=true;S.tab='menus';await shelve(b);saveBook(b);go('settings')})},
  compare(){return book(async(i,t)=>{S.diff=await compare(i.cat,S.book,(k,m)=>t('compare',k,m));S.exact=await exactCheck(i,S.book)},'compare','compare',()=>go('settings','','diff'))},
  put(){S.useExact=!!$('exact')?.checked;return book(async(i,t)=>{S.result=await restore(i,S.book,S.diff,S.useExact,t)},'compare','put',()=>{S.result.left.forEach(x=>log('Not restored: '+x));go('settings','','done')})},
  openbook(){$('pickbook').value='';$('pickbook').onpicked=async t=>{try{S.book=await openBackup(t,S.practice);S.fresh=false;S.tab='menus';go('settings')}catch(e){go('settings',e instanceof Fault?e.message:'This file could not be read.')}};$('pickbook').click()},
  shelf(b){S.book=S.shelf[b.dataset.k];S.fresh=false;S.tab='menus';go('settings')},
  savebook(){saveBook(S.step==='settings'?S.book:S.backup)},csv(){download(memoriesCsv(S.book),fileName(S.book).replace('settings','memories').replace('.json','.csv'),'text/csv')},
  shut(){S.book=null;go('settings')},tobook(){go('settings')},other2(){S.port=null;return getPort(true).then(()=>go('settings'))},
  leave(){if(S.step==='power'&&S.from){const f=S.from;S.from='';return go(f)}const b=S.back||'file';S.back=null;b==='queue'?step(S.held?.note,S.held?.sub):go(b)},
  hub(){openHub()}
};
/* ---------------------------------------------------------------- hidden settings */
async function hid(work,after,title='Looking for the radio'){
  if(!S.port&&!await getPort())return;S.now=title;go('hidden');let odd='';
  const n=await guard(()=>withRadio(async i=>{try{await work(i)}catch(e){if(['old','moved','kept'].includes(e.kind))odd=e.kind;else throw e}}));S.now='';
  if(odd){S.hid=null;return go('hidden',{old:{h:'These need MAIN 01-14',b:`This radio ${S.info?.main?`has MAIN ${esc(S.info.main)}`:'didn’t say which MAIN it has'}. The hidden settings were only checked on 01-14, so the app won’t touch them on other versions.`},moved:{h:'The radio changed in the meantime',b:'Its settings are not what they were when the app read them. Nothing was written.'},kept:{h:'The radio didn’t keep a change',b:'The app wrote a setting, but the radio read back something else. Read the radio again to see how it is set now.'}}[odd],'trouble')}
  if(n)return go('hidden',n,'trouble');await after?.();
}
const reread=async i=>{S.hid=await readHidden(i);S.want={word:S.hid.word,sw:{...S.hid.sw}};
  const k='first-'+S.hid.id;S.first=S.practice?S.first||{word:S.hid.word}:null;if(!S.practice){if(!memo_(k))memo_(k,JSON.stringify({word:S.hid.word,when:Date.now()}));try{S.first=JSON.parse(memo_(k))}catch{}}};
const radioDo=n=>withRadio(i=>restart(i,n));
Object.assign(tools,{
  hidden(){go('hidden')},hread(){return hid(reread,()=>go('hidden'))},other3(){S.port=null;return getPort(true).then(ok=>ok&&tools.hread())},
  hwrite(){return hid(async i=>{await writeHidden(i,S.hid,S.want);await reread(i)},()=>go('hidden',{h:'Written and read back',b:S.hid.live!==S.hid.word?'Turn the radio off with its POWER key, then on again. The new transmit settings start then.':'The radio is already using it.'},'said'),'Writing')},
  hfirst(){S.want.word=S.hid.word&~0x7f|S.first.word&0x7f;go('hidden')},
  clock(b){const utc=b.dataset.k==='utc';return hid(i=>setClock(i,b.dataset.k),()=>go('hidden',{h:'The clock is set',b:`It now shows ${utc?'UTC':'local time'}. Turn on “Clock on the display” to see it.`},'said'),'Setting the clock')},
  restart1(b){S.ask=+b.dataset.k;return RESTARTS.find(x=>x[0]===S.ask)[3]?go('hidden','','sure'):tools.dorestart()},
  dorestart(){const n=S.ask,t=RESTARTS.find(x=>x[0]===n);return hid(i=>restart(i,n),()=>{S.hid=null;go('hidden',{h:t[1],b:{5:'The radio should be restarting and showing its versions.',4:'The radio should be restarting into its display test. Turn it off with POWER when you are done.',6:'The radio should now be waiting for DSP firmware, with only the left MEM light on, in green. Go back and write it, or turn the radio off to leave.',7:'The radio should now be waiting for TFT firmware, with only the right VFO-A light on, in red. Go back and write it, or turn the radio off to leave.',1:'The radio should be restarting with factory settings.',2:'The radio should be restarting with factory settings and its original region.',0:'The radio should be restarting in alignment mode. Turn it off with POWER to leave.'}[n]},'said')},'Restarting the radio')},
  acheck(){const b=S.shelf.filter(b=>b.copy&&!!b.practice===S.practice);return b.length?tools.awith(b[0]):tools.afile()},
  afile(){$('pickbook').value='';$('pickbook').onpicked=async t=>{let b;try{b=await openBackup(t,S.practice);if(!b.copy)throw new Fault('This backup has no full copy of the settings memory, so it has no alignment in it.')}catch(e){return go('hidden',{h:'That file can’t be used',b:esc(e instanceof Fault?e.message:'This file could not be read.')},'trouble')}return tools.awith(b)};$('pickbook').click()},
  awith(b){S.abook=b;S.doing='';return hid(async i=>{if(i.main!=='01-14'&&!S.practice)throw new Fault('old');S.now='';go('hidden','','align');S.adiff=await compareAlign(i.cat,b,ticker())},()=>go('hidden','','align-diff'))},
  aput(){return hid(async i=>{S.now='';S.doing='Putting the alignment back';go('hidden','','align');await restoreAlign(i.cat,S.adiff,ticker())},()=>go('hidden',{h:'The alignment is back',b:'Each value was read back from the radio. Turn it off with its POWER key, then on again.'},'said'))}
});
function openHidden(){if(busy||S.now)return;if(!TOOLS.includes(S.step))holdPlace();S.hid=null;go('hidden')}
const holdPlace=()=>{S.back=S.queue.length&&!['file','radio','plan'].includes(S.step)?'queue':S.step;S.held={note:S.step==='fault'?'':S.note,sub:S.sub};if(S.back==='fault')S.back='queue'};
function openHub(){if(busy||S.now)return;if(!TOOLS.includes(S.step))holdPlace();S.book=null;go('settings')}

/* ---------------------------------------------------------------- menu settings */
/* The definitions in use: the ones the user opened, if they are for this MAIN version or for any, or else Yaesu's. */
const defs=()=>{const d=S.mdefs,v=S.info?.main;return d&&(!d.main.length||!v||d.main.includes(v))?d:STOCK};
const sure=()=>defs()!==STOCK||S.info?.main==='01-14';
/* Settings are kept by key: a menu number, or the id of a front panel control. */
const D=k=>isPanel(k)?panelDef(k,S.menus):defs().menus[three(k)];
/* A definition, if it can be relied on for the value the radio gave. The menus marked "moved" had other values before 01-14. */
const defOf=k=>{const m=D(k);return isPanel(k)?m:m&&!(m.moved&&!sure())&&meaning(m,S.menus[k])!==null?m:null};
const code=k=>isPanel(k)?'':three(k)+' ';
const nameOf=k=>{const m=D(k);return isPanel(k)?`${m.g}: ${m.n}`:m?`${m.group}: ${m.name}`:'Not described'};
const told=(k,v)=>{const m=defOf(k),t=m&&meaning(m,v);return t===null||t===undefined||!m?v:t};
const same=(m,a,b)=>a===b||(m?.signed&&/^[+-]0+$/.test(a)&&/^[+-]0+$/.test(b))||(!!m?.msg&&(m.fe?a.trimEnd()===b.trimEnd():plain(a)===plain(b)));
const changes=()=>[...PANEL.map(p=>p.id),...Object.keys(S.menus).filter(k=>!isPanel(k))].filter(k=>S.mset[k]!==undefined).map(k=>[isPanel(k)?k:+k,S.menus[k],S.mset[k]]);
const inModes=s=>listed([...s].map(c=>MODES[c]),'or');
/* Why a control can't be used right now, if it can't. */
const idle=k=>{const m=isPanel(k)&&PAN[k].modes,now=S.menus.MD0;return m&&now&&!m.includes(now)?`Only in ${inModes(m)}. The radio is in ${MODES[now]||'another mode'}`:''};
const there=p=>p.does||p.hold||Object.hasOwn(S.menus,p.id),air=p=>p.g==='Transmits';
const keysNow=()=>[...(S.mtx?[...PANEL.filter(air),...PANEL.filter(p=>!air(p))]:PANEL.filter(p=>!p.tx)).filter(there).map(p=>p.id),...Object.keys(S.menus).filter(k=>!isPanel(k))];
function field(k){
  const m=S.mraw&&!isPanel(k)?null:defOf(k),v=S.mset[k]??S.menus[k],a=`data-menu="${k}" aria-label="${code(k)}${esc(nameOf(k))}"`;
  if(isPanel(k)&&idle(k))return`<small>${esc(idle(k))}</small>`;
  if(m?.clock){const d=new Date();return`<small class="read">${esc(clockText(v))} when last read</small><button type="button" class="act" data-do="mclock" data-k="local">Set to local time</button><button type="button" class="act" data-do="mclock" data-k="utc">Set to UTC</button><div class="pair"><input type="time" id="aDT" step="1" aria-label="Time to set" value="${two(d.getHours())}:${two(d.getMinutes())}:00"><button type="button" class="act" data-do="mclock" data-k="typed">Set</button></div>`}
  if(m?.does||m?.hold){const e=Object.entries(m.does||{});return Object.entries(m.hold||{}).map(([c,t])=>`<button type="button" class="act" data-do="mask" data-k="${k}" data-c="${esc(c)}">${esc(t)}</button>`).join('')+
    (e.length===1?`<button type="button" class="act" data-do="mask" data-k="${k}" data-c="${esc(e[0][0])}">${esc(e[0][1])}</button>`:e.length?`<div class="pair"><select id="a${k}" aria-label="${esc(nameOf(k))}">${e.map(([c,t])=>`<option value="${esc(c)}">${esc(t)}</option>`).join('')}</select><button type="button" class="act" data-do="mask" data-k="${k}">${m.tx?'Send':'Do it'}</button></div>`:'')}
  if(m?.list)return`<select ${a}>${Object.entries(m.list).sort((x,y)=>isPanel(k)?0:x[0]-y[0]||0).map(([c,t])=>`<option value="${esc(c)}" ${c===v?'selected':''}>${esc(t)}</option>`).join('')}${Object.hasOwn(m.list,v)?'':`<option value="${esc(v)}" selected>${esc(v)}</option>`}</select>`;
  if(m?.range&&(isPanel(k)||/^[+-]?\d+$/.test(v))){const x=m.scale||1;return`<input type="number" ${a} min="${m.range[0]*x}" max="${m.range[1]*x}" step="${m.range[2]*x}" value="${/^[+-]?\d+$/.test(v)?v*x:''}" required><small>${m.range[0]*x} to ${m.range[1]*x}${m.unit?' '+esc(m.unit):''}${m.range[2]*x>1?`, in steps of ${m.range[2]*x}`:''}</small>`}
  if(m?.msg)return`<input type="text" ${a} maxlength="50" value="${esc(v.trimEnd())}" spellcheck="false" autocomplete="off">`;
  if(m?.text)return`<input type="text" ${a} maxlength="${m.text}" value="${esc(v.trimEnd())}" spellcheck="false" autocomplete="off">`;
  return`<input type="text" class="raw" ${a} maxlength="16" value="${esc(v)}" spellcheck="false" autocomplete="off"><small>Raw value${v.length?`, ${plural(S.menus[k].length,'character')}`:''}${defOf(k)&&meaning(D(k),v)!==null?`: ${esc(told(k,v))}`:''}</small>`;
}
const menuRow=k=>{const p=isPanel(k),m=defOf(k),q=D(k),d=p?undefined:m?.default,v=S.mset[k]??S.menus[k],ch=S.mset[k]!==undefined,sub=[p?(air(q)?'':q.g):q?.group,m?.note].filter(Boolean).map(esc).join('. ');
  return`<tr id="m${k}" class="${ch?'ch':''}"><td class="w"><b>${code(k)}${esc(p?q.n:q?.name||'Not described')}${m?.can?' <i class="air can">Can transmit</i>':m?.tx?' <i class="air">Transmits</i>':''}</b><small>${sub}</small></td><td class="f">${field(k)}</td><td>${ch?`<button type="button" data-do="mundo" data-k="${k}">Keep ${esc(told(k,S.menus[k]))}</button>`:d!==undefined&&!same(m,v,d)?`<button type="button" data-do="mfact" data-k="${k}">Factory: ${esc(told(k,d))}</button>`:d!==undefined?'<small>Factory value</small>':''}</td></tr>`};
function menuRows(){
  const words=S.mfind.toLowerCase().split(/\s+/).filter(Boolean);
  const fits=k=>{const p=isPanel(k),m=defOf(k),q=D(k);
    if(S.mgroup&&(p?'p:'+q.g:q?.group||'Not described')!==S.mgroup)return false;
    if(S.monly&&S.mset[k]===undefined&&(p||!m||m.default===undefined||same(m,S.menus[k],m.default)))return false;
    const v=S.mset[k]??S.menus[k],t=`${code(k)}${nameOf(k)} ${v===undefined?'':told(k,v)} ${m?.note||''} ${q?.find||''} ${q?.does?Object.values(q.does).join(' '):''} ${q?.tx||q?.can?'transmits':''}`.toLowerCase();return words.every(w=>t.includes(w))},r=keysNow().filter(fits);
  /* Say so when a search or group would have found something that the switch is hiding. */
  const kept=S.mtx||!(words.length||S.mgroup)?0:PANEL.filter(p=>p.tx&&there(p)&&fits(p.id)).length,more=kept?`<p class="kept">${kept===1?'1 control that transmits is':kept+' controls that transmit are'} hidden here. Turn on “Show controls that transmit” to see ${kept===1?'it':'them'}.</p>`:'';
  return more+(r.length?`<table class="menus"><thead><tr><th>Name</th><th>Setting</th><th></th></tr></thead><tbody>${r.map(menuRow).join('')}</tbody></table>`:more?'':'<p class="kept">Nothing matches.</p>')}
function menuButton(){const b=view.querySelector('[data-do=mreview]'),n=Object.keys(S.mset).length;if(!b)return;const bad=view.querySelector('.menus :invalid');b.disabled=!n||!!bad;b.textContent=bad?'Fix the marked value first':n?`Look over ${plural(n,'change')}`:'No changes yet'}
function setMenuTo(k,v){const m=defOf(k);if(same(m,v,S.menus[k]))delete S.mset[k];else S.mset[k]=v;const r=$('m'+k);if(r)r.outerHTML=menuRow(k);menuButton()}
screens.menus=function(){
  if(S.now)return draw(head(esc(S.now),'')+`<div class="mid testing">${wire('')}</div>`);
  if(S.sub==='read')return draw(head('Reading the settings','Nothing on the radio is changed. Leave it on.')+bars(['menus','Menus'],['panel','Front panel'])+'<p class="small" id="left"></p>');
  if(S.sub==='write')return draw(head('Changing the settings','Leave the radio on.')+bars(['write','Changes'],['panel','Reading the front panel again']));
  if(S.sub==='act')return draw(head(esc(S.act.t),'Leave the radio on.')+bars(['panel','Reading the front panel again']));
  if(S.sub==='trouble')return draw(head(S.note.h)+notice(S.note.b)+acts(btn('mread','Read the radio'),btn('mwake','Turn the radio on','alt'),btn('other4','Choose another adapter','alt'),S.menus&&btn('menus','Back to the list','alt'),btn('leave','Back','alt')));
  if(S.sub==='ask'){const p=PAN[S.act.k],h=S.act.hold;return draw(head(`${esc(S.act.t)}?`,p.tx?'This puts you on the air, on the frequency the radio is set to now.':'')+notice(`<p>${p.tx?'Connect an antenna or a dummy load first, and make sure you may transmit on this frequency. ':''}${esc(S.act.warn||(p.note?p.note+'.':''))}</p>${h?`<p>It stops when you press Stop, or after ${p.limit} seconds. If this app or the cable stops working in the meantime, turn the radio off with its own power button.</p>`:''}`)+acts(btn('mgo',p.tx?(h?'Transmit now':'Send now'):'Do it','go'),btn('menus','Back to the list','alt')))}
  if(S.sub==='hold')return draw(head(S.act.rf?'Transmitting':esc(S.act.t),`<span id="holdleft">Stops by itself in ${PAN[S.act.k].limit} seconds.</span>`)+`<div class="mid"></div>`+acts(btn('mstop','Stop','go stop')));
  if(S.sub==='review'){const c=changes(),on=c.filter(([k,,v])=>(k==='BI'||k==='VX')&&v==='1').map(x=>PAN[x[0]].n);return draw(head(`Write ${plural(c.length,'change')}?`,'Each one is read back from the radio afterwards.')+
    `<div class="mid" style="align-items:stretch"><div class="sheet" tabindex="0" aria-label="Changes"><table><thead><tr><th>Name</th><th>Now</th><th>New</th></tr></thead><tbody>${c.map(([k,a,b])=>`<tr><td class="w">${code(k)}${esc(nameOf(k))}</td><td>${esc(told(k,a))}</td><td><b>${esc(told(k,b))}</b></td></tr>`).join('')}</tbody></table></div></div>`+
    `<div style="display:grid;gap:14px">${on.length?`<p class="small">${on.join(' and ')} will be on, so ${on.includes('VOX')?'sound at the mic':''}${on.length>1?' or ':''}${on.includes('Break-in')?'a key press':''} will transmit.</p>`:''}${c.some(x=>LAST.includes(x[0]))?'<p class="small">Menus 039 to 041 control this cable connection. They are written last. If the app can’t reach the radio afterwards, set them back on the radio by hand.</p>':''}${acts(btn('mwrite','Write to the radio'),btn('menus','Back to the list','alt'))}</div>`)}
  if(S.sub==='done'){const{did,left,forgets}=S.mdone,f=forgets.length?`<p>The radio will forget ${forgets.length===1?'menu '+three(forgets[0]):'menus '+forgets.map(three).join(', ')} when it is turned off. To make it remember, change any menu on the radio itself before turning it off.</p>`:'';
    return draw(head(left.length?(did.length?'Some changes were not accepted':'The radio refused the change'):`${plural(did.length,'change')} written`,left.length?'The radio kept its old value for these:':'Each one was read back from the radio.')+`<div class="mid">${left.length||f?`<div class="msg">${left.length?`<ul>${left.slice(0,14).map(([k,a,b])=>`<li>${code(k)}${esc(nameOf(k))}: ${esc(told(k,b))}. It is still ${esc(told(k,S.menus[k]??a))}.</li>`).join('')}${left.length>14?`<li>and ${left.length-14} more, listed in the activity log</li>`:''}</ul>`:''}${f}</div>`:chip('Settings','Written')}</div>`+acts(btn('menus','Back to the list'),did.length&&btn('mback',`Undo ${did.length===1?'this change':'these changes'}`,'alt'),btn('leave','Done','alt')))}
  const d=S.mdefs,use=defs();
  if(!S.menus)return draw(head('Radio settings','Change the menus and the front panel controls from here. The app reads how the radio is set. If it is off, the app can turn it on, as long as its power supply is on.')+`<div class="mid"><div style="display:grid;gap:18px;width:100%;max-width:760px">${S.note?`<div class="msg" role="alert">${esc(S.note)}</div>`:''}${wire('')}${d?`<p class="small">Using the menu definitions “${esc(d.name)}”${d.main.length?` for MAIN ${esc(d.main.join(', '))}`:''}. <button class="link" data-do="mforget">Stop using them</button></p>`:''}</div></div>`+acts(btn('mread','Read the radio'),btn('mwake','Turn the radio on','alt'),btn('mdefs','Open menu definitions','alt'),btn('leave','Back','alt')));
  const all=Object.keys(S.menus).filter(k=>!isPanel(k)),odd=all.filter(k=>!defOf(k)).length,groups=[...new Set(all.map(k=>use.menus[three(k)]?.group||'Not described'))],pg=[...new Set(S.mtx?['Transmits',...PANEL.map(p=>p.g)]:PANEL.filter(p=>!p.tx).map(p=>p.g))],v=S.info?.main,opt=(x,t)=>`<option value="${esc(x)}" ${x===S.mgroup?'selected':''}>${esc(t)}</option>`;
  const say=[S.note&&esc(S.note),d&&use===STOCK&&`Your definitions “${esc(d.name)}” are for MAIN ${esc(d.main.join(', '))}, so they are not being used.`,use!==STOCK&&`Using the menu definitions “${esc(d.name)}”.`,!sure()&&`These names and values were checked on MAIN 01-14. This radio ${v?`has ${esc(v)}`:'didn’t say which version it has'}, so some could be wrong.`,odd&&!S.mraw&&`${plural(odd,'menu')} can’t be matched to a known meaning, so ${odd===1?'it shows a raw value':'they show raw values'}.`].filter(Boolean).join(' ');
  draw(head('Radio settings',say)+`<div class="mid" style="align-items:stretch"><div class="book"><div class="tabs filter"><input type="search" id="mfind" placeholder="Search" aria-label="Search the settings" value="${esc(S.mfind)}"><select id="mgroup" aria-label="Group"><option value="">All groups</option><optgroup label="Front panel">${pg.map(g=>opt('p:'+g,g)).join('')}</optgroup><optgroup label="Menus">${groups.map(g=>opt(g,g)).join('')}</optgroup></select><div class="checks"><label><input type="checkbox" id="monly" ${S.monly?'checked':''}>Only what is not at factory</label><label><input type="checkbox" id="mraw" ${S.mraw?'checked':''}>Raw values</label><label><input type="checkbox" role="switch" id="mtx" ${S.mtx?'checked':''}>Show controls that transmit</label></div></div><div class="sheet" tabindex="0" id="msheet" aria-label="Settings">${menuRows()}</div></div></div>`+
    acts(btn('mreview','No changes yet','go','disabled'),btn('mread','Read again','alt'),d?btn('mforget','Stop using these definitions','alt'):btn('mdefs','Open menu definitions','alt'),btn('leave','Back','alt')));menuButton()};
/* The front panel is read again after anything is sent, because one control can change what others say. */
async function freshPanel(i,t){const p=await readPanel(i,t);return()=>{for(const k of Object.keys(S.menus))if(isPanel(k))delete S.menus[k];Object.assign(S.menus,p);for(const k of Object.keys(S.mset))if(isPanel(k)&&(S.menus[k]===undefined||same(PAN[k],S.mset[k],S.menus[k])))delete S.mset[k]}}
async function menuWork(sub,work,after){
  if(!S.port&&!await getPort())return;S.now='Looking for the radio';go('menus');
  const n=await guard(()=>withRadio(async i=>{S.now='';go('menus','',sub);i.cat.panel=true;i.cat.tx=S.mtx===true;await work(i,ticker())}));S.now='';
  if(n)return go('menus',{...n,b:n.b+(sub==='write'||sub==='act'?'<p>Some changes may already be written. Read the radio to see how it is set now.</p>':'')},'trouble');await after?.();
}
Object.assign(tools,{
  menus(){go('menus')},other4(){S.port=null;return getPort(true).then(ok=>ok&&tools.mread())},
  mread(){let m;return menuWork('read',async(i,t)=>{m=await readMenus(i,defs(),t);Object.assign(m,await readPanel(i,t))},()=>{const n=Object.keys(S.mset).length;S.menus=m;S.mset={};go('menus',n?'The list was read again, so your unwritten changes are gone.':'')})},
  mreview(){return go('menus','','review')},mundo(b){const k=b.dataset.k;setMenuTo(k,S.menus[k]);view.querySelector(`[data-menu="${k}"]`)?.focus()},
  mfact(b){const k=b.dataset.k;setMenuTo(k,defOf(k).default);view.querySelector(`[data-menu="${k}"]`)?.focus()},
  /* Menus first, then the front panel, then the menus that can end the conversation. */
  mwrite(){const c=changes(),r={did:[],left:[],forgets:[]};let fresh;const add=x=>{for(const k in r)r[k].push(...x[k]||[])};
    return menuWork('write',async(i,t)=>{let n=0;const tick=()=>t('write',n++,c.length),a=c.filter(x=>!isPanel(x[0])&&!LAST.includes(x[0])),p=c.filter(x=>isPanel(x[0])),z=c.filter(x=>LAST.includes(x[0]));
      if(a.length)add(await writeMenus(i,a,defs()===STOCK,tick));if(p.length)add(await writePanel(i,p,tick));if(!z.length||p.length)fresh=await freshPanel(i,t);if(z.length)add(await writeMenus(i,z,defs()===STOCK,tick))},
      ()=>{for(const[k,,v]of r.did)if(!isPanel(k))S.menus[k]=v;S.mset={};fresh?.();S.mdone=r;go('menus','','done')})},
  mback(){S.mset=Object.fromEntries(S.mdone.did.filter(([k,a])=>a!==null&&!(PAN[k]?.tx&&a==='1'&&!S.mtx)).map(([k,a])=>[k,a]));go('menus','','review')},
  /* A button: what can transmit, and what can't be taken back, is asked about first. */
  mask(b){const k=b.dataset.k,p=PAN[k],c=b.dataset.c||$('a'+k).value,t=p.does?.[c]||p.hold?.[c],stops=/^(PB00|RO0|LM00)$/.test(c);
    const warn={AM:'This replaces what is in the selected memory channel.',QI:'This adds the current frequency to quick memory, and the oldest one drops off.',PS0:'You can turn it on again from this app while its power supply is on.'}[c]||(/^LM0[1-5]$/.test(c)?'This replaces the message recorded there.':'');
    if(p.tx&&!S.mtx)return;S.act={k,c,t:p.hold?.[c]?(p.tx?`Transmit ${k==='MX'?'with MOX':'by CAT'}`:t):t,warn,hold:!!p.hold?.[c],rf:!!p.tx};
    return!stops&&(p.tx||warn||p.hold?.[c])?go('menus','','ask'):tools.mgo()},
  mgo(){const x=S.act,p=PAN[x.k];let fresh,said='';if(p.tx&&!S.mtx)return go('menus');x.stop=false;
    return menuWork(x.hold?'hold':'act',async(i,t)=>{
      if(x.hold){const w=await holdOn(i,p,x.c,()=>x.stop,s=>{const e=$('holdleft');if(e)e.textContent=`Stops by itself in ${s} second${s===1?'':'s'}.`});said=w==='refused'?`The radio refused: ${x.t}.`:w==='quiet'?'The radio stopped answering for a moment, so the app stopped. It is off now.':`${x.t}: stopped.`;go('menus','','act')}
      else{const ok=await tell(i.cat,x.c);log(`${p.g}: ${x.t}: ${ok?'sent':'refused'}`);said=ok?`Sent: ${x.t}.`:`The radio refused: ${x.t}.${p.note?` ${p.note}.`:''}`;if(!ok)await i.cat.sync();if(ok&&x.c==='PS0'){x.dark=true;return}await sleep(300)}
      if(x.rf&&!x.hold)return;                          // leave the line quiet while it is on the air
      fresh=await freshPanel(i,t)},()=>{if(x.dark){S.menus=null;S.mset={};return go('menus','The radio is off.')}fresh?.();go('menus',said)})},
  mclock(b){
    const k=b.dataset.k;let to=k,said,fresh;if(k==='typed'){const v=$('aDT').value.replace(/\D/g,'');if(!/^(\d{4}|\d{6})$/.test(v))return $('aDT').focus();to=v.padEnd(6,'0')}
    S.act={k:'DT',t:'Setting the clock'};return menuWork('act',async(i,t)=>{try{said=await setClock(i,to)}catch(e){if(e.kind!=='old'&&e.kind!=='kept')throw e;log('Clock: '+(e.kind==='old'?'refused':'the radio kept another time'))}fresh=await freshPanel(i,t)},()=>{fresh?.();go('menus',!said?'The radio didn’t take the new time.':`The clock is set${k==='utc'?' to UTC':k==='local'?' to local time':''}. The radio said ${clockText(said)}.`)})},
  async mwake(){
    if(!S.port&&!await getPort())return;S.now='Turning the radio on';go('menus');const n=await turnOn();S.now='';
    if(n)return go('menus',n,'trouble');S.menus=null;S.mset={};go('menus','The radio is on.')},
  mdefs(){$('pickbook').value='';$('pickbook').onpicked=async t=>{try{const d=openDefs(t);S.mdefs=d;S.mset={};await keep('menus',t);log(`Menu definitions: ${d.name}, ${Object.keys(d.menus).length} menus`);go('menus')}catch(e){go('menus',e instanceof Fault?e.message:'This file could not be read.')}};$('pickbook').click()},
  async mforget(){S.mdefs=null;S.mset={};await forget('menus');log('Back to the built-in menu definitions');go('menus')}
});
/* Stop has to work while everything else is busy. */
view.addEventListener('pointerdown',e=>{if(e.target.closest('[data-do=mstop]')&&S.act)S.act.stop=true});view.addEventListener('keydown',e=>{if(['menus','sweep'].includes(S.step)&&S.sub==='hold'&&['Escape','Enter',' '].includes(e.key)){e.preventDefault();S.act.stop=true}});
addEventListener('pagehide',()=>{if(S.sub==='hold'&&S.act)S.act.stop=true});document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.sub==='hold'&&S.act)S.act.stop=true});
/* ---------------------------------------------------------------- power */
/* Turns the radio on and does nothing else. Returns what went wrong, if anything. */
async function turnOn(){
  let r,bad;await guard(async()=>{try{r=await wakeRadio(S.port,S.baud)}catch(e){bad=e;log('Stopped: '+(e.kind||e.stack||e.message))}});
  if(bad){if(bad.kind==='noboot')return{h:'The radio didn’t finish starting',b:'It answered and was told to turn on, but the app hasn’t heard from it since. Look at its display. If it is lit, carry on as usual.'};S.port=null;return bad instanceof Fault?GONE:portTrouble(bad)}
  if(!r)return{h:'The radio didn’t answer',b:'<ul><li>Is its power supply on? The app can’t turn that on.</li><li>Is the cable in the CAT jack, and pushed in at both ends?</li><li>Was the right adapter chosen?</li></ul>'};
  S.baud=r.baud;S.was=r.was;return null;
}
screens.power=function(){
  if(S.now)return draw(head(esc(S.now),'')+`<div class="mid testing">${wire('')}</div>`);
  const n=Object.keys(S.mset).length;
  if(S.sub==='ask')return draw(head('Turn the radio off?','You can turn it on again from here while its power supply is on.')+`<div class="mid">${n?`<div class="msg">You have ${plural(n,'change')} in Radio settings that ${n===1?'isn’t':'aren’t'} written yet. Turning the radio off discards ${n===1?'it':'them'}.</div>`:wire('')}</div>`+acts(btn('pgo','Turn off'),btn('leave','Cancel','alt')));
  if(S.sub==='trouble')return draw(head(S.note.h)+notice(S.note.b)+acts(btn(S.was==='off?'?'pgo':'pon','Try again'),btn('pother','Choose another adapter','alt'),btn('leave','Back','alt')));
  draw(head(S.sub==='on'?(S.was==='on'?'The radio was already on':'The radio is on'):'The radio is off','')+`<div class="mid">${chip('Radio',S.sub==='on'?'On':'Off')}</div>`+acts(btn('leave','Done'),S.sub==='on'?btn('menus','Radio settings','alt'):btn('pon','Turn it on again','alt')))};
Object.assign(tools,{
  async pon(){S.was='on?';if(!S.port&&!await getPort())return;S.now='Turning the radio on';go('power');const n=await turnOn();S.now='';if(!n){S.menus=null;S.mset={};S.hid=null}go('power',n||'',n?'trouble':'on')},
  async pgo(){S.was='off?';if(!S.port&&!await getPort())return;S.now='Turning the radio off';go('power');let ok=true;
    const n=await guard(()=>withRadio(async i=>{i.cat.panel=true;ok=await tell(i.cat,'PS0');log('Power off: '+(ok?'sent':'refused'))}));S.now='';
    if(!n&&ok){S.menus=null;S.mset={};S.hid=null}
    go('power',n===MUTE?{h:'The radio didn’t answer',b:'It may already be off. If it is on, check the cable at both ends.'}:n||(ok?'':{h:'The radio refused',b:'Turn it off with its own power button.'}),n||!ok?'trouble':'off')},
  pother(){S.port=null;return getPort(true).then(ok=>ok&&tools[S.was==='off?'?'pgo':'pon']())}
});
function openPower(on){if(busy||S.now||midway())return;if(!TOOLS.includes(S.step)){holdPlace();S.from=''}else if(S.step!=='power')S.from=S.step;return on?tools.pon():go('power','','ask')}

function openMenus(){if(busy||S.now)return;if(!TOOLS.includes(S.step))holdPlace();go('menus')}

/* ---------------------------------------------------------------- buttons */
const doing={...tools,write,
  agree(){memo_('agreed',new Date().toISOString());document.body.classList.remove('gate');log('The no-warranty notice was accepted');return begin()},
  async enter(b){const p=now();if(!S.port&&!await getPort())return;b.textContent='Switching';const n=await guard(()=>radioDo(p==='dsp'?6:7));step(n?{h:n===MUTE?'The radio didn’t answer.':n.h+'.',b:'Use the keys below instead.'}:{h:'Done.',b:`The radio should now be in ${PART[p].name} update mode, with only the ${PART[p].lamp}. If it is, press the button below to write.`})},
  async autoreset(){if(!S.port&&!await getPort())return;S.now='Resetting the radio';step();const n=await guard(()=>radioDo(1));if(!n)await sleep(S.practice?500:8000);S.now='';if(n)return step({h:'The app couldn’t reset it',b:'Use the steps below instead.'});return didReset()},
  pick(){$('pick').value='';$('pick').click()},fake(){S.files=pretend();S.bad=[];go('file')},
  async saved(){S.files=await reopen(S.saved);S.bad=[];go('file')},
  usefile(){if(S.info){S.plan=new Set(PARTS.filter(p=>S.files[p]&&S.info[p]&&S.files[p].version>S.info[p]));go('plan')}else go('radio')},
  connect(){return connect()},other(){S.port=null;return connect(true)},
  skip(){S.info=null;S.plan=new Set;log('Radio could not be read. Continuing without its versions');go('plan')},
  toplan(){S.queue=[];S.qi=-1;go('plan')},
  start(){const q=[];if(S.plan.has('main'))q.push('backup','main','reset');if(S.plan.has('main'))q.push('restore');for(const p of['dsp','tft'])if(S.plan.has(p))q.push(p);q.push('check');Object.assign(S,{queue:q,qi:-1,written:{},began:false,backup:null,result:null,good:''});log('Plan: '+q.join(', '));return next()},
  next(){return next()},runbackup(){return doBackup()},
  openbackup(){$('pickbook').value='';$('pickbook').onpicked=async t=>{try{S.backup=await openBackup(t,S.practice);await saveJob();step('','end')}catch(e){step({h:'That file can’t be used',b:esc(e instanceof Fault?e.message:'This file could not be read.')})}};$('pickbook').click()},
  nobackup(){S.backup=null;S.queue=S.queue.filter(q=>q!=='restore');log('Continuing without a settings backup');return next()},
  skippart(){const p=now();log(`${PART[p].name} skipped`);S.queue.splice(S.qi,1);S.qi--;return next()},
  didreset(){return didReset()},forcereset(){return didReset(true)},runrestore(){return doRestore()},final(){return finalCheck()},
  again(){return S.port||S.practice?step():getPort(true).then(()=>step())},
  tftcheck(){S.written.tft=S.files.tft.version;return next()},
  async restart(){await forget('job');Object.assign(S,{queue:[],qi:-1,written:{},backup:null,result:null,info:undefined,files:{},bad:[],plan:new Set});go('file')},
  async resume(){const j=S.job;S.files=await reopen(j.files);Object.assign(S,{queue:j.queue,qi:j.qi,written:j.written,began:true,backup:j.backup,info:null,job:null});if(!j.queue.filter(q=>PART[q]).every(p=>S.files[p]))return doing.restart();log('Carrying on with: '+j.queue.slice(j.qi).join(', '));step()},
  async drop(){S.job=null;await doing.restart()},
  log(){$('dlg-log').showModal()},practice(){practice(true)}
};
view.addEventListener('click',async e=>{const t=e.target.closest('[data-tab]');if(t){S.tab=t.dataset.tab;return go('settings')}
  const b=e.target.closest('[data-do]');if(!b||running)return;running=true;try{await doing[b.dataset.do](b)}catch(x){log('Error: '+(x.stack||x));$('dlg-log').showModal()}finally{running=false}});
view.addEventListener('click',e=>{if(e.target.closest('[data-do=mstop]')&&S.act)S.act.stop=true});
view.addEventListener('change',e=>{const t=e.target;
  if(t.matches('[data-sure]'))view.querySelector('[data-needs-sure]').disabled=!t.checked;
  if(t.dataset.part){t.checked?S.plan.add(t.dataset.part):S.plan.delete(t.dataset.part);const p=t.dataset.part;screens.plan();view.querySelector(`[data-part=${p}]`).focus()}
  if(t.form?.classList.contains('hid')){const w=S.want,y=$('hsheet').scrollTop,q=`[name=${t.name}][value="${t.value}"]`;
    if(t.name==='range')w.word=w.word&~0x18|+t.value;if(t.name==='region')w.word=w.word&~7|+t.value;if(t.name==='power')w.word=w.word&~0x60|+t.value;if(t.name==='sw')w.sw[+t.value]=t.checked;
    screens.hidden();$('hsheet').scrollTop=y;view.querySelector(q).focus({preventScroll:true})}
  if(t.dataset.menu){const k=t.dataset.menu,m=S.mraw&&!isPanel(k)?null:defOf(k);if(/^KM/.test(k))t.value=t.value.toUpperCase();if(!t.checkValidity()||(!m&&!/^[ -:<-~]{1,16}$/.test(t.value))||(m?.msg&&!m.msg.test(t.value))||(m?.text&&!/^[ -:<-}]*$/.test(t.value))){t.setCustomValidity(t.validationMessage||'The radio can’t store this.');t.reportValidity();return menuButton()}
    setMenuTo(k,m?.range?encode(m,+t.value):m?.text?t.value.padEnd(m.text):t.value);const x=view.querySelector(`[data-menu="${k}"]`);if(document.activeElement===document.body)x?.focus({preventScroll:true})}
  if(t.id==='mtx'){S.mtx=t.checked;if(!S.mtx){for(const p of PANEL)if(p.tx)delete S.mset[p.id];if(S.mgroup==='p:Transmits')S.mgroup=''}log('Controls that transmit: '+(S.mtx?'shown':'hidden'));S.note='';screens.menus();return $('mtx').focus()}
  if(['mgroup','monly','mraw'].includes(t.id)){if(t.id==='mgroup')S.mgroup=t.value;else S[t.id]=t.checked;$('msheet').innerHTML=menuRows();$('msheet').scrollTop=0;menuButton()}
  if(t.id==='only'){S.only=t.checked;screens.settings();$('only').focus()}});
async function practice(on){
  if(busy)return;S.practice=on;$('fail').checked=false;Object.assign(S,{port:null,baud:0,info:undefined,now:'',queue:[],qi:-1,backup:null,written:{},result:null,book:null,hid:null,first:null,menus:null,mset:{},mdone:null,mtx:false,act:null,files:{},bad:[],plan:new Set,back:null});
  S.shelf=on?[]:await recall('backups')||[];log(on?'Practice mode on':'Practice mode off');go(CAN||on?'file':'browser');
}
$('btn-practice').onclick=()=>practice(true);$('btn-leave').onclick=()=>practice(false);$('btn-on').onclick=()=>CAN||S.practice?openPower(true):0;$('btn-off').onclick=()=>CAN||S.practice?openPower(false):0;
const more=on=>{document.querySelector('.rail').classList.toggle('open',on);$('btn-more').setAttribute('aria-expanded',on)};$('btn-more').onclick=()=>more($('btn-more').getAttribute('aria-expanded')!=='true');$('tools').addEventListener('click',e=>{if(e.target.closest('button'))more(false)});
$('btn-menus').onclick=()=>CAN||S.practice?openMenus():0;$('btn-settings').onclick=()=>CAN||S.practice?openHub():0;$('btn-hidden').onclick=()=>CAN||S.practice?openHidden():0;
$('show-hidden').checked=shown;$('show-hidden').onchange=e=>{shown=e.target.checked;memo_('hidden',shown?'1':'0');if(busy)return rail();if(!shown&&S.step==='hidden'){doing.leave();return}const f=S.step==='gate'?null:S.step;if(f==='hidden'||!f)return;$('btn-hidden').hidden=!shown;for(const x of document.querySelectorAll('[data-hidden]'))x.hidden=!shown;if(S.queue.length&&!S.now&&!S.sub&&(now()==='reset'||PART[now()])&&!['fault','write','trouble'].includes(S.step))step(S.note)};
view.addEventListener('input',e=>{if(e.target.dataset.menu)e.target.setCustomValidity('');if(e.target.id==='mfind'){S.mfind=e.target.value;$('msheet').innerHTML=menuRows();$('msheet').scrollTop=0;menuButton()}if(e.target.id!=='oath')return;const v=e.target.value.replace(/\s+/g,' ').replace(/^ | $/g,(m,i)=>i?m:''),i=[...OATH].findIndex((c,k)=>v[k]!==c),ok=v.trimEnd()===OATH;
  view.querySelectorAll('.oath i').forEach((x,k)=>x.className=k<v.length?(v[k]===OATH[k]&&(i<0||k<i)?'yes':'no'):'');view.querySelector('.go').disabled=!ok;$('oath-hint').textContent=ok||i<0||i>=v.length?'':'That doesn’t match. Capital letters and the exclamation mark count.'});
view.addEventListener('keydown',e=>{if(e.target.id==='oath'&&e.key==='Enter'&&!view.querySelector('.go').disabled)view.querySelector('.go').click()});
for(const t of['paste','drop'])view.addEventListener(t,e=>{if(e.target.id==='oath'){e.preventDefault();$('oath-hint').textContent='Please type it yourself.'}});
for(const d of['help','log','keys'])$('btn-'+d).onclick=()=>$('dlg-'+d).showModal();
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
onlog=()=>$('log').textContent=lines.join('\n');
$('log-copy').onclick=async()=>{try{await navigator.clipboard.writeText(lines.join('\n'));$('log-copy').textContent='Copied'}catch{getSelection().selectAllChildren($('log'))}setTimeout(()=>$('log-copy').textContent='Copy',1500)};
$('log-save').onclick=()=>download(lines.join('\n')+'\n','rfBurner log.txt','text/plain');
if(PHONE)for(const i of['pick','pickbook'])$(i).removeAttribute('accept');   // Android greys out file types it doesn't know
$('pick').onchange=async e=>{const f=e.target.files[0];if(f)await openFile(new Uint8Array(await f.arrayBuffer()),f.name)};
$('pickbook').onchange=async e=>{const f=e.target.files[0];if(f)await e.target.onpicked(await f.text())};
for(const t of['dragenter','dragover','dragleave','drop'])addEventListener(t,async e=>{
  e.preventDefault();const z=$('drop'),on=t==='dragenter'||t==='dragover';z?.classList.toggle('over',on&&!busy);
  if(t!=='drop'||busy||running)return;const f=e.dataTransfer.files[0];if(!f)return;
  if(S.step==='file')await openFile(new Uint8Array(await f.arrayBuffer()),f.name);
  else if(S.step==='settings'&&!S.book&&!S.sub)try{S.book=await openBackup(await f.text(),S.practice);S.fresh=false;go('settings')}catch(x){go('settings',x instanceof Fault?x.message:'This file could not be read.')}});
addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=''}});
log('Started. '+navigator.userAgent);
async function begin(){const[s,b,j,m]=[await recall('files'),await recall('backups'),await recall('job'),await recall('menus')];if(m)try{S.mdefs=openDefs(m)}catch(e){log('Saved menu definitions: '+e.message)}S.saved=s&&Object.keys(s).length?s:null;S.shelf=b||[];
  const q=j?.queue?.[j.qi];if(CAN&&j?.began&&(PART[q]||q==='reset'||q==='restore')){S.job=j;go('resume')}else go(CAN?'file':'browser');
  if(location.hash==='#sweep'&&S.step==='file'){history.replaceState(history.state,'',location.pathname+location.search);openSweep()}}
if(memo_('agreed'))begin();else go('gate');
