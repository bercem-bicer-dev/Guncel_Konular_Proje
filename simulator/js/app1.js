const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------------- Log ---------------- */
const logEl=$('#log');
function log(msg,lv='info'){
  const d=new Date(),t=[d.getHours(),d.getMinutes(),d.getSeconds()].map(x=>String(x).padStart(2,'0')).join(':');
  const tag={info:'BİLGİ',ok:'OK',warn:'UYARI',alarm:'ALARM',sec:'GÜVENLİK'}[lv]||'BİLGİ';
  const el=document.createElement('div');el.className=lv;
  el.innerHTML=`<span class="t">${t}</span> [${tag}] ${esc(msg)}`;
  logEl.appendChild(el);
  while(logEl.children.length>250)logEl.firstChild.remove();
  logEl.scrollTop=logEl.scrollHeight;
}

/* ---------------- Ses (tıklama sonrası) ---------------- */
let actx=null;
function beep(f=880,ms=180){try{if(!actx)return;const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.type='square';g.gain.value=.05;o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+ms/1000)}catch(e){}}
document.addEventListener('pointerdown',()=>{try{if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}},{once:true});

/* ---------------- Güvenlik anahtarları ---------------- */
const SEC={jump:false,vpn:false,mfa:false,iso:false,closed:false,local:false};
const TOG=[
 ['jump','Jump Server (DMZ ara nokta)','Z3\'e giden tek yol DMZ\'deki Jump Server. 4G modem DMZ\'ye taşınır, doğrudan PLC erişimi kalkar (C3 allow-list).'],
 ['vpn','VPN tüneli','Kişisel sertifikalı VPN yalnızca VPN ağ geçidinde sonlanır; internete açık port 443 kapanır (C1).'],
 ['mfa','MFA (parola + FIDO2)','Çalınan parola veya sertifika tek başına erişim vermez; kişisel hesaplar, paylaşılan `service`/`admin` kapalı.'],
 ['iso','Safety PLC izolasyonu','Safety Zone (SL-3), C4 DPI salt-okunur, emniyet I/O yerel rack\'te, STO hardwired, bağımsız STB 230 °C, SF11 F-imza kontrolü.'],
 ['closed','Varsayılan kapalı erişim','Uzak erişim yalnızca iş emri + onay + panodaki fiziksel anahtar ile, en fazla 2 saat.'],
 ['local','Pano kilidi + port kontrolü (802.1X)','Pano kilitli, servis Ethernet soketi kapalı veya 802.1X ile korunuyor, sürücü web arayüzleri kapalı. Yerel içeriden saldırının giriş kapısını kapatır.']
];
function renderToggles(){
  $('#toggles').innerHTML=TOG.map(([k,t,d])=>`<button class="tg" role="switch" data-act="tog" data-k="${k}" aria-checked="${SEC[k]}"><span class="sw"></span><span><b>${t}</b><span>${esc(d)}</span></span></button>`).join('');
  const n=Object.values(SEC).filter(Boolean).length;
  const N=TOG.length;
  $('#hSec').textContent=n+'/'+N;
  $('#hSecLed').className='led '+(n===N?'g':n>=2?'y':'r');
  let p;
  if(n===0)p='Mevcut mimari: internet ile PLC arasında hiçbir kontrol noktası yok ve Safety PLC aynı düz ağda, ağdan yazılabilir. Faz 3 T1 skoru 27 (Kritik).';
  else if(!SEC.iso)p='Siber katmanlar kısmen açık ama Safety PLC izole değil: bir katman aşılırsa emniyet fonksiyonu da değiştirilebilir. İçeriden saldırgan (T2) uzak erişim kontrollerini atlar; onu yalnızca pano kilidi ve port kontrolü durdurur.';
  else if(n<N)p='Safety PLC bağımsız: saldırgan içeri sızsa bile en kötü sonuç güvenli duruştur (üretim kaybı), yaralanma değil. Eksik siber katmanlar olasılığı (L) ve açıklığı (E) yüksek tutuyor.';
  else p='Hedef mimari: Makine → Jump Server → VPN → MFA → kişisel hesap → oturum kaydı; Safety Zone izole. S=3 senaryoların artık riski 3 (Düşük).';
  $('#postureTxt').textContent=p;
}

