const ST=['Yok','Taslak','Var','Doğrulanmış'],STC=['#4b555e','#f2c230','#3bb6e3','#2fd36b'];
const EP0=[['Asset Inventory',2,'Lab 2, 5','27 varlık, 14 hesap, 11 sertifika, 8 dış bağlantı, 11 veri akışı'],['Network Architecture',1,'Lab 2, 4','Mevcut + hedef mimari diyagramları'],['Safety Functions',2,'Lab 1, 4, 7','SF1–SF10 için PFHd zinciri hesabı (üretici veri sayfaları), bağımsızlık tablosu'],['Cyber Risk Assessment',2,'Lab 3, 7','Risk Register: 7 + 3 YZ senaryosu, L×S×E'],['Zone & Conduit',1,'Lab 2','Z0–Z4 + Z3a, C1–C8, FW kuralları'],['Remote Access Procedure',2,'Lab 2, 4','6 karar matrisi + değişmez kural + oturum akışı'],['User/Role Matrix',1,'Lab 2, 4, 7','14 hesap, hedef roller, Human Override yetkileri'],['Software/Firmware Inv.',2,'Lab 2, 5','13 bileşen, tam sürümler, imza durumu'],['SBOM',1,'Lab 5','CycloneDX örneği; resmî tedarikçi SBOM\'u bekleniyor'],['Vulnerability Records',2,'Lab 5, 6','4 CVE + EMS-2026-007, VEX kayıtları'],['Patch/Update Records',1,'Lab 5, 6','CVE-2022-38465 yama planı; EdgeMaster 3.1.1 dağıtımı'],['Backup & Restore',1,'Lab 4','3-2-1, altın imaj, mühürlü F-imza; prova gerekli'],['Incident Response',2,'Lab 4, 6','7 adımlı prosedür + CRA 24/72/14 + bülten'],['Change Management',1,'Lab 3, 4, 6, 7','C5 yolu, YZ model değişikliği, override logu'],['Verification/Test',1,'Lab 1, 4, 7','Dijital ikiz test kaydı (otomatik, 02.12.2026); gerçek makinede A1–A10 testleri yapılmadı']];
const ROLES=['Tasarım','OT','IT','Safety','Servis','Üretim','Yönetim'];
const RACI0=[['Asset inventory','R R C C C I A'],['Remote access','C R R C C I A'],['Patch / update','C R C C C I A'],['Safety change (F-program, SF parametresi)','C C C R C I A'],['Incident (teknik müdahale)','C R R C C R A'],['Risk assessment','R R C R C I A'],['Safety function tasarımı + PL doğrulama','R C — A C I I'],['Zone / Conduit + FW kuralları','C R R C I — A'],['Kullanıcı / rol yönetimi','— R R C C I A'],['SBOM üretimi ve teslimi','A C C I R — I'],['CVE değerlendirme (3 şart + VEX)','C R R C C — A'],['Backup & restore + prova','C R C C C I A'],['Fiziksel güvenli duruş (olay anında)','— C I A — R I'],['CRA bildirimi (24/72/14)','R C C C C — A'],['Müşteri güvenlik bülteni (Md. 14(8))','R C C C R I A'],['YZ model değişikliği (OTA)','C R C C R C A'],['Human Override kararı (anlık)','— I — I — A/R I'],['YZ eşik / kural tabanı değişikliği','C R C C C C A'],['Verification / test','C R C A C C I'],['Evidence Pack bakımı','C R R R C I A']];
let EP=EP0.map(e=>e[1]),RACI=RACI0.map(r=>r[1].split(' '));
try{const a=JSON.parse(localStorage.getItem('s40ep')||'null');if(Array.isArray(a)&&a.length===15)EP=a;const b=JSON.parse(localStorage.getItem('s40raci')||'null');if(Array.isArray(b)&&b.length===RACI0.length)RACI=b}catch(e){}
const save=()=>{try{localStorage.setItem('s40ep',JSON.stringify(EP));localStorage.setItem('s40raci',JSON.stringify(RACI))}catch(e){}};
function renderEP(){
  $('#ep').innerHTML=EP0.map((e,i)=>`<div data-s="${EP[i]}"><span class="mono" style="color:var(--mut)">${String(i+1).padStart(2,'0')}</span><b>${e[0]}</b><span class="ev small mut">${esc(e[3])} · <i>${e[2]}</i></span><select data-act="ep" data-k="${i}" aria-label="${e[0]} durumu">${ST.map((s,j)=>`<option value="${j}" ${EP[i]===j?'selected':''}>${s}</option>`).join('')}</select></div>`).join('');
  const cnt=[0,0,0,0];EP.forEach(s=>cnt[s]++);
  $('#epBar').innerHTML=cnt.map((c,j)=>`<i style="width:${c/15*100}%;background:${STC[j]}"></i>`).join('');
  const score=EP.reduce((a,b)=>a+b,0)/45*100;
  $('#epSum').innerHTML=cnt.map((c,j)=>`<span><span class="led" style="display:inline-block;width:10px;height:10px;background:${STC[j]};vertical-align:middle;margin-right:4px"></span>${ST[j]}: <b>${c}</b></span>`).join('')+`<span>Olgunluk: <b>%${score.toFixed(0)}</b></span><span>${cnt[0]?'⚠ '+cnt[0]+' başlıkta kanıt yok':'Kanıtsız başlık yok'}</span>`;
}
const CYC=['—','R','A','C','I','A/R'];
function renderRACI(){
  let bad=0,ownerless=0;
  const rows=RACI0.map((r,i)=>{const a=RACI[i].filter(x=>x==='A'||x==='A/R').length;if(a!==1)bad++;if(a===0)ownerless++;
    return `<tr class="${a!==1?'bad':''}"><td>${i+1}. ${esc(r[0])}${a===0?' <span class="pill r">A yok</span>':a>1?' <span class="pill r">'+a+' A</span>':''}</td>${RACI[i].map((v,j)=>`<td class="c"><button data-act="raci" data-i="${i}" data-j="${j}" class="${v.replace('/','')}" aria-label="${esc(r[0])} · ${ROLES[j]}: ${v}">${v}</button></td>`).join('')}</tr>`}).join('');
  $('#raci').innerHTML=`<thead><tr><th>İş</th>${ROLES.map(r=>`<th style="text-align:center">${r}</th>`).join('')}</tr></thead><tbody>${rows}</tbody>`;
  const yA=RACI.filter(r=>r[6]==='A').length;
  $('#raciVal').innerHTML=bad?`<span class="pill r">${bad} satırda tek-A kuralı ihlali</span> ${ownerless?`· ${ownerless} sahipsiz iş → 90 günlük plana girer`:''}`:`<span class="pill g">Her satırda tam olarak bir A var (${RACI0.length}/${RACI0.length})</span> <span class="mut small">Yönetim ${yA} satırın A'sı${yA>12?': darboğaz riski, teknik satırlarda A\'yı OT müdürüne devretmeyi düşünün':''}</span>`;
}


