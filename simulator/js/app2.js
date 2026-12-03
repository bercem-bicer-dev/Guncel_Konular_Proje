function risk(id,sec=SEC){const p=PROF[id]||EXTRA[id];const on=a=>a.filter(k=>sec[k]).length;const L=Math.max(1,p.base.L-on(p.Lg)),E=Math.max(1,p.base.E-on(p.Eg)),S=p.base.S;return{L,S,E,R:L*S*E,base:p.base.L*p.base.S*p.base.E}}
const band=r=>r>=18?['Kritik','r']:r>=9?['Yüksek','y']:r>=4?['Orta','y']:['Düşük','g'];
function renderProfiles(){
  $('#profiles').innerHTML=Object.entries(PROF).map(([k,p])=>{const r=risk(k),b=band(r.R);return `<button class="prof" data-act="prof" data-k="${k}" aria-pressed="${k===selP}"><b>${k} · ${p.name}</b><span>${p.short}</span><span class="pill ${b[1]}">${r.L}×${r.S}×${r.E} = ${r.R} · ${b[0]}</span></button>`}).join('');
  const p=PROF[selP],r=risk(selP),b=band(r.R);
  $('#atkTitle').textContent=`Saldırı Zinciri · ${selP} ${p.name}`;
  $('#atkDesc').innerHTML=`<p style="margin:0 0 6px"><b>Giriş kapısı:</b> ${esc(p.gate)}</p><p style="margin:0 0 6px"><b>Eylem ve zincir:</b> ${esc(p.chain)}</p><p style="margin:0"><b>Fiziksel sonuç:</b> <span style="color:#ff8d85">${esc(p.result)}</span></p>`;
  $('#score').innerHTML=`<div><small>L · olasılık</small><b>${r.L}</b></div><div><small>S · fiziksel etki</small><b style="color:var(--r)">${r.S}</b></div><div><small>E · açıklık</small><b>${r.E}</b></div><div style="border-color:var(--${b[1]==='r'?'r':b[1]==='y'?'y':'g'})"><small>Skor</small><b>${r.R}</b></div>`;
  $('#scoreTxt').innerHTML=`<span class="pill ${b[1]}">${b[0]}</span> <span class="pill r">S = 3 → skordan bağımsız üst öncelik</span> <span class="pill ${SEC.iso?'g':'r'}">Fiziksel sonuç: ${SEC.iso?'ENGELLENİR (Safety PLC bağımsız)':'GERÇEKLEŞİR'}</span><br><span class="mut">Başlangıç skoru ${r.base} → şu anki ${r.R}. ${p.Lg.length+p.Eg.length?'L\'yi düşüren: '+p.Lg.map(k=>TOG.find(t=>t[0]===k)[1]).join(', ')+(p.Lg.length&&p.Eg.length?' · ':'')+(p.Eg.length?'E\'yi düşüren: '+p.Eg.map(k=>TOG.find(t=>t[0]===k)[1]).join(', '):''):'Ağ katmanları bu yerel saldırıda L ve E\'yi düşürmez: son savunma hattı Safety PLC.'}</span>`;
  drawChain(busy?chainPos:-1,chainSt);
  renderHeat();
}
function drawChain(pos,st){
  chainSt=st;chainPos=pos;
  const p=PROF[selP],n=p.nodes.length,W=960,gap=W/n,bw=Math.min(112,gap-10);
  let s='';
  p.nodes.forEach((nd,i)=>{
    const x=i*gap+(gap-bw)/2,cx=x+bw/2;
    const state=st[i]||'pend';
    const fill={pend:'#20262c',pass:'#45110d',block:'#173826',safe:'#173826',harm:'#45110d',cur:'#0f3242'}[state];
    const stroke={pend:'#414b55',pass:'#e8251a',block:'#2fd36b',safe:'#2fd36b',harm:'#e8251a',cur:'#3bb6e3'}[state];
    const gateOn=nd[2]&&nd[2]!=='S'&&nd[2]!=='P'&&SEC[nd[2]];
    s+=`<rect x="${x}" y="60" width="${bw}" height="74" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="${state==='pend'?1.4:2.4}"/>`;
    s+=`<text x="${cx}" y="90" text-anchor="middle" fill="#e7ecf0" font-size="12.5" font-weight="600" font-family="Inter, system-ui, sans-serif">${esc(nd[0])}</text><text x="${cx}" y="110" text-anchor="middle" fill="#93a0ab" font-size="11" font-family="Inter, system-ui, sans-serif">${esc(nd[1])}</text>`;
    if(nd[2]&&nd[2]!=='S'&&nd[2]!=='P')s+=`<text x="${cx}" y="50" text-anchor="middle" fill="${gateOn?'#2fd36b':'#e8251a'}" font-size="11" font-weight="600" font-family="Inter, system-ui, sans-serif">${gateOn?'● savunma açık':'○ savunma kapalı'}</text>`;
    if(nd[2]==='S')s+=`<text x="${cx}" y="50" text-anchor="middle" fill="${SEC.iso?'#2fd36b':'#e8251a'}" font-size="11" font-weight="600" font-family="Inter, system-ui, sans-serif">${SEC.iso?'● bağımsız':'○ izole değil'}</text>`;
    if(state==='block')s+=`<text x="${cx}" y="160" text-anchor="middle" fill="#2fd36b" font-size="13" font-weight="700" font-family="Inter, system-ui, sans-serif">✕ BLOKLANDI</text>`;
    if(state==='safe')s+=`<text x="${cx}" y="160" text-anchor="middle" fill="#2fd36b" font-size="13" font-weight="700" font-family="Inter, system-ui, sans-serif">SAFE STATE</text>`;
    if(state==='harm')s+=`<text x="${cx}" y="160" text-anchor="middle" fill="#ff6a5f" font-size="13" font-weight="700" font-family="Inter, system-ui, sans-serif">ZARAR!</text>`;
    if(i<n-1)s+=`<line x1="${x+bw}" y1="97" x2="${x+gap}" y2="97" stroke="#414b55" stroke-width="2"/>`;
  });
  if(pos>=0){const x=pos*gap+gap/2;s+=`<circle cx="${x}" cy="97" r="9" fill="#ff4d40" stroke="#fff" stroke-width="2"><animate attributeName="r" values="7;11;7" dur=".5s" repeatCount="indefinite"/></circle>`}
  $('#svgAtk').innerHTML=s;
  renderTTP();
}
async function movePacket(st,from,to){const steps=10;for(let k=0;k<=steps;k++){drawChain(from+(to-from)*k/steps,st);await sleep(32)}}
function prepRunning(){
  if(M.harm){log('Önce olay müdahalesini tamamlayın (fiziksel zarar alarmı aktif)','warn');return false}
  M.estop=false;M.guardOpen=false;M.pendingOpen=false;
  if(M.safe){M.stbTrip=false;M.safe=false;M.safeWhy=''}
  if(!M.running){M.running=true;M.stoActive=false;M.heater=true;M.rpm=Math.max(M.rpm,8500);M.feed=18;if(M.temp<190)M.temp=199}
  log('Senaryo: makine üretimde (18 m/dk, 9.000 d/dk, tutkal 200 °C)','info');renderAll();return true;
}
async function payload(id,hyp){
  const p=PROF[id];M.compromised=id;renderAll();
  if(id==='T1'){
    log('Payload: normal PLC çıkışı force → giyotin valfi tetikleniyor. Operatör bant rulosu takıyor, giyotin kapağı AÇIK','alarm');
    await sleep(900);
    if(SEC.iso){log('VE kapısı: Normal PLC komutu = 1 ∧ Safety izni = 0 (kapak açık) → hareket YOK. Çift gövdeli tahliye valfi basıncı boşalttı (SF6)','ok');enterSafe('Giyotin kapağı açık + yetkisiz komut (SF6)');return'safe'}
    M.hz='giyotin';harm('Giyotin açık kapakla indi','Giyotin kapağı yalnızca normal PLC girişine bağlı; force edilmiş çıkış bu mantığı ezdi, pnömatik enerji tahliye edilmedi: operatörde parmak amputasyonu.',hyp);return'harm';
  }
  if(id==='T2'){
    M.sls=25;M.driveTamper=true;log('Payload: besleme servo sürücüsünde SLS 2 → 25 m/dk, SS1 toleransı genişletildi (log yok, paylaşılan hesap)','alarm');
    await sleep(700);
    if(SEC.iso){log('Safety PLC: sürücü emniyet parametre CRC\'si ≠ referans (SF11) → STO; bağımsız enkoder SLS denetimi devrede','ok');M.sls=2;enterSafe('Sürücü emniyet parametresi değişti (SF11)');return'safe'}
    M.running=false;M.setup=true;log('Haftalar sonra: başka bir teknisyen ayar modunda kapak açık + jog ile panel hizalıyor','warn');renderAll();
    await sleep(1600);
    M.hz='besleme';harm('El besleme zincirine çekildi',`Jog komutunda zincir beklenen 2 m/dk yerine ${M.feed.toFixed(0)} m/dk hızla hareket etti; el paletli zincir ile üst baskı kayışı arasında ezildi.`,hyp);M.setup=false;return'harm';
  }
  if(id==='T3'){
    log('Payload: IPC\'den Safety PLC\'ye değiştirilmiş F-program indirme denemesi (duruş eşiği 10 → 3.000 d/dk, kilit gecikmesi 12 s → 1 s, CRC referansı da yeniden yazılıyor)','alarm');
    await sleep(900);
    if(SEC.iso){pushPkt('IPC','Safety PLC :102','S7comm-plus','F-program Download (F-imza değişikliği)','DROP','FW-4 DPI: Z4 yazma yasak');log('FW-4 DPI: Z4\'e S7 yazma oturumu DÜŞÜRÜLDÜ. Anahtar şalter RUN konumunda: indirme reddedildi','ok');await sleep(500);log('SF11 başlangıç kontrolü: F-imza ≠ mühürlü referans → START ENGELİ','ok');enterSafe('SF11 F-imza uyuşmazlığı: start engeli');return'safe'}
    M.lockThr=3000;log('F-program kabul edildi; Safety PLC kendini "geçerli" sayıyor, alarm yok','warn');
    await sleep(800);
    log('Operatör panel sıkışması için makineyi durdurup ön freze kapağını açmak istiyor','info');
    M.running=false;M.pendingOpen=true;renderAll();
    for(let k=0;k<70&&!M.harm&&M.pendingOpen;k++)await sleep(100);
    return M.harm?'harm':'safe';
  }
  if(id==='T4'){
    M.set=285;M.alarmSup=true;M.hmiMask=true;
    log('Payload: reçete tutkal set 200 → 285 °C, PID yazılımsal üst alarm KAPALI, emiş fanı kapalı, HMI değeri 200 °C\'de sabitlendi','alarm');
    for(let k=0;k<120;k++){await sleep(100);if(M.harm||M.stbTrip||M.safe)break}
    if(M.harm)return'harm';
    if(M.stbTrip){log('Operatör HMI\'da 200 °C görüyor, ama STB yerel göstergesi gerçek değeri gösteriyor (maskeleme açığa çıktı)','ok');return'safe'}
    return'safe';
  }
}
async function attack(){
  if(busy)return;
  if(!prepRunning())return;
  busy=true;$('#bAttack').disabled=true;
  const id=selP,p=PROF[id],st={};chainSt=st;hypSet.clear();const n=p.nodes.length;
  log(`=== SALDIRI BAŞLADI: ${id} ${p.name} · giriş: ${p.gate} ===`,'sec');
  let blocked=-1;
  for(let i=0;i<n;i++){
    const nd=p.nodes[i];
    if(nd[2]==='S')break;
    st[i]='cur';drawChain(i,st);await sleep(260);
    if(nd[2]&&SEC[nd[2]]){st[i]='block';atkPkt(id,i,'DROP',TOG.find(t=>t[0]===nd[2])[1]);log(`BLOKLANDI @ ${nd[0]}: ${nd[3]}`,'ok');blocked=i;drawChain(-1,st);break}
    st[i]='pass';atkPkt(id,i,'SUS');log(`Geçildi: ${nd[0]} (${nd[1]})`,'sec');
    if(i<n-1)await movePacket(st,i,i+1);
  }
  let hyp=false;
  if(blocked>=0){
    if(!$('#didChk').checked){
      log('Saldırı siber katmanda durduruldu. Makine üretime devam ediyor; SIEM alarmı → olay kaydı açıldı','ok');
      {const r=risk(id);ATK.push({t:new Date().toLocaleTimeString('tr-TR'),id,name:p.name,sec:TOG.filter(t=>SEC[t[0]]).length+'/'+TOG.length,blocked:true,hyp:false,res:'run',R:`${r.L}×${r.S}×${r.E}=${r.R}`})}
      busy=false;$('#bAttack').disabled=false;renderAll();return;
    }
    await sleep(500);
    log('— Derinlemesine savunma testi: saldırganın siber katmanı aştığı VARSAYILIYOR —','warn');
    hyp=true;
    for(let i=blocked;i<n;i++){if(p.nodes[i][2]==='S')break;if(st[i]!=='block'){st[i]='pass';hypSet.add(i);atkPkt(id,i,'HYP')}if(i<n-1)await movePacket(st,i,i+1)}
  }
  const si=p.nodes.findIndex(x=>x[2]==='S');
  st[si]='cur';drawChain(si,st);
  const res=await payload(id,hyp);
  st[si]=res==='safe'?'safe':'pass';
  st[n-1]=res==='safe'?'safe':'harm';
  if(res==='harm'){for(let i=si;i<n;i++)st[i]=i===n-1?'harm':'pass'}
  drawChain(-1,st);
  const r=risk(id);
  log(`Risk skoru (L×S×E): ${r.L}×${r.S}×${r.E} = ${r.R} · ${band(r.R)[0]} · sonuç: ${res==='safe'?'SAFE STATE (yaralanma yok)':'FİZİKSEL ZARAR'}`,res==='safe'?'ok':'alarm');
  if(res==='safe'&&blocked>=0)log('Sonuç: saldırı DMZ/Jump katmanında bloklandı; varsayımsal sızmada bile Safety PLC bağımsız kalarak makineyi güvenli duruşa aldı','ok');
  ATK.push({t:new Date().toLocaleTimeString('tr-TR'),id,name:p.name,sec:TOG.filter(t=>SEC[t[0]]).length+'/'+TOG.length,blocked:blocked>=0,hyp,res,R:`${r.L}×${r.S}×${r.E}=${r.R}`});
  busy=false;$('#bAttack').disabled=false;renderAll();
}
const IR=[['Tespit','SIEM / F-imza / STB-HMI farkı → olay kaydı, T=0 (CRA saati)'],['İzolasyon','Uzak erişim anahtarı KAPALI, FW-3/FW-4 blok. Cihazlar KAPATILMAZ'],['Fiziksel güvenli duruş','E-Stop, duruş takometreyle doğrulandı, LOTO'],['Adli kanıt koruma','RAM/disk imajı, PLC + F-imza okundu, loglar WORM'],['Temiz geri yükleme','IPC altın imajdan; PLC/Safety PLC mühürlü yedekten (C5, 2 kişi); SHA-256 doğrulandı; kimlik bilgileri yenilendi'],['Doğrulama testi','SF1–SF11: soğuk → yüksüz → ısıtmalı → test paneli'],['Üretime dönüş','Safety sorumlusu onayı; uzak erişim varsayılan kapalı']];
let irRunning=false;
function renderIR(k=-1){$('#irSteps').innerHTML=IR.map((s,i)=>`<li><span class="led ${i<k?'g':i===k?'y blink':''}"></span><span><b>${i+1}. ${s[0]}</b><br><span class="mut">${s[1]}</span></span></li>`).join('')}
async function runIR(){
  if(irRunning||busy)return;irRunning=true;$('#bIR').disabled=true;
  log('=== OLAY MÜDAHALESİ BAŞLADI (Faz 4) ===','sec');
  for(let i=0;i<IR.length;i++){
    renderIR(i);
    if(i===2){M.estop=true;enterSafe('Olay müdahalesi: fiziksel güvenli duruş','E-Stop')}
    await sleep(800);log(`${i+1}. ${IR[i][0]}: ${IR[i][1]}`,'ok');
    if(i===4){M.hz=null;M.set=200;M.alarmSup=false;M.hmiMask=false;M.sls=2;M.lockThr=30;M.driveTamper=false;M.compromised=null;M.harm=false;$('#alarm').classList.remove('on')}
  }
  renderIR(IR.length);
  M.estop=false;M.stbTrip=false;M.safe=false;M.safeWhy='';M.guardOpen=false;M.pendingOpen=false;M.setup=false;M.stoActive=true;M.heater=true;
  log('Kurtarma tamamlandı: makine hazır (Start ile üretime dönülebilir)','ok');
  irRunning=false;$('#bIR').disabled=false;renderAll();
}