/* ---------------- Makine modeli ---------------- */
const M={hz:null,running:false,safe:true,safeWhy:'Başlangıç: reset bekleniyor',estop:false,harm:false,guardOpen:false,pendingOpen:false,
 temp:198,set:200,heater:true,stbTrip:false,alarmSup:false,hmiMask:false,rpm:0,feed:0,feedT:18,sls:2,setup:false,
 lockThr:30,compromised:null,speedF:1,stoActive:true,driveTamper:false};
function enterSafe(why,src='Safety PLC'){
  if(M.safe&&M.safeWhy===why)return;
  const was=M.safe;
  M.safe=true;M.safeWhy=why;M.running=false;M.stoActive=true;M.heater=false;M.setup=false;
  if(!was){log(`GÜVENLİ DURUM (${src}): ${why} → STO aktif, fren (SS1), ısıtıcı kontaktörü açık, giyotin kilitli, merdaneler basınçsız`,'alarm');beep(660,250)}
  renderAll();
}
function harm(title,detail,hyp=false){
  M.harm=true;M.running=false;M.heater=false;
  $('#alarmT').textContent=(hyp?'VARSAYIMSAL · ':'')+'FİZİKSEL ZARAR ALARMI · '+title;
  $('#alarmP').textContent=detail;
  $('#alarm').classList.add('on');
  log(`FİZİKSEL ZARAR: ${title} — ${detail}`,'alarm');
  beep(440,400);setTimeout(()=>beep(440,400),500);setTimeout(()=>beep(440,400),1000);
  renderAll();
}
function canStart(){
  if(M.harm)return'Fiziksel zarar alarmı aktif: önce olay müdahalesi (Sekme 2)';
  if(M.estop)return'Acil stop basılı: önce bırakın ve reset yapın';
  if(M.guardOpen||M.pendingOpen)return'Freze kapağı açık';
  if(M.safe)return'Güvenli durum: fiziksel reset gerekli (SF10)';
  if(SEC.iso&&M.compromised==='T3')return'SF11: F-imza ≠ mühürlü referans → start engeli';
  return'';
}
function start(){
  const w=canStart();
  if(w){log('Start reddedildi: '+w,'warn');return false}
  M.running=true;M.stoActive=false;M.heater=true;log('Makine üretimde: besleme 18 m/dk, ön freze 9.000 d/dk, tutkal 200 °C','ok');renderAll();return true;
}
function stop(){if(M.running){M.running=false;log('Normal duruş (Stop kat. 1): frezeler frenle duruyor','info');renderAll()}}
function reset(){
  if(M.harm){log('Reset reddedildi: fiziksel zarar alarmı → olay müdahale akışı gerekli (Sekme 2)','warn');return false}
  if(M.estop){log('Reset reddedildi: acil stop hâlâ basılı','warn');return false}
  if(M.guardOpen||M.pendingOpen){log('Reset reddedildi: freze kapağı açık','warn');return false}
  if(M.stbTrip&&M.temp>=225){log(`STB manuel reset reddedildi: sıcaklık ${M.temp.toFixed(0)} °C ≥ 225 °C`,'warn');return false}
  if(SEC.iso&&M.compromised==='T3'){log('Reset reddedildi: SF11 F-imza uyuşmazlığı. Temiz geri yükleme gerekli','warn');return false}
  if(M.stbTrip){M.stbTrip=false;log('STB manuel reset yapıldı','info')}
  M.safe=false;M.safeWhy='';M.heater=true;M.stoActive=true;
  if(M.compromised)log('Uyarı: saldırganın bıraktığı parametreler hâlâ PLC\'de. Reset bunları silmez','warn');
  log('Fiziksel reset (SF10): emniyet zinciri kapalı, start hazır','ok');renderAll();return true;
}
function estop(){
  M.estop=!M.estop;
  if(M.estop){enterSafe('Acil stop basıldı (SF1)','E-Stop')}
  else{log('Acil stop bırakıldı; reset bekleniyor','info');renderAll()}
}
function guard(){
  if(M.guardOpen){M.guardOpen=false;log('Freze kapağı kapatıldı ve kilitlendi; reset gerekli','info');renderAll();return}
  if(M.pendingOpen)return;
  if(M.rpm>M.lockThr){
    M.pendingOpen=true;M.running=false;
    log(`Kapak açma talebi: Safety PLC SS1 frenli duruş; kilit, devir < ${M.lockThr} d/dk olana kadar kapalı`,'info');
  }else{M.guardOpen=true;enterSafe('Freze kapağı açık (SF2)','Safety PLC')}
  renderAll();
}