/* ---------------- Lab 1: 8 soru ---------------- */
const Q8=[
 ['Tehlike nedir? İnsan neyden zarar görür?','Besleme zinciri ile üst baskı kayışı arasındaki sıkışma noktası, yüksek devirli ön/son freze ve uç kesme testereleri, 180–210 °C tutkal kazanı, pnömatik giyotin, baskı merdanesi sıkışma noktası ve ahşap tozu. Zarar: parmak/el ezilmesi ve amputasyonu, fırlayan parça, sıcak tutkal yanığı, yangın. En sinsi tehlike: güç kesildikten sonra 10 saniyeden uzun dönen freze bıçağı.'],
 ['Safety function hangisidir?','SF1 acil durdurma, SF2 freze kapak kilidi + duruş izleme, SF3 frenli duruş, SF4 ışık perdesi + muting, SF5 bağımsız STB ile aşırı sıcaklık kesme, SF6 giyotin pnömatik tahliye, SF7 baskı merdanesi tahliyesi, SF8 ayar modu + SLS, SF9 emiş kilidi, SF10 yeniden başlamanın önlenmesi, SF11 emniyet konfigürasyon bütünlüğü (F-imza).'],
 ['Safety-related control system nerede?','Emniyet yolunun tamamı: giriş (E-Stop, RFID kapak switch\'leri, Tip 4 ışık perdesi, duruş sensörleri, mod anahtarı, STB) → mantık (Safety PLC; sıcaklıkta elektromekanik STB) → çıkış (STO, SS1 fren, K1/K2 kontaktör, çift gövdeli pnömatik valf). Kablolar, PROFIsafe ve Safety PLC programı da bu sistemin parçasıdır.'],
 ['Normal PLC ile Safety PLC farkı?','Normal PLC besleme hızını, freze zamanlamasını, tutkal set değerini ve reçeteyi yönetir; tek kanallıdır, arızada güvenli davranış garantisi yoktur. Safety PLC çift işlemcili, girişlerini test darbeleriyle denetleyen, PL e / SIL 3 sertifikalı bir fail-safe kontrolördür; her arızada güvenli duruma gider ve programı F-imza ile mühürlenir.'],
 ['PLr / SIL neden var?','Koruma riskle orantılı olmalıdır. Freze kapağı: S2 × F2 × P2 → PLr e; tutkal kazanı: S2 × F1 × P2 → PLr d. Gerçekleşen PL, Safety PLC konfigürasyonuna bağlıdır: duruş eşiği, muting süresi veya SLS limiti değişirse PL düşer. Bu yüzden PL dijital bir varlıktır ve siber güvenlikle korunmalıdır.'],
 ['Safe state nedir?','Her aktüatör için ayrı tanımlıdır: motorlarda STO ve frezelerde frenli duruş (≤ 10 s, enkoderle doğrulanır), besleme durmuş, giyotin üst noktada mekanik kilitli, baskı merdaneleri açık ve basınçsız, tutkal ısıtıcısı enerjisiz, kapaklar ancak duruş doğrulanınca açılır. Not: tutkal kazanı safe state\'te de saatlerce sıcak kalır.'],
 ['Hangi dijital bağımlılıklar var?','Safety PLC programı ve firmware\'i, servo sürücülerin entegre emniyet parametreleri (ağdan yazılabilir), PROFIsafe F-parametreleri, ışık perdesi muting zamanlaması, HMI reçetesi, IPC ve 4G uzak bakım modülü, bulut telemetrisi, servis dizüstüsü, USB portları ve YZ kalite kamerası.'],
 ['Siber müdahale nereden bozar?','Dijital kesişim noktası: uzak bakım modülü → IPC → mühendislik erişimi. Saldırgan Safety PLC\'ye program indirip duruş eşiğini yükseltebilir, muting penceresini uzatabilir veya sürücüde SLS limitini kaldırabilir. Asıl tehlike makineyi durdurmak değil, korumayı sessizce zayıflatmaktır. PROFINET\'e DoS ise makineyi güvenli duruşa alır: üretim kaybı, emniyet kaybı değil.']
];
function renderQ8(){$('#q8').innerHTML=Q8.map((q,i)=>`<details><summary><span class="n">${i+1}</span>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}

/* ---------------- Lab 2: 6 karar ---------------- */
const DECS=[
 ['arac','Aracı','Doğrudan (4G modem → PLC)','Jump Server (DMZ)','Doğrudan bağlantı internetle PLC arasında sıfır kontrol noktası demektir. Jump Server tüm oturumları tek noktada sonlandırır; mühendislik yazılımı tedarikçi dizüstüsünde değil, Jump Server\'da durur.','jump'],
 ['tunel','Tünel','Açık port (web 443 internete açık)','VPN (kişisel sertifika)','Açık port, fırsatçı saldırganın otomatik tarayıcılarına görünür. VPN kimliği tünel kurulmadan doğrular ve yalnızca Jump Server\'a açılır.','vpn'],
 ['kimlik','Kimlik doğrulama','Yalnızca parola','MFA (parola + FIDO2)','Tedarikçi portal parolası 6 kişi arasında paylaşılıyor. Parola veya VPN sertifikası çalınsa bile ikinci faktör olmadan erişim olmaz.','mfa'],
 ['hesap','Hesap tipi','Paylaşılan (service / admin)','Kişisel hesap + en az yetki','Paylaşılan hesapla "kim yaptı?" sorusu cevapsız kalır; bu hem CRA olay incelemesini hem Makine Tüzüğü 1.2.1(f) müdahale kaydını boşa düşürür.',null],
 ['kayit','Kayıt','Kayıt yok','Tam oturum kaydı (video + komut) → SIEM','"Ne değişti?" sorusunun tek güvenilir cevabıdır; CRA 24 saatlik erken uyarı için farkına varma anını kanıtlar. Loglar en az 5 yıl, değiştirilemez depoda saklanır.',null],
 ['zaman','Zamanlama','Sürekli açık (7/24)','Varsayılan kapalı, onaylı, ≤ 2 saat','Sürekli açık bağlantı saldırı penceresini 8.760 saat/yıla çıkarır. Erişim iş emriyle talep edilir, panodaki fiziksel anahtarla açılır ve süre dolunca otomatik kapanır.','closed']
];
const DEC={hesap:null,kayit:null};
const decVal=d=>d[5]?(SEC[d[5]]?1:0):DEC[d[0]];
function renderDec(){
  $('#dec6').innerHTML=DECS.map(d=>{const v=decVal(d);return `<div><span class="p">${d[1]}</span><button class="bad" data-act="dec" data-k="${d[0]}" data-v="0" aria-pressed="${v===0}">✕ ${esc(d[2])}</button><button class="good" data-act="dec" data-k="${d[0]}" data-v="1" aria-pressed="${v===1}">✓ ${esc(d[3])}</button>${v!=null?`<span class="why">${v===1?'Doğru seçim':'Riskli seçim'} — ${esc(d[4])}${d[5]?' (Güvenlik anahtarı: '+esc(TOG.find(t=>t[0]===d[5])[1])+')':''}</span>`:''}</div>`}).join('');
  const ok=DECS.filter(d=>decVal(d)===1).length,ans=DECS.filter(d=>decVal(d)!=null).length;
  $('#decScore').innerHTML=`<span class="pill ${ok===6?'g':ok>=3?'y':'r'}">${ok}/6 güvenli karar</span>${ok===6?' <span class="small mut">Bu altı kararla 62443 mantığı uçtan uca uygulandı.</span>':ans<6?' <span class="small mut">'+(6-ans)+' karar bekliyor</span>':''}`;
}
function setDec(k,v){
  const d=DECS.find(x=>x[0]===k);
  if(d[5]){SEC[d[5]]=v===1;log(`Karar matrisi · ${d[1]}: ${v===1?d[3]:d[2]} → anahtar ${v===1?'AÇIK':'KAPALI'}`,v===1?'ok':'warn');renderAll()}
  else{DEC[k]=v;log(`Karar matrisi · ${d[1]}: ${v===1?d[3]:d[2]}`,v===1?'ok':'warn');renderDec()}
}

/* ---------------- Oturum raporu ---------------- */
const ATK=[],CVEDONE={},AILOG=[];
function sessionReport(){
  const d=new Date(),on=TOG.filter(t=>SEC[t[0]]).map(t=>t[1]);
  const L=[];
  L.push('SAFETY 4.0 DİJİTAL İKİZ · OTURUM RAPORU');
  L.push('Makine: Otomatik Kenar Bantlama Makinesi (KBM-4500, örnek)');
  L.push('Tarih: '+d.toLocaleString('tr-TR'));
  L.push('');
  L.push(`1. MİMARİ (Lab 1–2) · savunma katmanı ${on.length}/${TOG.length}`);
  L.push('   Açık: '+(on.length?on.join(', '):'yok (mevcut, savunmasız mimari)'));
  L.push('   Uzak erişim 6 karar: '+DECS.map(x=>`${x[1]}=${decVal(x)===1?'güvenli':decVal(x)===0?'riskli':'—'}`).join(' · '));
  L.push('');
  L.push('2. SALDIRI SİMÜLASYONLARI (Lab 3–4)');
  if(!ATK.length)L.push('   Bu oturumda saldırı çalıştırılmadı.');
  ATK.forEach((a,i)=>L.push(`   ${i+1}. ${a.t} ${a.id} ${a.name} · savunma: ${a.sec} · ${a.blocked?'siber katmanda BLOKLANDI'+(a.hyp?' + sızma varsayıldı':''):'siber katman aşıldı'} · sonuç: ${a.res==='safe'?'GÜVENLİ DURUM':a.res==='harm'?'FİZİKSEL ZARAR':'üretim devam'} · L×S×E=${a.R}`));
  L.push('');
  L.push('3. CVE KARARLARI (Lab 5)');
  const ck=Object.keys(CVEDONE);if(!ck.length)L.push('   Bu oturumda CVE testi çalıştırılmadı.');
  ck.forEach(k=>L.push(`   ${k}: ${CVEDONE[k]}`));
  L.push('');
  L.push('4. CRA BİLDİRİM SİMÜLASYONU (Lab 6)');
  if(!CRA.h&&!CRA.on)L.push('   Bu oturumda CRA kronometresi çalıştırılmadı.');
  else CT.forEach(c=>{const s=CRA.sent[c.k],du=c.due();L.push(`   ${c.t}: ${s==null?'gönderilmedi':'T+'+fmtH(s)+(du!=null?(s<=du?' · zamanında':' · GEÇ'):'')}`)});
  L.push('');
  L.push('5. YAPAY ZEKÂ FAIL-SAFE (Lab 7)');
  L.push(`   İşlenen panel: ${AI.cnt} · manuel kontrol: ${AI.buf} · YZ–lazer uyumsuzluğu: ${AI.dis} · mod: ${AI.modeTxt}`);
  if(!AILOG.length)L.push('   Fail-safe olayı yok.');
  AILOG.forEach(x=>L.push('   '+x));
  L.push('');
  const cnt=[0,0,0,0];EP.forEach(v=>cnt[v]++);
  const bad=RACI.filter(r=>r.filter(x=>x==='A'||x==='A/R').length!==1).length;
  L.push('6. YÖNETİŞİM');
  L.push(`   Evidence Pack: Yok ${cnt[0]} · Taslak ${cnt[1]} · Var ${cnt[2]} · Doğrulanmış ${cnt[3]}`);
  L.push(`   RACI: ${bad?bad+' satırda tek-A kuralı ihlali':'her satırda tek A (20/20)'}`);
  L.push('');
  L.push('Not: Simülatör eğitim amaçlıdır; fizik modeli ve risk formülü sadeleştirilmiştir.');
  return L.join('\n');
}
function renderRep(){$('#sessRep').textContent=sessionReport()}

/* ---------------- Sunum modu ---------------- */
const waitFor=async(f,ms=20000)=>{const t0=Date.now();while(!f()&&Date.now()-t0<ms)await sleep(150)};
function quickRestore(){
  if(!(M.harm||M.compromised||M.safe||M.estop))return;
  M.hz=null;M.set=200;M.alarmSup=false;M.hmiMask=false;M.sls=2;M.lockThr=30;M.driveTamper=false;M.compromised=null;M.harm=false;
  M.estop=false;M.stbTrip=false;M.safe=false;M.safeWhy='';M.guardOpen=false;M.pendingOpen=false;M.setup=false;M.stoActive=true;M.heater=true;
  if(M.temp>215)M.temp=200;
  $('#alarm').classList.remove('on');log('Sunum modu: temiz geri yükleme ve doğrulama (hızlı) yapıldı, makine hazır','ok');renderAll();
}
const presetSec=v=>{for(const x in SEC)SEC[x]=v;DEC.hesap=v?1:0;DEC.kayit=v?1:0;renderAll()};
const TOUR=[
 {t:'Makine ve iki kontrol yolu',d:'Kenar bantlama makinesi mevcut, savunmasız mimaride üretimde. Üstteki mavi yol üretimi, alttaki yeşil yol insanı korur. Kırmızı kesikli çizgi sorunu gösteriyor: IPC emniyet sistemine ağdan yazabiliyor.',run:async()=>{showTab('t1');await waitFor(()=>!busy&&!irRunning);presetSec(false);quickRestore();start();window.scrollTo({top:0,behavior:'smooth'})}},
 {t:'Ağ topolojisi: internet ile PLC arasında hiçbir şey yok',d:'4G modem makine ağının içinde, Safety PLC aynı düz ağda. Alttaki Lab 1 ve Lab 2 kartlarında 8 soru ile 6 karar matrisi var; burada güvenlik anahtarlarının hepsi kapalı.',run:()=>{showTab('t1');$('#svgTopo').scrollIntoView({behavior:'smooth',block:'center'})}},
 {t:'Saldırı 1 · Hedefli saldırgan, savunma kapalı',d:'Saldırgan IT ağından anonim OPC UA ile girip tutkal sıcaklığını 285 °C\'ye çıkarıyor, alarmı kapatıyor ve HMI ekranını 200 °C\'de donduruyor. Sağdaki telemetride gerçek sıcaklık yükselirken HMI normal gösteriyor. Sonuç: yangın alarmı.',run:async()=>{showTab('t2');await waitFor(()=>!busy&&!irRunning);presetSec(false);quickRestore();selP='T4';chainSt={};renderProfiles();await sleep(300);attack()}},
 {t:'Olay müdahalesi ve temiz geri yükleme',d:'Reset tek başına yetmez: saldırganın bıraktığı 285 °C set değeri PLC\'de duruyor. Yedi adımlı akış tespit, izolasyon ve fiziksel güvenli duruşla başlar, temiz geri yükleme ve doğrulama testiyle biter.',run:async()=>{showTab('t2');$('#irSteps').scrollIntoView({behavior:'smooth',block:'center'});await waitFor(()=>!busy);await sleep(300);runIR()}},
 {t:'Hedef mimari: altı savunma katmanı açık',d:'Jump Server, VPN, MFA, Safety PLC izolasyonu, varsayılan kapalı erişim ve pano kilidi açıldı. Topolojide kırmızı yollar kayboldu; Safety Zone yalnızca salt-okunur bir geçişle bağlı.',run:async()=>{showTab('t1');await waitFor(()=>!busy&&!irRunning);presetSec(true);window.scrollTo({top:0,behavior:'smooth'})}},
 {t:'Saldırı 2 · Tedarik zinciri, savunma açık',d:'Saldırı MFA\'da bloklanıyor. Ardından "saldırgan yine de sızdı" varsayımıyla Safety PLC\'nin kendi başına ne yaptığı gösteriliyor: değiştirilmiş F-program reddediliyor, F-imza uyuşmazlığı makineyi başlatmıyor.',run:async()=>{showTab('t2');await waitFor(()=>!busy&&!irRunning);presetSec(true);quickRestore();selP='T3';chainSt={};$('#didChk').checked=true;renderProfiles();await sleep(300);attack()}},
 {t:'Mevcut ve hedef yan yana',d:'Aynı fırsatçı saldırı iki mimaride eş zamanlı oynuyor. Solda giyotin açık kapakla iniyor; sağda saldırı VPN\'de bloklanıyor, sızma varsayımında bile VE kapısı giyotini hareketsiz tutuyor. Skor 27\'den 3\'e iniyor.',run:async()=>{showTab('t7');await waitFor(()=>!cmpBusy);cmpSel='T1';cmpRes=[null,null];renderCmp();await sleep(300);runCmp()}},
 {t:'SBOM ve 3 şartlı CVE testi',d:'S7-1500 açığı (CVSS 9.3) normal PLC ile birlikte Safety PLC\'yi de etkiliyor. Test adım adım bileşen varlığını, sürümü ve erişilebilirliği sınıyor; karar CVSS\'ten değil bu üç şarttan çıkıyor.',run:async()=>{showTab('t3');await waitFor(()=>!cveBusy);selC=0;renderCveList();await sleep(300);runCve()}},
 {t:'CRA bildirim kronometresi',d:'Aktif istismar tespit edildi: 24 saatlik erken uyarı saati başladı. Görev kartlarındaki kontrol listeleri doldurulup SRP\'ye gönderildikçe bildirim önizlemesi açılıyor. 14 gün tespit anından değil, yamanın yayımlandığı andan sayılır.',run:()=>{showTab('t4');$('#craSpeed').value='6';if(!CRA.on)craStart()}},
 {t:'YZ fail-safe: lens kirliliği',d:'Kalite kamerasına toz enjekte edildi. Kural tabanı önce hava bıçağını dener, sonra hızı %50\'ye düşürür, sonunda YZ\'yi devre dışı bırakıp hattı durdurur. Yeniden başlatmak için kişisel kart ve fiziksel onay butonu gerekir.',run:async()=>{showTab('t5');await waitFor(()=>!busy&&!irRunning);AI.faults={lens:false,mis:false,low:false};AI.lensRun=0;AI.lowRun=0;AI.disRun=0;AI.stopped=false;AI.hits.clear();$('#ovr').classList.remove('on');setMode('NORMAL','normal · %95+');M.speedF=1;renderRules();quickRestore();start();await sleep(2200);aiFault('lens')}},
 {t:'Yönetişim: Evidence Pack ve RACI',d:'15 başlığın hiçbiri henüz "Doğrulanmış" değil: bu bir masa başı çalışması. RACI\'de her işin tek bir nihai sorumlusu var; bir hücreye tıklayıp ikinci bir A eklerseniz satır kırmızıya döner.',run:()=>{showTab('t6');window.scrollTo({top:0,behavior:'smooth'})}},
 {t:'Sonuç',d:'Bir siber saldırı kenar bantlama makinesini durdurabilir; ama emniyet fonksiyonları Safety PLC ve STB üzerinde, IPC\'den, uzak erişimden ve YZ\'den bağımsız tutulduğu sürece operatörü yaralayamaz. Oturum raporu bu sekmenin altında.',run:()=>{showTab('t6');renderRep();$('#sessRep').scrollIntoView({behavior:'smooth',block:'center'})}}
];
let tourI=-1;
function tourGo(i){
  tourI=clamp(i,0,TOUR.length-1);const st=TOUR[tourI];
  $('#tour').classList.add('on');
  $('#tourN').textContent=`Sunum modu · ${tourI+1}/${TOUR.length}`;
  $('#tourBar').style.width=((tourI+1)/TOUR.length*100)+'%';
  $('#tourT').textContent=st.t;$('#tourD').textContent=st.d;
  $('#tourPrev').disabled=tourI===0;$('#tourNext').textContent=tourI===TOUR.length-1?'Bitir ✓':'İleri →';
  log(`Sunum modu ${tourI+1}/${TOUR.length}: ${st.t}`,'sec');
  Promise.resolve().then(()=>st.run()).catch(e=>log('Sunum adımı çalıştırılamadı: '+e.message,'warn'));
}


/* ================= YENİ ÖZELLİKLER ================= */
/* ---------- Ek senaryolar (ısı haritası) ---------- */
const EXTRA={
 R5:{name:'PROFINET DoS',base:{L:2,S:1,E:2},Lg:['local'],Eg:['jump']},
 R6:{name:'HMI\'dan yazılımsal reset',base:{L:2,S:3,E:2},Lg:['mfa','iso'],Eg:['closed','jump']},
 R7:{name:'Bozuk YZ modeli (OTA)',base:{L:1,S:2,E:2},Lg:[],Eg:['jump']}
};
const HMIDS=['T1','T2','T3','T4','R5','R6','R7'];
const bandCol=r=>r>=18?'#e8251a':r>=9?'#ff8a3d':r>=4?'#f2c230':'#2fd36b';
let hmBuilt=false;
function renderHeat(){
  const box=$('#hm');if(!box)return;
  if(!hmBuilt){
    box.innerHTML=[1,2,3].map(S=>{let cells='';for(let L=3;L>=1;L--){cells+=`<span class="ax">${L}</span>`;for(let E=1;E<=3;E++){const r=L*S*E;cells+=`<span class="c" style="background:${bandCol(r)}${S===3?'':'cc'}">${r}</span>`}}cells+=`<span></span><span class="ax">E=1</span><span class="ax">E=2</span><span class="ax">E=3</span>`;return `<div class="hmg"><h4>S = ${S} · ${['yaralanma yok','tersinir yaralanma','kalıcı yaralanma / yangın'][S-1]}</h4><div class="hmbox">${cells}<div class="hmdots" id="hmd${S}"></div></div></div>`}).join('');
    HMIDS.forEach(id=>{const S=(PROF[id]||EXTRA[id]).base.S;const d=document.createElement('span');d.className='dot';d.id='dot-'+id;d.textContent=id;d.dataset.act='hmDot';d.dataset.k=id;$('#hmd'+S).appendChild(d)});
    hmBuilt=true;
  }
  const pos={};
  HMIDS.forEach(id=>{const r=risk(id);const key=r.S+'-'+r.L+'-'+r.E;(pos[key]=pos[key]||[]).push(id)});
  Object.entries(pos).forEach(([key,ids])=>{const [S,L,E]=key.split('-').map(Number);ids.forEach((id,j)=>{const d=$('#dot-'+id);const n=ids.length,per=Math.min(3,n),rows=Math.ceil(n/per),row=Math.floor(j/per),col=j%per,inRow=Math.min(per,n-row*per);const ox=(col-(inRow-1)/2)*30,oy=(row-(rows-1)/2)*24;d.style.left=`calc(${(E-0.5)/3*100}% + ${ox}px)`;d.style.top=`${(3-L)*55+26+oy}px`;const r=risk(id);d.title=`${id} · ${(PROF[id]||EXTRA[id]).name}: ${r.L}×${r.S}×${r.E} = ${r.R}`;d.classList.toggle('sel',id===selP)})});
}

/* ---------- ATT&CK for ICS ---------- */
const TTP={
 T1:[[['T0883','Internet Accessible Device','İlk erişim']],[['T0812','Default Credentials','Yanal hareket']],[['T0822','External Remote Services','İlk erişim']],[['T0886','Remote Services','Yanal hareket']],[['T0846','Remote System Discovery','Keşif']],[['T0855','Unauthorized Command Message','Proses kontrolünü bozma'],['T0831','Manipulation of Control','Etki']],[['T0837','Loss of Protection','Etki']],[['T0880','Loss of Safety','Etki']]],
 T2:[[['T0864','Transient Cyber Asset','İlk erişim']],[['T0886','Remote Services','Yanal hareket']],[['T0812','Default Credentials','Yanal hareket']],[['T0836','Modify Parameter','Proses kontrolünü bozma']],[['T0837','Loss of Protection','Etki']],[['T0880','Loss of Safety','Etki']]],
 T3:[[['T0865','Spearphishing Attachment','İlk erişim']],[['T0862','Supply Chain Compromise','İlk erişim']],[['T0859','Valid Accounts','Kalıcılık']],[['T0822','External Remote Services','İlk erişim']],[['T0862','Supply Chain Compromise (imzasız güncelleme)','İlk erişim']],[['T0843','Program Download','Yanal hareket']],[['T0889','Modify Program','Kalıcılık'],['T0837','Loss of Protection','Etki']],[['T0880','Loss of Safety','Etki']]],
 T4:[[['T0865','Spearphishing Attachment','İlk erişim']],[['T0859','Valid Accounts','Kalıcılık']],[['T0886','Remote Services','Yanal hareket']],[['T0861','Point & Tag Identification','Toplama']],[['T0836','Modify Parameter','Proses kontrolünü bozma'],['T0838','Modify Alarm Settings','Müdahaleyi engelleme'],['T0832','Manipulation of View','Etki']],[['T0837','Loss of Protection','Etki']],[['T0879','Damage to Property','Etki'],['T0880','Loss of Safety','Etki']]]
};
const hypSet=new Set();
function renderTTP(){
  const el=$('#ttp');if(!el)return;const p=PROF[selP],T=TTP[selP],st=chainSt||{};
  let n=0,done=0,blk=0;
  el.innerHTML=p.nodes.map((nd,i)=>{const s=st[i]||'pend';return (T[i]||[]).map(t=>{n++;let cls='',lab='bekliyor';
    if(s==='cur'){cls='cur';lab='yürütülüyor…'}
    else if(s==='block'){cls='blk';lab='ENGELLENDİ · '+(nd[2]?TOG.find(x=>x[0]===nd[2])?.[1]||'':'');blk++}
    else if(s==='safe'){cls='blk';lab='ETKİSİZ · Safety PLC bağımsız';blk++}
    else if(s==='pass'||s==='harm'){if(hypSet.has(i)){cls='hyp';lab='varsayımsal sızma'}else{cls='done';lab='GERÇEKLEŞTİ';done++}}
    return `<div class="t ${cls}"><b>${t[0]}</b><span>${esc(t[1])}</span><span class="tac">${esc(t[2])} · ${esc(nd[0])}</span><span class="st">${esc(lab)}</span></div>`}).join('')}).join('');
  $('#ttpSum').textContent=`${selP} · ${p.name}: ${n} teknik · ${done} gerçekleşti · ${blk} engellendi`;
}

/* ---------- Ağ trafiği izleyici ---------- */
const PK={
 T1:[['185.220.x.x','4G router :443','HTTPS','İnternet taraması · web yönetim paneli bulundu'],['185.220.x.x','4G router :443','HTTPS','POST /login admin/admin'],['185.220.x.x','FW-1 perimeter','TCP','443 port taraması'],['185.220.x.x','Uzak erişim modülü','TLS','kalıcı tünel isteği'],['4G router','Normal PLC :102','S7comm-plus','oturum kurulumu (DMZ yok)'],['4G router','Normal PLC :102','S7comm-plus','FORCE Q4.2 = 1 (giyotin valfi)'],null,null],
 T2:[['Servis dizüstü','Pano switch','Ethernet','DHCP · bilinmeyen MAC adresi'],['Servis dizüstü','Switch port 7','802.1X','kimliksiz port erişimi'],['Servis dizüstü','Servo sürücü :80','HTTP','GET /safety · fabrika parolası'],['Servis dizüstü','Servo sürücü :80','HTTP','POST SLS limit 2 → 25 m/dk'],null,null],
 T3:[['Saldırgan','Tedarikçi e-posta','SMTP','oltalama eki'],['Saldırgan','Tedarikçi portalı','HTTPS','paylaşılan hesapla giriş'],['Saldırgan','Portal MFA','HTTPS','ikinci faktör sorgusu'],['Tedarikçi bulutu','IPC','HTTPS','ters tünel üzerinden güncelleme'],['Tedarikçi bulutu','DMZ güncelleme deposu','HTTPS','EdgeMaster 3.2 · imza yok'],['IPC','Safety PLC :102','S7comm-plus','F-program Download'],null,null],
 T4:[['Saldırgan','IT çalışanı','SMTP','oltalama eki'],['IT PC','Active Directory','Kerberos','çalınan kimlikle oturum'],['IT PC','IPC :4840','OPC UA','anonim oturum (DMZ yok)'],['IT PC','IPC :4840','OPC UA','Write Recipe.GlueTemp = 285'],['IPC','Sıcaklık PID :502','Modbus TCP','FC06 HighAlarm = 0 (kapalı)'],null,null]
};
const PKL=[];let pkPaused=false;
function pushPkt(src,dst,proto,info,v,rule){
  const d=new Date(),t=[d.getHours(),d.getMinutes(),d.getSeconds()].map(x=>String(x).padStart(2,'0')).join(':');
  PKL.unshift({t,src,dst,proto,info,v,rule});if(PKL.length>80)PKL.pop();
  if(!pkPaused||v!=='OK')renderPk();
}
function renderPk(){
  const el=$('#pk');if(!el)return;const f=$('#pkF').checked;
  const lab={OK:'İZİN',DROP:'DÜŞÜRÜLDÜ',SUS:'İZİN · ŞÜPHELİ',HYP:'VARSAYIMSAL'},cls={OK:'ok',DROP:'drop',SUS:'sus',HYP:'hyp'};
  el.innerHTML=PKL.filter(x=>!f||x.v!=='OK').slice(0,60).map(x=>`<div class="${cls[x.v]}"><span class="m">${x.t}</span><span>${esc(x.src)} → ${esc(x.dst)}<br><span class="m">${esc(x.proto)} · ${esc(x.info)}${x.rule?' · '+esc(x.rule):''}</span></span><span class="v">${lab[x.v]}</span></div>`).join('')||'<div><span></span><span class="m">Kayıt yok</span><span></span></div>';
}
function atkPkt(id,i,v,rule){const k=PK[id]&&PK[id][i];if(k)pushPkt(k[0],k[1],k[2],k[3],v,rule||(v==='SUS'?'saldırı zinciri':v==='HYP'?'derinlemesine savunma testi':''))}
function bgTraffic(){
  if(pkPaused)return;
  const run=M.running&&!M.safe;
  const opts=[];
  opts.push(()=>pushPkt('Safety PLC','F-I/O','PROFIsafe','döngüsel emniyet telgrafı · CRC + sayaç','OK',''));
  if(run)opts.push(()=>pushPkt('Normal PLC','Servo/VFD','PROFINET RT',`hız referansı ${M.feed.toFixed(1)} m/dk`,'OK',''));
  opts.push(()=>pushPkt('IPC','Sıcaklık PID :502','Modbus TCP','FC03 Read Holding · sıcaklık','OK',''));
  opts.push(()=>SEC.jump?pushPkt('MES broker (DMZ)','IPC :4840','OPC UA','Read Recipe · sertifikalı','OK','C3'):pushPkt('ERP (IT)','IPC :4840','OPC UA','anonim Read · DMZ yok','SUS','IT→OT doğrudan'));
  opts.push(()=>pushPkt('IPC','Telemetri proxy','MQTT/TLS','publish üretim verisi','OK',''));
  opts.push(()=>pushPkt('HMI','Safety PLC','S7comm-plus','diagnostik okuma',SEC.iso?'OK':'OK',SEC.iso?'C4 salt-okunur':''));
  opts.push(()=>{if(!SEC.vpn||!SEC.closed)pushPkt('İnternet tarayıcı','4G router :443','HTTPS','banner grabbing','SUS','internete açık port');else pushPkt('İnternet tarayıcı','FW-1 :443','TCP','SYN taraması','DROP','FW-1 · port kapalı')});
  if(Math.random()<0.25)opts.push(()=>{if(SEC.local)pushPkt('Bilinmeyen cihaz','Switch port 7','802.1X','EAPOL kimlik isteği','DROP','802.1X reddetti');else pushPkt('Bilinmeyen cihaz','Pano switch','Ethernet','yeni MAC adresi ağda','SUS','port kontrolü yok')});
  opts[Math.floor(Math.random()*opts.length)]();
}

/* ---------- Makine görünümü ---------- */
const STN=[['besleme','Besleme',20,150],['freze','Ön freze',190,120],['tutkal','Tutkal kazanı',330,140],['giyotin','Giyotin',490,110],['merdane','Baskı merdaneleri',620,130],['sonf','Son freze · uç kesme',770,170]];
function stState(k){
  if(M.harm&&M.hz===k)return'bad';
  if(k==='besleme'&&(M.setup&&M.feed>M.sls+0.5))return'bad';
  if(k==='tutkal'){if(M.temp>=250)return'bad';if(M.temp>=215||M.stbTrip)return'warn'}
  if(k==='freze'&&(M.pendingOpen||M.guardOpen))return'warn';
  if(k==='giyotin'&&M.compromised==='T1'&&!M.harm)return'warn';
  if(k==='besleme'&&M.compromised==='T2'&&!M.harm)return'warn';
  if(k==='freze'&&M.compromised==='T3'&&!M.harm)return'warn';
  return M.running&&!M.safe?'ok':'off';
}
let machSig='';
function renderMach(){
  const sig=STN.map(x=>stState(x[0])).join()+M.guardOpen+M.safe+M.harm+Math.round(M.temp)+(M.stbTrip?1:0);
  if(sig===machSig)return;machSig=sig;
  const col={ok:['#173826','#2fd36b'],warn:['#3d3210','#f2c230'],bad:['#45110d','#e8251a'],off:['#20262c','#4b555e']};
  let s=`<defs><pattern id="chainp" width="16" height="10" patternUnits="userSpaceOnUse"><rect width="16" height="10" fill="#2a3036"/><rect x="1" y="2" width="10" height="6" rx="2" fill="#4b555e"/></pattern></defs>`;
  s+=`<rect x="0" y="0" width="960" height="250" fill="#0b0e11"/>`;
  s+=`<rect x="10" y="168" width="940" height="14" fill="url(#chainp)" rx="3"/><rect x="10" y="182" width="940" height="22" fill="#15191d"/>`;
  STN.forEach(([k,n,x,w])=>{const c=col[stState(k)];
    s+=`<g><rect x="${x}" y="40" width="${w}" height="86" rx="7" fill="${c[0]}" stroke="${c[1]}" stroke-width="1.8"${stState(k)==='bad'?' class="blinkr"':''}/><text x="${x+w/2}" y="30" text-anchor="middle" fill="#e7ecf0" font-size="13" font-weight="600" font-family="Inter, system-ui, sans-serif">${n}</text></g>`});
  // besleme: üst kayış
  s+=`<rect x="30" y="96" width="130" height="12" rx="6" fill="#4b555e"/><circle cx="36" cy="102" r="7" fill="#66727d"/><circle cx="154" cy="102" r="7" fill="#66727d"/>`;
  // freze kesiciler
  s+=`<g id="cutA" ><circle cx="250" cy="96" r="22" fill="#2a3036" stroke="#93a0ab" stroke-width="2"/>${[0,60,120,180,240,300].map(a=>`<rect x="248" y="72" width="4" height="10" fill="#cfd8df" transform="rotate(${a} 250 96)"/>`).join('')}</g>`;
  s+=`<g id="cutB"><circle cx="855" cy="96" r="22" fill="#2a3036" stroke="#93a0ab" stroke-width="2"/>${[0,60,120,180,240,300].map(a=>`<rect x="853" y="72" width="4" height="10" fill="#cfd8df" transform="rotate(${a} 855 96)"/>`).join('')}</g>`;
  // kapak
  s+=M.guardOpen?`<rect x="196" y="20" width="108" height="8" rx="3" fill="#e8251a" transform="rotate(-18 196 24)"/><text x="250" y="148" text-anchor="middle" fill="#ff6a5f" font-size="11" font-weight="600" font-family="Inter, system-ui, sans-serif">KAPAK AÇIK</text>`:`<rect x="196" y="58" width="108" height="6" rx="3" fill="#93a0ab" opacity=".6"/>`;
  // tutkal kazanı
  const tc=M.temp>=230?'#e8251a':M.temp>=215?'#f2c230':'#d8b04a';
  s+=`<rect x="360" y="60" width="80" height="50" rx="6" fill="#2a3036" stroke="${tc}" stroke-width="2"/><rect x="364" y="${110-Math.min(46,(M.temp-25)/260*46)}" width="72" height="${Math.min(46,(M.temp-25)/260*46)}" fill="${tc}" opacity=".55"/><text id="glueT" x="400" y="90" text-anchor="middle" fill="#fff" font-size="13" font-weight="700" font-family="JetBrains Mono, monospace">${Math.round(M.temp)}°C</text>${M.stbTrip?`<text x="400" y="122" text-anchor="middle" fill="#2fd36b" font-size="11" font-weight="600" font-family="Inter, system-ui, sans-serif">STB KESTİ</text>`:''}`;
  // giyotin
  const gy=M.harm&&M.hz==='giyotin'?82:56;
  s+=`<rect x="530" y="${gy}" width="30" height="34" fill="#cfd8df"/><path d="M530 ${gy+34} L560 ${gy+34} L560 ${gy+44}z" fill="#e7ecf0"/>`;
  // merdaneler
  s+=`<circle cx="660" cy="96" r="13" fill="#4b555e" stroke="#93a0ab"/><circle cx="710" cy="96" r="13" fill="#4b555e" stroke="#93a0ab"/>`;
  // panel
  s+=`<g id="mPanel"><rect x="0" y="134" width="130" height="32" fill="#a77b4f" stroke="#7a5732"/><rect x="0" y="128" width="130" height="6" fill="#e9e4d8"/></g>`;
  if(M.safe&&!M.harm)s+=`<rect x="330" y="206" width="300" height="34" rx="6" fill="#45110d" stroke="#e8251a"/><text x="480" y="228" text-anchor="middle" fill="#ffc4bf" font-size="13" font-weight="700" font-family="Inter, system-ui, sans-serif">GÜVENLİ DURUM · STO aktif</text>`;
  if(M.harm)s+=`<rect x="300" y="206" width="360" height="34" rx="6" fill="#e8251a"/><text x="480" y="228" text-anchor="middle" fill="#fff" font-size="13" font-weight="700" font-family="Inter, system-ui, sans-serif">FİZİKSEL ZARAR · ${({tutkal:'tutkal kazanı',giyotin:'giyotin',freze:'ön freze',besleme:'besleme ünitesi'})[M.hz]||''}</text>`;
  $('#svgMach').innerHTML=s;
}
let mx=-140,mAng=0,mLast=performance.now();