/* ---------------- Sekme 3: SBOM & CVE ---------------- */
const SBOM=[
 ['C01','SIMATIC S7-1500 CPU firmware (normal PLC)','V2.9.1','Siemens','Tescilli','Z3','Kritik'],
 ['C02','SIMATIC S7-1500F CPU firmware (Safety PLC)','V2.9.1','Siemens','Tescilli','Z4','Kritik'],
 ['C03','Windows 10 IoT Enterprise LTSC 2019','1809 (17763)','Microsoft','Tescilli (OEM)','Z3','Yüksek'],
 ['C04','EdgeMaster SCADA (makine yazılımı)','3.1.0','Makine üreticisi','Tescilli','Z3','Yüksek'],
 ['C05','↳ libmodbus (statik bağlı)','3.1.4','Açık kaynak','LGPL-2.1+','Z3','Yüksek'],
 ['C06','↳ open62541 OPC UA yığını','1.2.6','open62541 projesi','MPL-2.0','Z3','Yüksek'],
 ['C07','↳ OpenSSL (EOL serisi)','1.1.1w','OpenSSL Project','OpenSSL/SSLeay','Z3','Orta'],
 ['C08','HMI panel OS (gömülü Linux)','kernel 4.19.x','HMI üreticisi','GPL-2.0','Z3','Orta'],
 ['C09','↳ HMI web sunucusu (lighttpd)','1.4.55','Açık kaynak','BSD-3-Clause','Z3','Yüksek'],
 ['C10','OpenVPN istemcisi (4G router)','2.4.9','OpenVPN Inc.','GPL-2.0','Z2','Kritik'],
 ['C11','UltraVNC sunucusu (kaldırılacak)','1.2.4','uvnc','GPL-2.0','Z3','Yüksek'],
 ['C12','Servo sürücü firmware + emniyet modülü','4.7','Sürücü üreticisi','Tescilli','Z3','Kritik'],
 ['C13','ONNX Runtime (kamera edge)','1.14.1','Microsoft (açık kaynak)','MIT','Z3a','Orta']
];
let modbusSrv=false,selC=0,cveBusy=false;
const CVE=[
 {id:'CVE-2022-38465',cvss:9.3,vec:'AV:L/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',title:'S7-1200/1500 gömülü global özel anahtar yetersiz korunuyor (CWE-522)',rows:['C01','C02'],aff:'S7-1500 ailesi < V2.9.2',
  run:()=>{const ext=!SEC.jump||!SEC.vpn;return[
   [true,'Bileşen mevcut','SBOM C01 (normal PLC) ve C02 (Safety PLC): ikisi de S7-1500 ailesinden. Safety PLC de etkilenen ailede!'],
   [true,'Sürüm etkileniyor','Kurulu firmware V2.9.1 < V2.9.2 (düzeltilmiş sürüm)'],
   [true,ext?'Erişilebilir: DIŞARIDAN':'Erişilebilir: yalnızca Jump Server\'dan',ext?'TCP/102 (S7) internetten dolaylı erişilebilir: 4G router → düz ağ. Anahtar herhangi bir aynı aile CPU\'dan çıkarılabildiği için fiilen herkesin erişebileceği bir sır.':`TCP/102 yalnızca Jump Server IP'sine açık (C3). ${SEC.iso?'Z4\'e FW-4 DPI ile yazma/oturum yok.':'Ancak Safety PLC izole değil!'}`],
  ]},
  decide:()=>{const ext=!SEC.jump||!SEC.vpn;return ext?['telafi','TELAFİ EDİCİ KONTROL (≤ 24 s) + PLANLI YAMA (≤ 30 gün)','Önce ulaşılabilirliği kes: router\'ı internete kapat, TCP/102\'yi yalnızca Jump Server\'a aç, Z4\'e DPI, PLC erişim parolası + gizli konfig. parolası. Yama (V2.9.2+) bakım penceresinde, Safety PLC için C5 yolu ve SF1–SF11 yeniden doğrulamasıyla.',{L:2,S:3,E:3}]:['telafi','TELAFİ EDİCİ KONTROLLER ETKİN · PLANLI YAMA (≤ 30 gün)','Ulaşılabilirlik zaten Jump Server\'la sınırlı. Firmware yaması aceleye getirilmez: Safety PLC güncellemesi üretim duruşu ve emniyet yeniden doğrulaması gerektirir.',{L:1,S:3,E:1}]}},
 {id:'CVE-2019-14462',cvss:9.1,vec:'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:H',title:'libmodbus WRITE_MULTIPLE_COILS sınır dışı okuma (CWE-125)',rows:['C05'],aff:'libmodbus < 3.0.7 ve 3.1.0–3.1.4',
  run:()=>[[true,'Bileşen mevcut','SBOM C05: EdgeMaster içinde statik bağlı libmodbus. Faz 2 envanterinde görünmüyordu, ikili analizle bulundu.'],[true,'Sürüm etkileniyor','3.1.4, etkilenen 3.1.0–3.1.4 aralığında (düzeltme 3.1.5)'],[modbusSrv,modbusSrv?'Erişilebilir: Modbus sunucusu açık':'Erişilemez: kod yolu çalışmıyor',modbusSrv?'EdgeMaster TCP/502\'de dinliyor; zafiyetli modbus_reply() yolu Z3\'ten tetiklenebilir → EdgeMaster çöker, tutkal kontrolörü ile haberleşme kesilir.':'EdgeMaster libmodbus\'ı yalnızca istemci (master) olarak kullanıyor; IPC\'de 502 LISTEN yok (netstat). Zafiyetli modbus_reply() sunucu yolu çalışmıyor.']],
  decide:()=>modbusSrv?['telafi','TELAFİ EDİCİ KONTROL: gelen 502 engelle + tedarikçi güncellemesi',`IPC'ye gelen Modbus trafiğini FW'de engelle, sunucu modunu kapat, libmodbus ≥ 3.1.5 içeren sürüm iste. ${SEC.iso?'Bağımsız STB en kötü sonucu sınırlıyor (S=1).':'STB yok: haberleşme kaybında S=3 olabilir!'}`,{L:3,S:SEC.iso?1:3,E:2}]:['izle','İZLEME (VEX: not_affected – vulnerable_code_not_in_execute_path)','Tetikleyici tanımlandı: IPC 502\'de dinlemeye başlarsa SIEM alarmı; her EdgeMaster sürümünde Şart 3 yeniden değerlendirilir. Tedarikçiye 3.1.5+ şartı.',{L:1,S:1,E:2}]},
 {id:'EMS-2026-007',cvss:9.8,vec:'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',title:'EdgeMaster uzak servis API kimlik doğrulama atlatma (CWE-288) · AKTİF İSTİSMAR · kurgusal (Faz 6)',rows:['C04'],aff:'EdgeMaster 3.0.0 – 3.1.0',
  run:()=>{const ext=!SEC.closed||!SEC.vpn;return[[true,'Bileşen mevcut','SBOM C04: EdgeMaster SCADA 3.1.0 makine IPC\'sinde'],[true,'Sürüm etkileniyor','3.1.0, etkilenen 3.0.0–3.1.0 aralığında; düzeltme 3.1.1'],[true,ext?'Erişilebilir: İNTERNETTEN':'Erişilebilir: yalnızca iç ağdan',ext?'/service/v2/* HTTPS 443, 4G modülü üzerinden internete açık. Sahada aktif istismar doğrulandı (3 saha).':'Uzak erişim varsayılan kapalı ve VPN arkasında; iç ağdan hâlâ erişilebilir.']]},
  decide:()=>{const ext=!SEC.closed||!SEC.vpn;return['acil',ext?'ACİL YAMA + CRA Md.14 BİLDİRİMİ (24 s / 72 s)':'ACİL YAMA (ilk fırsatta) · telafi edici kontroller etkin','Aktif istismar + S=3 (tutkal termal kaçak) + uzaktan ön koşulsuz. Hemen: uzak erişimi kapat, 443\'ü dışarıya kapat, STB doğrula. Üretici olarak CRA saati başladı → Sekme 4.',{L:3,S:3,E:ext?3:1}]}},
 {id:'CVE-2021-44228',cvss:10.0,vec:'AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H',title:'Log4Shell: Apache Log4j uzaktan kod çalıştırma',rows:[],aff:'Log4j 2.0-beta9 – 2.14.1',
  run:()=>[[false,'Bileşen YOK','SBOM\'da Log4j yok; EdgeMaster C/C++ tabanlı, IPC\'de Java çalışma ortamı yok. Tarayıcı "Java olabilir" sezgisiyle işaretlemişti.']],
  decide:()=>['kapat','KAPAT (VEX: not_affected – component_not_present)','Eylem gerekmez. SBOM sayesinde dakikalar içinde elendi.',null]},
 {id:'CVE-2019-0708',cvss:9.8,vec:'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H',title:'BlueKeep: Windows Uzak Masaüstü Hizmetleri RCE',rows:['C03'],aff:'Windows 7 / Server 2008 R2 ve öncesi',
  run:()=>[[true,'Bileşen mevcut','SBOM C03: Windows işletim sistemi var, RDP 3389 açık bulundu'],[false,'Sürüm etkilenmiyor','Açık Windows 8 öncesini etkiler; IPC Windows 10 IoT LTSC 2019 (1809)']],
  decide:()=>['kapat','KAPAT (VEX: not_affected – version)','RDP yine de Lab 4 kapsamında kapatılıyor (Jump Server dışından uzak masaüstü yok).',null]}
];
function renderSbom(){
  const hl=CVE[selC].rows;
  $('#sbom').innerHTML=`<thead><tr><th>ID</th><th>Bileşen</th><th>Sürüm</th><th>Tedarikçi</th><th>Lisans</th><th>Zone</th><th>Kritik seviye</th></tr></thead><tbody>${SBOM.map(r=>`<tr class="${hl.includes(r[0])?'sel':''}"><td class="mono">${r[0]}</td><td>${esc(r[1])}</td><td class="mono">${esc(r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td><td class="mono">${r[5]}</td><td><span class="pill ${r[6]==='Kritik'?'r':r[6]==='Yüksek'?'y':'c'}">${r[6]}</span></td></tr>`).join('')}</tbody>`;
}
function renderCveList(){
  $('#cveList').innerHTML=CVE.map((c,i)=>`<button class="prof" data-act="cve" data-k="${i}" aria-pressed="${i===selC}"><b>${c.id} <span class="pill ${c.cvss>=9?'r':'y'}">CVSS ${c.cvss.toFixed(1)}</span></b><span>${esc(c.title)}</span></button>`).join('');
  const c=CVE[selC];
  $('#cveTitle').textContent='3 Şartlı Etki Testi · '+c.id;
  $('#cveInfo').innerHTML=`<div class="mono" style="color:var(--mut)">${c.vec}</div><div>Etkilenen: ${esc(c.aff)} · SBOM satırı: ${c.rows.length?c.rows.join(', '):'—'}</div>`;
  $('#cveChk').innerHTML=['Bileşen bu makinede mevcut mu?','Kullanılan sürüm etkileniyor mu?','Zafiyete ağ / port / kod yolu üzerinden erişilebiliyor mu?'].map((q,i)=>`<div><span class="ic" id="ci${i}">${i+1}</span><span><b>Şart ${i+1}: ${q}</b><br><span class="mut" id="ct${i}">Test bekleniyor</span></span></div>`).join('');
  $('#cveDec').innerHTML='';
  $('#tgModbus').setAttribute('aria-checked',modbusSrv);
  renderSbom();
}
async function runCve(){
  if(cveBusy)return;cveBusy=true;$('#bCve').disabled=true;renderCveList();
  const c=CVE[selC],res=c.run();
  log(`CVE testi başladı: ${c.id} (CVSS ${c.cvss})`,'sec');
  let failed=false;
  for(let i=0;i<3;i++){
    const ic=$('#ci'+i),ct=$('#ct'+i);
    if(failed||!res[i]){ic.className='ic';ic.textContent='–';ct.textContent='Atlandı: önceki şart sağlanmadı';continue}
    ic.className='ic run';ic.textContent='…';ct.textContent=['SBOM taranıyor…','Sürüm aralığı karşılaştırılıyor…','Ağ yolu, port ve kod yolu analizi…'][i];
    await sleep(900);
    const [ok,t,d]=res[i];ic.className='ic '+(ok?'ok':'no');ic.textContent=ok?'✓':'✕';
    ct.innerHTML=`<b style="color:${ok?'var(--g)':'#ff8d85'}">${esc(t)}</b> · ${esc(d)}`;
    log(`  Şart ${i+1}: ${t}`,ok?'warn':'ok');
    if(!ok)failed=true;
  }
  await sleep(300);
  const [cls,title,txt,r]=c.decide();
  const sc=r?`<div class="score" style="margin-top:10px"><div><small>L</small><b>${r.L}</b></div><div><small>S</small><b>${r.S}</b></div><div><small>E</small><b>${r.E}</b></div><div><small>L×S×E</small><b>${r.L*r.S*r.E}</b></div></div>`:'';
  $('#cveDec').innerHTML=`<div class="decision ${cls}"><div class="small mut">AKSİYON KARARI</div><b>${esc(title)}</b><p class="small" style="margin:6px 0 0">${esc(txt)}</p>${sc}</div>`;
  CVEDONE[c.id]=title;
  log(`CVE kararı ${c.id}: ${title}`,cls==='acil'?'alarm':cls==='kapat'||cls==='izle'?'ok':'warn');
  cveBusy=false;$('#bCve').disabled=false;
}

/* ---------------- Sekme 4: CRA ---------------- */
const CRA={on:false,paused:false,h:0,patchAt:null,patchProg:0,last:0,done:{},sent:{}};
const CT=[
 {k:'ew',t:'Erken Uyarı',law:'Md. 14(2)(a) · 24 saat',due:()=>24,needs:[],items:['Etkilenen ürün ve sürümler: KBM-4500 · EdgeMaster 3.0.0–3.1.0','Ürünün bulunduğu üye devletler: DE, PL, IT, RO, BG','Aktif istismar ve kötü niyet şüphesi işaretlendi','Muhatap: Md. 14(7) → ithalatçı (DE) koordinatör CSIRT + ENISA','Hassasiyet: TLP:AMBER']},
 {k:'ub',t:'Kullanıcı Güvenlik Bülteni',law:'Md. 14(8) · gecikmeksizin (hedef 24 s)',due:()=>24,needs:[],items:['Uzak erişim anahtarını kapat / 4G modül fişini çek','443\'ü dışarıya kapat, yalnızca Jump Server','STB test et; yoksa sürekli gözetim + ücretsiz retrofit','Reçete ≤ 220 °C; HMI ↔ STB yerel gösterge karşılaştır','IoC kontrolü; şüphede kanıtı koru, IPC\'yi kapatma']},
 {k:'nt',t:'Zafiyet Bildirimi',law:'Md. 14(2)(b) · 72 saat',due:()=>72,needs:['ew'],items:['Ürün hakkında genel bilgi','İstismarın ve zafiyetin genel niteliği (CWE-288, TTP\'ler)','Alınan düzeltici / hafifletici önlemler','Kullanıcıların alabileceği önlemler','İlk etki analizi: 412 kurulu · 137 internete açık · 96 STB\'siz','Yayılım: 3 doğrulanmış saha, 14 şüpheli tarama']},
 {k:'pt',t:'Düzeltici Önlem: Yama',law:'EdgeMaster 3.1.1 · imzalı, ücretsiz',due:()=>null,needs:['nt'],items:['Hata ayıklama yolu kaldırıldı, mTLS + kişisel hesap','Varsayılan uzak servis KAPALI','Reçete sunucu tarafı üst sınır ≤ 220 °C','İmzalı paket + SHA-256 + güncel SBOM/VEX']},
 {k:'fr',t:'Nihai Rapor',law:'Md. 14(2)(c) · yama + 14 gün',due:()=>CRA.patchAt==null?null:CRA.patchAt+336,needs:['pt'],items:['Zafiyet açıklaması, ciddiyet ve etki','Kök neden: teknik + süreç (SDL) + mimari','Kötü niyetli aktör bilgisi (IoC, atıf yok)','Güvenlik güncellemesinin ayrıntıları','Kullanıcılara dağıtılan önlemler ve uygulama oranı']}
];
const fmtH=h=>{h=Math.max(0,h);const d=Math.floor(h/24),hh=Math.floor(h%24),m=Math.floor((h*60)%60);return d?`${d} g ${String(hh).padStart(2,'0')} s ${String(m).padStart(2,'0')} dk`:`${String(hh).padStart(2,'0')} s ${String(m).padStart(2,'0')} dk`};
function craTask(c){
  const due=c.due(),sent=CRA.sent[c.k];
  const ready=c.needs.every(n=>CRA.sent[n]!=null);
  const allChk=c.items.every((_,i)=>CRA.done[c.k+i]);
  let cls='',pill='<span class="pill">Bekliyor</span>',cd='';
  if(sent!=null){const late=due!=null&&sent>due;cls=late?'late':'done';pill=`<span class="pill ${late?'r':'g'}">${late?'GEÇ GÖNDERİLDİ':'Gönderildi ✓'} · T+${fmtH(sent)}</span>`}
  else if(CRA.on&&ready){cls='act';if(due!=null){const left=due-CRA.h;cls=left<0?'late':'act';pill=left<0?'<span class="pill r">SÜRE AŞILDI</span>':'<span class="pill y">Aktif</span>';cd=left<0?`Gecikme: ${fmtH(-left)}`:`Kalan: ${fmtH(left)}`}else pill='<span class="pill y">Aktif</span>'}
  let extra='';
  if(c.k==='pt'){
    extra=`<div class="small mut">Geliştirme + test ilerlemesi</div><div class="bar"><i id="ptBar" style="background:var(--c)"></i></div>`;
  }
  const canSend=CRA.on&&ready&&sent==null&&allChk&&(c.k!=='pt'||CRA.patchProg>=100);
  const btn=c.k==='pt'?'Yamayı Yayımla':c.k==='ub'?'Bülteni Dağıt':'SRP\'ye Gönder';
  return `<div class="task ${cls}"><div class="row" style="justify-content:space-between"><b>${c.t}</b>${pill}</div><div class="small mut">${c.law}${due!=null?` · son tarih T+${fmtH(due)}`:''}</div>${cd?`<div class="cd" id="cd-${c.k}" style="color:${cls==='late'?'var(--r)':'var(--y)'}"></div>`:''}${extra}${c.items.map((it,i)=>`<label><input type="checkbox" data-act="craChk" data-k="${c.k+i}" ${CRA.done[c.k+i]?'checked':''} ${sent!=null||!CRA.on||!ready?'disabled':''}>${esc(it)}</label>`).join('')}<button class="btn ${canSend?'pri':''}" data-act="craSend" data-k="${c.k}" ${canSend?'':'disabled'}>${btn}</button></div>`;
}
let craHtml='';