/* ---------------- Simülasyon döngüsü ---------------- */
function tick(){
  // Tutkal kazanı
  if(M.heater&&!M.stbTrip&&!M.harm&&!M.safe){M.temp+=(M.set-M.temp)*0.02+(Math.random()-.5)*0.15}
  else M.temp+=(25-M.temp)*0.006;
  if(SEC.iso&&!M.stbTrip&&M.temp>=230){M.stbTrip=true;M.heater=false;log(`STB (hardwired, PLC'den bağımsız) ${M.temp.toFixed(0)} °C'de ısıtıcı kontaktörünü düşürdü (SF5)`,'alarm');enterSafe('STB aşırı sıcaklık kesmesi 230 °C (SF5)','STB')}
  if(!SEC.iso&&!M.harm&&M.temp>=220&&!M.alarmSup&&M.heater){M.heater=false;log('PLC yazılımsal üst alarm 220 °C: ısıtıcı kapatıldı (tek koruma yazılımda!)','warn');enterSafe('Yazılımsal sıcaklık alarmı 220 °C','Normal PLC')}
  if(!SEC.iso&&!M.harm&&M.temp>=250){M.hz='tutkal';}
  if(!SEC.iso&&!M.harm&&M.temp>=250)harm('Tutkal kazanı termal kaçak','Tutkal 250 °C üstünde bozunuyor; tutkal buharı ve biriken ahşap tozu tutuştu: makine içi yangın, operatörde sıcak tutkal yanığı. Bağımsız STB yok, yazılımsal alarm saldırganca kapatılmış.');
  // Freze
  if(M.running&&!M.safe&&!M.harm)M.rpm+=(9000-M.rpm)*0.18;else M.rpm=Math.max(0,M.rpm-300);
  // Besleme
  const ft=(M.running&&!M.safe&&!M.harm)?M.feedT*M.speedF:(M.setup?M.sls:0);
  M.feed+=(ft-M.feed)*0.3;if(Math.abs(M.feed-ft)<0.05)M.feed=ft;
  // Kapak kilidi
  if(M.pendingOpen&&M.rpm<M.lockThr){
    M.pendingOpen=false;M.guardOpen=true;
    if(M.rpm>200&&!M.harm){M.hz='freze';harm('Koruma açıkken dönen freze bıçağı',`Kapak kilidi ${Math.round(M.rpm)} d/dk'da açıldı (F-program eşiği 10 → ${M.lockThr} d/dk yapılmıştı). Operatör sıkışmayı gidermek için elini uzattı: el amputasyonu.`)}
    else{log(`Duruş doğrulandı (${Math.round(M.rpm)} d/dk): kapak kilidi açıldı`,'ok');enterSafe('Freze kapağı açık (SF2)')}
  }
  renderTele();
  renderMach();
}

/* ---------------- Telemetri / durum ---------------- */
function machState(){
  if(M.harm)return['TEHLİKE','r blink','Fiziksel zarar alarmı'];
  if(M.safe)return['GÜVENLİ DURUM','r',M.safeWhy||'Reset bekleniyor'];
  if(M.running&&(M.speedF<1||M.temp>215))return['UYARI','y',M.speedF<1?`Hız %${Math.round(M.speedF*100)} (YZ kural tabanı)`:'Sıcaklık yüksek'];
  if(M.running)return['ÇALIŞIYOR','g','Üretim normal'];
  return['HAZIR','y','Start bekleniyor'];
}
function renderTele(){
  const [s,c,sub]=machState();
  $('#hState').textContent=s;$('#hSub').textContent=sub;$('#hSub').title=sub;$('#hLed').className='led '+c;
  const mp=$('#mState');mp.textContent=s;mp.className='pill '+(c[0]==='g'?'g':c[0]==='y'?'y':'r');
  const shown=M.hmiMask?200+(Math.random()-.5)*0.4:M.temp;
  $('#gHmi').textContent=shown.toFixed(1)+' °C'+(M.hmiMask?'':'');
  $('#gSet').textContent='set '+M.set+' °C';
  const real=M.temp,pct=clamp((real-100)/180*100,0,100);
  const gb=$('#gBar');gb.style.width=pct+'%';gb.style.background=real>=230?'var(--r)':real>=215?'var(--y)':'var(--g)';
  $('#gStb').textContent=SEC.iso?real.toFixed(1)+' °C'+(M.stbTrip?' · TETİK':''):'STB yok';
  $('#gStb').style.color=SEC.iso&&M.hmiMask&&Math.abs(real-shown)>5?'var(--r)':'';
  $('#gRpm').textContent=Math.round(M.rpm).toLocaleString('tr-TR')+' d/dk';$('#rBar').style.width=(M.rpm/9000*100)+'%';
  $('#gFeed').textContent=M.feed.toFixed(1)+' m/dk';$('#fBar').style.width=clamp(M.feed/25*100,0,100)+'%';
  $('#fBar').style.background=M.setup&&M.feed>M.sls+0.5?'var(--r)':'var(--c)';
  $('#gFeedLim').textContent='SLS '+M.sls+' m/dk';
  const L=[
   ['Safety PLC',M.harm?'r':(SEC.iso&&M.compromised==='T3')?'r':'g',SEC.iso?'izole · PL e':'düz ağda'],
   ['Acil stop',M.estop?'r':'g',M.estop?'basılı':'serbest'],
   ['Freze kapağı',M.guardOpen?'r':M.pendingOpen?'y':'g',M.guardOpen?'açık':M.pendingOpen?'kilit: duruş bekleniyor':'kapalı · kilitli'],
   ['STO / SS1',M.stoActive||M.safe?'r':'g',M.stoActive||M.safe?'aktif (tork yok)':'serbest'],
   ['STB 230 °C',!SEC.iso?'y':M.stbTrip?'r':'g',!SEC.iso?'yok':M.stbTrip?'tetiklendi':'hazır'],
   ['Işık perdesi',M.compromised==='T2'&&!SEC.iso?'y':'g','Tip 4 · muting'],
   ['YZ kamera',AI.mode==='NORMAL'?'g':AI.mode==='DISABLED'?'r':'y',AI.modeTxt],
   ['Uzak erişim',SEC.closed&&SEC.jump?'g':SEC.jump||SEC.vpn?'y':'r',SEC.closed?'varsayılan kapalı':SEC.jump?'Jump üzerinden':'internete açık']
  ];
  $('#leds').innerHTML=L.map(([n,c,t])=>`<div><span class="led ${c}"></span><span><b>${n}</b><br><span class="mut">${esc(t)}</span></span></div>`).join('');
  $('#bEstop').setAttribute('aria-pressed',M.estop);
  $('#bGuard').textContent=M.guardOpen?'Freze kapağını kapat':'Freze kapağını aç';
  $('#guardTxt').textContent=M.guardOpen?'Kapak açık: STO aktif, reset gerekli':M.pendingOpen?`Kilit kapalı: devir ${Math.round(M.rpm)} d/dk → < ${M.lockThr} d/dk bekleniyor`:'Kapak kapalı ve kilitli (SF2)';
}

/* ---------------- Sekme 1 diyagramları ---------------- */
function box(x,y,w,h,t,s,st){
  const col={ok:['#173826','#2fd36b'],warn:['#3d3210','#f2c230'],bad:['#45110d','#e8251a'],off:['#20262c','#414b55'],c:['#0f3242','#3bb6e3']}[st||'off'];
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${col[0]}" stroke="${col[1]}" stroke-width="1.6"/><text x="${x+w/2}" y="${y+(s?h/2-3:h/2+5)}" text-anchor="middle" fill="#e7ecf0" font-size="14" font-weight="600" font-family="Inter, system-ui, sans-serif">${t}</text>${s?`<text x="${x+w/2}" y="${y+h/2+14}" text-anchor="middle" fill="#93a0ab" font-size="11.5" font-family="Inter, system-ui, sans-serif">${s}</text>`:''}</g>`;
}
function arrow(x1,y1,x2,y2,c='#5a6670',dash='',w=2,lbl='',anim=false){
  const id='a'+Math.random().toString(36).slice(2,7);
  return `<defs><marker id="${id}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="${c}"/></marker></defs><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${dash?`stroke-dasharray="${dash}"`:''} marker-end="url(#${id})">${anim?'<animate attributeName="stroke-dashoffset" from="20" to="0" dur=".8s" repeatCount="indefinite"/>':''}</line>${lbl?`<text x="${(x1+x2)/2}" y="${(y1+y2)/2-8}" text-anchor="middle" fill="${c}" font-size="11.5" font-weight="600" font-family="Inter, system-ui, sans-serif" stroke="#121518" stroke-width="4" paint-order="stroke">${lbl}</text>`:''}`;
}
function renderPath(){
  const run=M.running&&!M.safe, hz=M.harm, sf=M.safe;
  const act=hz?'bad':run?'ok':'off';
  let s=`<text x="10" y="22" fill="#3bb6e3" font-size="13" font-weight="600" font-family="Inter, system-ui, sans-serif">NORMAL KONTROL YOLU · üretim</text>
  <text x="10" y="330" fill="#2fd36b" font-size="13" font-weight="600" font-family="Inter, system-ui, sans-serif">EMNİYET YOLU · koruma · ayrı ve bağımsız</text>`;
  s+=box(10,40,170,58,'IPC / HMI',M.compromised?'ele geçirilmiş!':'reçete · uzak erişim',M.compromised?'bad':'c');
  s+=box(250,40,170,58,'Normal PLC','üretim mantığı',M.compromised&&!SEC.iso?'bad':'c');
  const acts=[['Tutkal kazanı',`${M.temp.toFixed(0)} °C`],['Ön/son freze',`${Math.round(M.rpm)} d/dk`],['Giyotin kesici','pnömatik'],['Besleme zinciri',`${M.feed.toFixed(1)} m/dk`]];
  acts.forEach((a,i)=>{s+=box(520+(i%2)*190,30+Math.floor(i/2)*56,175,48,a[0],a[1],hz?'bad':run?'ok':'off')});
  s+=arrow(180,69,248,69,'#3bb6e3','6 4',2,'',run);
  s+=arrow(420,69,518,54,'#3bb6e3','6 4',2,'komut',run);
  s+=arrow(420,69,518,110,'#3bb6e3','6 4',2,'',run);
  // emniyet yolu
  s+=box(10,222,170,66,'Emniyet girişleri',M.estop?'E-STOP BASILI':M.guardOpen?'KAPAK AÇIK':'E-Stop · kapak · ışık perdesi',M.estop||M.guardOpen?'bad':'ok');
  s+=box(250,222,170,66,'Safety PLC',SEC.iso?'PL e / SIL 3 · izole':'düz ağda · yazılabilir',hz?'bad':SEC.iso?'ok':'warn');
  s+=box(520,222,175,66,'STO / SS1 / K1-K2',M.safe||M.stoActive?'gücü kesti':'enerji izni',M.safe?'bad':'ok');
  s+=box(760,222,190,66,'SAFE STATE',sf?((M.safeWhy||'aktif').length>25?(M.safeWhy||'').slice(0,24)+'…':(M.safeWhy||'aktif')):'hazırda bekliyor',sf?'bad':'off');
  s+=arrow(180,256,248,256,'#2fd36b','',2.2);
  s+=arrow(420,256,518,256,'#2fd36b','',2.2);
  s+=arrow(695,256,758,256,'#2fd36b','',2.2);
  // VE kapısı
  s+=`<g><circle cx="607" cy="175" r="17" fill="#121518" stroke="#2fd36b" stroke-width="1.6"/><text x="607" y="181" text-anchor="middle" fill="#2fd36b" font-size="17" font-weight="700">∧</text><text x="632" y="172" fill="#93a0ab" font-size="11.5" font-family="Inter, system-ui, sans-serif">VE kapısı: komut ∧ emniyet izni</text></g>`;
  s+=`<line x1="607" y1="220" x2="607" y2="193" stroke="#2fd36b" stroke-width="2"/><line x1="607" y1="157" x2="607" y2="140" stroke="#2fd36b" stroke-width="2"/>`;
  // dijital kesişim
  if(SEC.iso){s+=`<line x1="95" y1="98" x2="300" y2="220" stroke="#5a6670" stroke-width="1.6" stroke-dasharray="3 5"/><g transform="translate(197,159)"><circle r="13" fill="#121518" stroke="#2fd36b"/><text y="5" text-anchor="middle" fill="#2fd36b" font-size="14" font-weight="700">✕</text></g><text x="215" y="150" fill="#2fd36b" font-size="11.5" font-family="Inter, system-ui, sans-serif">C4 DPI: yalnızca salt-okunur</text>`}
  else{s+=`<line x1="95" y1="98" x2="300" y2="220" stroke="#e8251a" stroke-width="2.4" stroke-dasharray="7 4"><animate attributeName="stroke-dashoffset" from="22" to="0" dur=".7s" repeatCount="indefinite"/></line><text x="210" y="150" fill="#ff6a5f" font-size="11.5" font-weight="600" font-family="Inter, system-ui, sans-serif">dijital kesişim: ağdan yazılabilir!</text>`}
  $('#svgPath').innerHTML=s;
}
function zone(x,y,w,h,t,sl,c){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}14" stroke="${c}" stroke-width="1.4" stroke-dasharray="5 4"/><text x="${x+10}" y="${y+18}" fill="${c}" font-size="12.5" font-weight="600" font-family="Inter, system-ui, sans-serif">${t}</text><text x="${x+w-10}" y="${y+18}" text-anchor="end" fill="#93a0ab" font-size="11.5" font-family="Inter, system-ui, sans-serif">${sl}</text>`}
function renderTopo(){
  let s='';
  s+=zone(8,10,170,170,'Z0 İnternet','güvenilmez','#93a0ab');
  s+=zone(8,196,170,170,'Z1 Enterprise IT','SL-1','#93a0ab');
  s+=zone(208,10,230,356,'Z2 OT DMZ','SL-2',SEC.jump?'#3bb6e3':'#66727d');
  s+=zone(468,10,250,356,'Z3 Machine Zone','SL-2','#f2c230');
  s+=zone(748,10,204,356,'Z4 Safety Zone',SEC.iso?'SL-3 · izole':'izole değil!',SEC.iso?'#2fd36b':'#e8251a');
  s+=box(28,52,130,48,'Tedarikçi','servis teknisyeni','off');
  s+=box(28,118,130,48,'Saldırgan','tarama / oltalama',M.compromised?'bad':'warn');
  s+=box(28,240,130,48,'ERP / AD','ofis ağı','off');
  s+=box(28,304,130,48,'Oltalama hedefi','IT çalışanı','off');
  s+=box(232,44,182,44,'VPN ağ geçidi',SEC.vpn?'IPsec · kişisel sertifika':'KAPALI',SEC.vpn?'ok':'off');
  s+=box(232,104,182,44,'MFA',SEC.mfa?'parola + FIDO2':'KAPALI',SEC.mfa?'ok':'off');
  s+=box(232,164,182,52,'Jump Server',SEC.jump?'oturum kaydı · 2 s':'YOK',SEC.jump?'ok':'off');
  s+=box(232,236,182,44,'4G uzak bakım',SEC.jump?'DMZ\'ye taşındı':'Z3 içinde!',SEC.jump?'ok':'bad');
  s+=box(232,300,182,44,'OPC UA broker · SIEM',SEC.jump?'tek yön':'YOK',SEC.jump?'ok':'off');
  s+=box(492,44,200,44,'IPC / SCADA',M.compromised?'ele geçirilmiş':'EdgeMaster 3.1.0',M.compromised?'bad':'c');
  s+=box(492,104,200,44,'HMI',SEC.jump?'HTTPS':'port 80 açık',SEC.jump?'c':'warn');
  s+=box(492,164,200,44,'Normal PLC','S7-1500 V2.9.1','c');
  s+=box(492,224,200,44,'Servo + VFD ×12',SEC.iso?'web kapalı · CRC izleniyor':'web arayüzü açık',SEC.iso?'c':'warn');
  s+=box(492,284,200,44,'YZ kamera (Z3a)','ONNX · imzalı model','c');
  s+=box(768,74,164,58,'Safety PLC','S7-1500F · F-imza',M.harm?'bad':SEC.iso?'ok':'warn');
  s+=box(768,152,164,48,'F-I/O · E-Stop','kapak · ışık perdesi','ok');
  s+=box(768,220,164,48,'STO / Kontaktör','hardwired','ok');
  s+=box(768,288,164,48,'STB 230 °C',SEC.iso?'PLC\'siz':'YOK',SEC.iso?'ok':'bad');
  // bağlantılar
  if(SEC.closed){s+=`<line x1="158" y1="76" x2="230" y2="66" stroke="#66727d" stroke-width="2" stroke-dasharray="2 6"/><text x="93" y="176" text-anchor="middle" fill="#2fd36b" font-size="11" font-weight="600" font-family="Inter, system-ui, sans-serif">uzak erişim: varsayılan KAPALI</text>`}
  else s+=arrow(158,76,230,66,SEC.vpn?'#2fd36b':'#e8251a',SEC.vpn?'':'6 4',2,SEC.vpn?'VPN':'443 açık');
  s+=arrow(323,88,323,102,SEC.mfa?'#2fd36b':'#66727d','',2);
  s+=arrow(323,148,323,162,SEC.jump?'#2fd36b':'#66727d','',2);
  if(SEC.jump)s+=arrow(414,190,490,186,'#2fd36b','',2);s+=`<text x="452" y="222" text-anchor="middle" fill="#2fd36b" font-size="11" font-weight="600" font-family="Inter, system-ui, sans-serif" stroke="#121518" stroke-width="4" paint-order="stroke">C3</text>`;
  if(!SEC.jump){
    s+=`<path d="M158 142 C 300 142, 360 225, 490 66" fill="none" stroke="#e8251a" stroke-width="2.6" stroke-dasharray="7 4"><animate attributeName="stroke-dashoffset" from="22" to="0" dur=".7s" repeatCount="indefinite"/></path>`;
    s+=arrow(414,258,490,190,'#e8251a','6 4',2,'doğrudan');
    s+=`<path d="M158 272 C 210 372, 450 372, 490 330" fill="none" stroke="#e8251a" stroke-width="2" stroke-dasharray="4 4"/><text x="330" y="372" text-anchor="middle" fill="#ff6a5f" font-size="11" font-weight="600" font-family="Inter, system-ui, sans-serif" stroke="#121518" stroke-width="4" paint-order="stroke">IT → OT doğrudan (DMZ yok)</text>`;
  }else s+=arrow(158,264,230,318,'#3bb6e3','',1.8,'OPC UA');
  s+=arrow(158,328,230,124,SEC.mfa?'#66727d':'#e8251a','3 4',1.5);
  if(SEC.iso){s+=`<g transform="translate(730,116)"><rect x="-16" y="-16" width="32" height="32" rx="5" fill="#173826" stroke="#2fd36b"/><text y="5" text-anchor="middle" fill="#2fd36b" font-size="11" font-weight="700" font-family="Inter, system-ui, sans-serif">DPI</text></g>`;s+=arrow(692,116,712,116,'#2fd36b','',2);s+=arrow(746,108,766,104,'#2fd36b','',2);s+=`<text x="730" y="150" text-anchor="middle" fill="#2fd36b" font-size="10.5" font-weight="600" font-family="Inter, system-ui, sans-serif" stroke="#121518" stroke-width="4" paint-order="stroke">C4 salt-okunur</text>`}
  else{s+=arrow(692,186,766,104,'#e8251a','6 4',2.4,'düz ağ');}
  $('#svgTopo').innerHTML=s;
}

/* ---------------- Sekme 2: Saldırı ---------------- */
const PROF={
 T1:{name:'Fırsatçı Dış Saldırgan',short:'Otomatik tarayıcı, varsayılan parola',base:{L:3,S:3,E:3},Lg:['mfa','jump'],Eg:['vpn','closed'],
  gate:'4G uzak bakım modülü · web 443 · admin/admin',
  chain:'Router → düz ağ → erişim korumasız normal PLC → çıkış force',
  result:'Giyotin açık kapakla iner → parmak amputasyonu',
  nodes:[['Saldırgan','otomatik tarayıcı'],['4G Router','admin/admin'],['Perimeter','VPN?','vpn','VPN etkin: internete açık port yok, tarayıcı hedef bulamadı'],['Uzak erişim','varsayılan kapalı?','closed','Uzak erişim anahtarı KAPALI: tünel yok'],['DMZ','Jump Server?','jump','Jump Server: PLC\'ye doğrudan yol yok (C3 allow-list)'],['Normal PLC','çıkış force'],['Safety PLC','VE kapısı','S'],['Giyotin','fiziksel','P']]},
 T2:{name:'Meraklı İçeriden',short:'Yetkisini aşan bakım teknisyeni',base:{L:2,S:3,E:1},Lg:['local'],Eg:[],
  gate:'Pano servis Ethernet soketi + sürücü web arayüzü fabrika parolası',
  chain:'Servo sürücü emniyet menüsü → SLS 2 → 25 m/dk, SS1 toleransı genişletildi',
  result:'Ayar modunda jog: el besleme zinciri ile üst kayış arasına çekilir',
  nodes:[['Teknisyen','yerel erişim'],['Pano soketi','kilit / 802.1X?','local','Pano kilitli, soket 802.1X ile kapalı: teknisyenin dizüstüsü ağa alınmadı'],['Servo sürücü','web admin'],['SLS parametresi','2 → 25 m/dk'],['Safety PLC','sürücü CRC','S'],['Besleme zinciri','fiziksel','P']]},
 T3:{name:'Tedarik Zinciri',short:'Ele geçirilmiş tedarikçi kanalı',base:{L:2,S:3,E:2},Lg:['mfa','jump'],Eg:['closed','vpn'],
  gate:'Tedarikçi portalı (paylaşılan hesap) + imzasız EdgeMaster güncellemesi',
  chain:'Truva atlı güncelleme → IPC köprüsü → Safety PLC F-program indirme → duruş eşiği 10 → 3.000 d/dk',
  result:'Kapak kilidi bıçak dönerken açılır → el amputasyonu',
  nodes:[['Saldırgan','oltalama'],['Tedarikçi portalı','paylaşılan hesap'],['Kimlik','MFA?','mfa','MFA: çalınan portal parolası tek başına yetmedi'],['Ters tünel','varsayılan kapalı?','closed','Sürekli bağlı tünel yok: güncelleme kanalı kapalı'],['DMZ karantina','imza doğrulama?','jump','Jump/DMZ deposu: imzasız güncelleme karantinada reddedildi'],['IPC','truva atı'],['Safety PLC','F-imza','S'],['Ön freze','fiziksel','P']]},
 T4:{name:'Hedefli Saldırgan',short:'Kaynaklı, sabırlı grup',base:{L:1,S:3,E:2},Lg:['mfa'],Eg:['jump'],
  gate:'IT çalışanına oltalama → AD kimliği → anonim OPC UA (DMZ yok)',
  chain:'Tutkal set 200 → 285 °C, yazılımsal alarm kapalı, emiş kapalı, HMI maskeleme',
  result:'Tutkal kazanı termal kaçak → makine içi yangın, yanık',
  nodes:[['Saldırgan','oltalama'],['IT / AD','kimlik','mfa','MFA: çalınan AD parolası tek başına yetmedi'],['IT→OT','DMZ broker?','jump','IT→OT doğrudan yol yok: yalnızca DMZ broker, tek yön'],['IPC','anonim OPC UA'],['Sıcaklık PID','Modbus yazma'],['STB / Safety','bağımsız kesme','S'],['Tutkal kazanı','fiziksel','P']]}
};
let selP='T1',busy=false,chainSt={},chainPos=-1;
