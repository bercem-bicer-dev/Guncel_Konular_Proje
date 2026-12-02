function craCd(c){const d=c.due();if(d==null)return'';const l=d-CRA.h;return l<0?`Gecikme: ${fmtH(-l)}`:`Kalan: ${fmtH(l)}`}
function renderCra(){
  const html=CT.map(craTask).join('');
  if(html!==craHtml){craHtml=html;$('#craTasks').innerHTML=html}
  CT.forEach(c=>{const e=document.getElementById('cd-'+c.k);if(e)e.textContent=craCd(c)});
  const pb=document.getElementById('ptBar');if(pb)pb.style.width=CRA.patchProg+'%';
  $('#craClock').textContent='T+ '+fmtH(CRA.h);
  $('#craDay').textContent=CRA.on?(CRA.paused?'Duraklatıldı · ':'')+`Gün ${Math.floor(CRA.h/24)+1} · farkına varma (T=0): 17.11.2026 11:40 TRT`+(CRA.patchAt!=null?` · yama T+${fmtH(CRA.patchAt)}`:''):(CRA.h>0?'Simülasyon tamamlandı':'Henüz istismar tespit edilmedi');
  const end=CRA.patchAt!=null?CRA.patchAt+336+24:520;
  $('#craBar').style.width=clamp(CRA.h/end*100,0,100)+'%';
  const mk=[[24,'24 s'],[72,'72 s']];if(CRA.patchAt!=null)mk.push([CRA.patchAt,'yama'],[CRA.patchAt+336,'nihai']);else mk.push([486,'nihai (tahmini)']);
  $('#craTl').querySelectorAll('.mk').forEach(e=>e.remove());
  mk.forEach(([h,t])=>{const d=document.createElement('div');d.className='mk';d.style.left=clamp(h/end*100,0,100)+'%';d.innerHTML=`<span>${t}</span>`;$('#craTl').appendChild(d)});
  $('#bCra').disabled=CRA.on;$('#bCraP').disabled=!CRA.on;$('#bCraP').textContent=CRA.paused?'Devam':'Duraklat';
}
function craPreview(k){
  const T=fmtH(CRA.sent[k]);
  const P={
   ew:`SINGLE REPORTING PLATFORM · ERKEN UYARI (Md. 14(2)(a))
Gönderim: T+${T}  ·  Son tarih: T+24 s
Muhatap: Almanya koordinatör CSIRT (Md. 14(7): ithalatçı) + ENISA (eşzamanlı)
Bildirim türü: AKTİF OLARAK İSTİSMAR EDİLEN ZAFİYET
Üretici: Örnek Makine A.Ş. (TR) · PSIRT 7/24: psirt@ornekmakine.example
Ürün: KBM-4500 Otomatik Kenar Bantlama Makinesi · EdgeMaster SCADA
Etkilenen sürümler (ön): 3.0.0 – 3.1.0
Ürünün bulunduğu üye devletler: DE, PL, IT, RO, BG (412 makine)
İstismar: 1 sahada doğrulandı (PL); diğer sahalar inceleniyor
Kötü niyetli eylem şüphesi: EVET (gece, alarm bastırma, HMI maskeleme)
İlk önlem: tedarikçi portalı kapatıldı, IoC'ler engellendi, bülten yayımlandı
Hassasiyet: TLP:AMBER`,
   ub:`GÜVENLİK BÜLTENİ OMS-SA-2026-007 v1.0 · KRİTİK · CVSS 9.8
Dağıtım: T+${T} · TR, EN, DE, PL, IT, RO, BG · e-posta + portal + CSAF 2.0
Özet: EdgeMaster uzak servis arayüzünde kimlik doğrulamasız reçete yazma.
Sahada AKTİF İSTİSMAR. Makine emniyetine potansiyel etki: VAR.
Hemen uygulayın:
 1. Panodaki UZAK ERİŞİM İZNİ anahtarını KAPALI yapın (yoksa 4G fişini çekin)
 2. Dışarıdan gelen 443'ü engelleyin; yalnızca Jump Server
 3. STB'yi test düğmesiyle doğrulayın; STB yoksa sürekli gözetim
 4. Reçete ≤ 220 °C; HMI değerini STB yerel göstergesiyle karşılaştırın
 5. IoC: X-Debug-Session başlığı, oturumsuz PUT /service/v2/recipe, 02–04 arası değişiklik
 6. Şüphede: E-Stop, IPC'yi KAPATMAYIN, ağ kablosunu çekin, PSIRT'i arayın
Not: Açık Safety PLC'ye yazma imkânı vermez; emniyet fonksiyonları bağımsızdır.`,
   nt:`SINGLE REPORTING PLATFORM · ZAFİYET BİLDİRİMİ (Md. 14(2)(b))
Gönderim: T+${T}  ·  Son tarih: T+72 s
Genel ürün bilgisi: EdgeMaster IPC'de (Win10 IoT LTSC); servis API HTTPS 443
Zafiyetin niteliği: CWE-288 · X-Debug-Session başlığı /service/v2/* kimlik
  doğrulamasını atlıyor; reçete, alarm limiti, HMI tamponu yazılabiliyor
İstismarın niteliği: ön koşulsuz uzaktan; ATT&CK for ICS: T0883 → T0836 →
  T0878 → T0832
Ciddiyet: CVSS 9.8 · Safety 4.0: 3×3×3 = 27 (STB'siz makinelerde)
İlk etki analizi: 412 kurulu · 137 internete açık · 96'sında STB yok
Yayılım: 3 doğrulanmış saha (PL×2, RO×1) · 14 şüpheli tarama
Üreticinin önlemleri: portal kapalı, sertifikalar iptal, saha ekipleri, yama hedef T+6 g
Kullanıcı önlemleri: bülten OMS-SA-2026-007 (6 adım)
Hassasiyet: TLP:AMBER`,
   pt:`DÜZELTİCİ ÖNLEM MEVCUT · EdgeMaster 3.1.1
Yayım: T+${T}  →  Nihai rapor son tarihi: T+${fmtH(CRA.patchAt+336)} (yama + 14 gün)
• Hata ayıklama yolu kaldırıldı; tüm /service/* uç noktalarında mTLS + kişisel hesap
• Uzak servis varsayılan KAPALI
• Reçete yazımında sunucu tarafı üst sınır (tutkal ≤ 220 °C)
• İmzalı paket, SHA-256 yayımlandı; SBOM + VEX güncellendi
• Ücretsiz, özellik güncellemesinden bağımsız güvenlik güncellemesi
Bülten v2.0 dağıtıldı.`,
   fr:`SINGLE REPORTING PLATFORM · NİHAİ RAPOR (Md. 14(2)(c))
Gönderim: T+${T}  ·  Son tarih: T+${fmtH(CRA.patchAt+336)}
1. Zafiyet: kimlik doğrulama atlatma; etkilenen 3.0.0–3.1.0; düzeltilmiş 3.1.1
2. Ciddiyet/etki: CVSS 9.8; Safety 4.0 27 → 3. Yaralanma/yangın YOK
   (2 sahada STB tetiklendi, 1 sahada operatör uyumsuzluğu fark etti)
3. Kök neden: (a) build script değişikliğiyle debug başlığı üretimde aktif kaldı
   (b) SDL'de "release build hardening" kontrolü yoktu (c) 4G modülü
   varsayılan olarak internete açıktı
4. Kötü niyetli aktör: bulut IP aralıkları (3 ülke), gece 02–04 deseni; atıf yok
5. Güvenlik güncellemesi: EdgeMaster 3.1.1 (imzalı, SHA-256, ücretsiz)
6. Kullanıcılara dağıtılan önlemler: bülten v1.0 / v2.0 / v2.1;
   uygulama oranı: yama %71 (292/412), uzak erişim kapalı %94 (387/412)
7. Yapısal önlemler: SDL kontrolü, yıllık sızma testi, STB retrofit kampanyası`
  };
  $('#prevTitle').textContent='Bildirim Önizlemesi · '+CT.find(c=>c.k===k).t;
  $('#craPrev').textContent=P[k];
}
function craLoop(){
  if(!CRA.on||CRA.paused){CRA.last=performance.now();return}
  const now=performance.now(),dt=(now-CRA.last)/1000;CRA.last=now;
  const sp=+$('#craSpeed').value;const prev=CRA.h;CRA.h+=dt*sp;
  if(CRA.sent.nt!=null&&CRA.patchProg<100){CRA.patchProg=clamp(CRA.patchProg+dt*sp/150*100*1.6,0,100);if(CRA.patchProg>=100)log('CRA: EdgeMaster 3.1.1 test edildi, yayıma hazır','info')}
  for(const c of CT){const d=c.due();if(d!=null&&CRA.sent[c.k]==null&&prev<d&&CRA.h>=d&&c.needs.every(n=>CRA.sent[n]!=null))log(`CRA SÜRE AŞILDI: ${c.t} (${c.law})`,'alarm')}
  for(const c of CT){const d=c.due();if(d!=null&&CRA.sent[c.k]==null&&prev<d-6&&CRA.h>=d-6&&c.needs.every(n=>CRA.sent[n]!=null))log(`CRA: ${c.t} için 6 saatten az kaldı`,'warn')}
  if(CRA.sent.fr!=null||(CRA.patchAt!=null&&CRA.h>CRA.patchAt+336+48)){CRA.on=false;craSummary()}
  renderCra();
}
function craSummary(){
  const ok=CT.filter(c=>{const d=c.due();return CRA.sent[c.k]!=null&&(d==null||CRA.sent[c.k]<=d)}).length;
  log(`CRA simülasyonu bitti: ${ok}/${CT.length} adım zamanında tamamlandı`,ok===CT.length?'ok':'warn');
}
function craStart(){Object.assign(CRA,{on:true,paused:false,h:0,patchAt:null,patchProg:0,last:performance.now(),done:{},sent:{}});log('CRA: AKTİF İSTİSMAR doğrulandı → T=0 (farkına varma). 24 s erken uyarı saati başladı','alarm');beep(700,200);renderCra()}
function craSend(k){
  if(CRA.sent[k]!=null)return;
  CRA.sent[k]=CRA.h;
  if(k==='pt'){CRA.patchAt=CRA.h;log(`CRA: yama yayımlandı T+${fmtH(CRA.h)} → nihai rapor son tarihi T+${fmtH(CRA.h+336)}`,'ok')}
  else{const c=CT.find(x=>x.k===k),d=c.due();log(`CRA: ${c.t} gönderildi T+${fmtH(CRA.h)}${d!=null?(CRA.h<=d?' · ZAMANINDA':' · GEÇ'):''}`,d!=null&&CRA.h>d?'warn':'ok')}
  craPreview(k);
  if(k==='fr'){CRA.on=false;craSummary()}
  renderCra();
}

/* ---------------- Sekme 5: YZ ---------------- */
const AI={mode:'NORMAL',modeTxt:'normal · %95+',faults:{lens:false,mis:false,low:false},cnt:0,buf:0,dis:0,conf:null,lowRun:0,lensRun:0,disRun:0,aCount:0,stopped:false,hits:new Set(),last:null,airTried:false};
const RULES=[['R1','YZ haberleşme kaybı (heartbeat > 500 ms) → YZ çevrimdışı, paneller manuel tampona, hız %50'],['R2','Model hash / imza hatası → YZ devre dışı, kontrollü duruş, SIEM'],['R3','Tek geçersiz kare veya c < %85 → panel "BİLİNMİYOR", manuel kontrol tamponu'],['R4','Kalibrasyon deseni 3 karede kayıp → hava bıçağı; sürerse hız %50; düzelmezse kontrollü duruş'],['R5','Kare imzası / panel ID / donmuş kare → siber şüphe, kontrollü duruş, kanıt koru'],['R6','c < %85 oranı ≥ %20 veya 10 ardışık → model çöktü, kontrollü duruş'],['R7','c < %85 ≥ %10 / 3 ardışık / YZ–lazer uyumsuzluğu ≥ 3 → hız %50 + Human Override'],['R8','Dağılım dışı ürün (OOD) → yalnızca danışman modu, hız %50'],['R9','Dozaj önerisi > reçete ±%10 veya > %2/dk → öneri reddedilir'],['R10','%85 ≤ c < %95 → karar uygulanır, lazer çapraz kontrol, örnekleme 1/10'],['R11','c ≥ %95 → YZ kararı uygulanır, örnekleme 1/50'],['R12','YZ\'siz manuel mod (Human Override) → hız %70, 1/10 insan kontrolü, en fazla 8 saat']];
function renderRules(){$('#rules').innerHTML=RULES.map(([k,t])=>`<div class="${AI.hits.has(k)?(['R2','R4','R5','R6'].includes(k)&&AI.stopped?'crit':'hit'):''}"><b>${k}</b><span>${esc(t)}</span></div>`).join('')}
function setMode(m,txt){AI.mode=m;AI.modeTxt=txt;const p=$('#aiMode');p.textContent=txt;p.className='pill '+(m==='NORMAL'?'g':m==='DISABLED'?'r':'y')}
function aiStop(rule,why){
  AI.stopped=true;AI.hits.add(rule);setMode('DISABLED','YZ bypass · devre dışı');M.speedF=1;
  log(`YZ FAIL-SAFE ${rule}: ${why} → YZ BYPASS, kontrollü duruş (Stop kat. 2)`,'alarm');
  AILOG.push(`${new Date().toLocaleTimeString('tr-TR')} · ${rule} · ${why} → YZ bypass, kontrollü duruş`);
  enterSafe(`YZ fail-safe ${rule}: ${why}`,'AI Supervisor');
  $('#ovr').classList.add('on');$('#ovrWhy').textContent=`Neden: ${why}. Hat güvenli duruşta. Yeniden başlatmak için kişisel kartınızı okutun, bir seçenek seçin ve pano üzerindeki fiziksel onay butonuna basın.`;
  renderOvr();renderRules();
}
function aiSlow(rule,why){if(AI.mode==='DEGRADED')return;AI.hits.add(rule);setMode('DEGRADED','bozulmuş · hız %50');M.speedF=0.5;log(`YZ kural ${rule}: ${why} → hız %50, örnekleme 1/10`,'warn');renderRules()}
function aiPanel(){
  if(!(M.running&&!M.safe&&!M.harm))return;
  AI.cnt++;
  const F=AI.faults;
  let conf,valid=true,aiSays='OK',laser='OK';
  if(AI.mode==='MANUAL'){conf=null;aiSays='—';laser=Math.random()<0.04?'NOK':'OK';AI.last={conf:null,aiSays,laser,valid:true,manual:true};if(AI.cnt%10===0){AI.buf++;log('R12: insan kontrolü örneği alındı (1/10)','info')}drawCam();updAiUi();return}
  conf=95+Math.random()*4.6;
  if(F.low){conf=62+Math.random()*6}
  if(F.lens){valid=false;conf=conf*0.55+Math.random()*4}
  if(F.mis){aiSays='OK';laser='NOK';conf=96+Math.random()*3}
  else{const bad=Math.random()<0.05;aiSays=bad?'NOK':'OK';laser=aiSays}
  AI.conf=conf;AI.last={conf,aiSays,laser,valid};
  // kurallar
  if(!valid){AI.hits.add('R3');AI.buf++;AI.lensRun++;
    if(AI.lensRun===3){AI.hits.add('R4');log('R4: kalibrasyon deseni 3 karede tanınamadı → hava bıçağı darbesi (2 s)','warn');AI.airTried=true}
    if(AI.lensRun===5)aiSlow('R4','lens kirliliği hava bıçağıyla giderilemedi');
    if(AI.lensRun>=7)aiStop('R4','kamera görüntüsü güvenilmez (lens kirli)');
  }else{AI.lensRun=0;
    if(conf<85){AI.hits.add('R3');AI.buf++;AI.lowRun++;
      if(AI.lowRun===3)aiSlow('R7','3 ardışık panel güven < %85');
      if(AI.lowRun>=6)aiStop('R6','güven skoru sürekli < %85: model kararsız');
    }else{AI.lowRun=0;AI.hits.add(conf<95?'R10':'R11')}
    if(aiSays!==laser){AI.dis++;AI.disRun++;log(`YZ "OK" dedi, lazer profil sensörü "taşma 0,6 mm" ölçtü → lazer kazanır (NOK)`,'warn');
      if(AI.disRun===3)aiSlow('R7','YZ–lazer uyumsuzluğu 3/50');
      if(AI.disRun>=5)aiStop('R7','YZ sistematik yanlış sınıflandırıyor (taşan bandı OK sayıyor)');
    }
  }
  drawCam();updAiUi();renderRules();
}
function updAiUi(){
  $('#aiCnt').textContent=AI.cnt;$('#aiBuf').textContent=AI.buf;$('#aiDis').textContent=AI.dis;
  const L=AI.last;
  if(AI.mode==='MANUAL'){$('#aiConf').textContent='YZ yok';$('#aiConf').style.color='var(--y)';$('#aiDec').textContent='R12 manuel mod: lazer profil sensörü + 1/10 insan kontrolü, hız %70';$('#aiBar').style.width='0%';return}
  if(!L||L.conf==null){$('#aiConf').textContent='—';$('#aiDec').textContent=AI.stopped?'YZ bypass edildi: güvenli duruş':'Hat bekliyor';$('#aiBar').style.width='0%';return}
  const c=L.conf;$('#aiConf').textContent='%'+c.toFixed(1);
  const col=!L.valid||c<85?'var(--r)':c<95?'var(--y)':'var(--g)';
  $('#aiConf').style.color=col;$('#aiBar').style.width=clamp(c,0,100)+'%';$('#aiBar').style.background=col;
  $('#aiDec').textContent=!L.valid?'Kare GEÇERSİZ (kalite metriği) → BİLİNMİYOR, manuel tampon':c<85?'Güven < %85 → karar geçersiz, manuel kontrol':`YZ: ${L.aiSays} · lazer: ${L.laser}${L.aiSays!==L.laser?' → UYUMSUZ (lazer kazanır)':''}`;
}
function drawCam(){
  const L=AI.last||{},F=AI.faults;
  const over=F.mis||(L.laser==='NOK');
  const off=(AI.cnt%7)*6;
  let s=`<defs><filter id="bl"><feGaussianBlur stdDeviation="${F.lens?4:0}"/></filter><pattern id="wd" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><rect width="16" height="16" fill="#a77b4f"/><path d="M0 4h16M0 11h16" stroke="#8f673f" stroke-width="1.4"/></pattern></defs>`;
  s+=`<g filter="url(#bl)"><rect width="640" height="360" fill="#0c0e10"/>`;
  s+=`<rect x="${-40+off}" y="120" width="560" height="140" fill="url(#wd)"/>`;
  s+=`<rect x="${-40+off}" y="104" width="560" height="18" fill="#e9e4d8"/>`;
  if(over)s+=`<rect x="${120+off}" y="96" width="160" height="12" fill="#f1ece0" stroke="#ff4d40" stroke-width="2"/><path d="M${150+off} 104 l18 -14 l18 14" fill="#f1ece0"/>`;
  s+=`<rect x="${-40+off}" y="120" width="560" height="4" fill="#d8b04a" opacity=".8"/>`;
  s+=`<g transform="translate(560,26)"><rect width="56" height="56" fill="#fff"/><rect x="4" y="4" width="22" height="22" fill="#000"/><rect x="30" y="30" width="22" height="22" fill="#000"/><rect x="30" y="4" width="10" height="10" fill="#000"/></g>`;
  s+=`</g>`;
  if(F.lens){for(let i=0;i<26;i++){const x=(i*97)%640,y=(i*53)%360,r=10+(i*7)%26;s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#8a7355" opacity=".55"/>`}s+=`<rect width="640" height="360" fill="#3a3024" opacity=".35"/>`}
  if(F.low){for(let i=0;i<120;i++){s+=`<rect x="${Math.random()*640}" y="${Math.random()*360}" width="3" height="3" fill="#fff" opacity=".25"/>`}}
  s+=`<rect x="${100+off}" y="80" width="220" height="200" fill="none" stroke="${L.valid===false?'#e8251a':(L.conf!=null&&L.conf<85)?'#e8251a':over&&L.aiSays==='OK'?'#f2c230':'#2fd36b'}" stroke-width="2.5" stroke-dasharray="10 6"/>`;
  const lab=AI.stopped?'YZ BYPASS · SAFE STATE':AI.mode==='MANUAL'?'MANUEL MOD':L.valid===false?'GEÇERSİZ KARE':L.conf!=null?`YZ: ${L.aiSays} · %${L.conf.toFixed(1)}`:'BEKLİYOR';
  s+=`<rect x="12" y="12" width="${lab.length*9+30}" height="30" rx="5" fill="#000a"/><text x="24" y="33" fill="#e7ecf0" font-size="15" font-family="JetBrains Mono, ui-monospace, monospace">${esc(lab)}</text>`;
  s+=`<text x="12" y="346" fill="#93a0ab" font-size="12" font-family="JetBrains Mono, ui-monospace, monospace">CAM-01 · panel #${AI.cnt} · ${new Date().toLocaleTimeString('tr-TR')}${F.lens?' · LENS KİRLİ':''}</text>`;
  if(M.safe||M.harm)s+=`<rect width="640" height="360" fill="#e8251a" opacity=".12"/>`;
  $('#camSvg').innerHTML=s;
}
function aiFault(k){
  AI.faults[k]=true;
  const t={lens:'Lens kirliliği enjekte edildi (toz/talaş + tutkal buharı)',mis:'Yanlış sınıflandırma tetiklendi: taşan bant "OK" sayılıyor, dozaj önerisi artıyor',low:'Güven skoru %65 civarına düşürüldü (dağılım dışı panel)'}[k];
  log('HATA ENJEKSİYONU: '+t,'sec');
  if(k==='mis'){AI.hits.add('R9');log('R9: YZ dozaj önerisi +%18 → reçete ±%10 zarfı dışında → öneri REDDEDİLDİ, reçete değerine dönüldü','warn')}
  if(!M.running&&!M.safe)start();
  renderRules();
}
function aiFix(k){
  if(k==='lens'){if(!AI.faults.lens){log('Lens zaten temiz','info');return}AI.faults.lens=false;AI.lensRun=0;log('Lens temizlendi; kalibrasyon deseni tanınıyor','ok')}
  else{AI.faults.mis=false;AI.faults.low=false;AI.lowRun=0;AI.disRun=0;log('Model doğrulama seti ile test edildi (2.000 görüntü); hata enjeksiyonları temizlendi','ok')}
  renderOvr();
}
function aiStart(){
  if(AI.stopped){log('Önce Human Override ile onay verin','warn');return}
  if(AI.mode!=='NORMAL'&&!(AI.faults.lens||AI.faults.mis||AI.faults.low)){setMode('NORMAL','normal · %95+');M.speedF=1;AI.hits.clear();log('Arıza giderildi: YZ yeniden devrede (R11), hız %100','ok');renderRules()}
  if(M.safe&&!M.harm&&!M.estop&&!M.guardOpen)reset();
  start();
}
function renderOvr(){
  const u=$('#ovrUser').value,fault=AI.faults.lens||AI.faults.mis||AI.faults.low;
  const aLock=AI.aCount>=2&&u!=='amir';
  const opts=[['A','YZ\'ye güven, normal hıza dön',fault?'Arıza sürüyor: önce lensi temizleyin / modeli doğrulayın':aLock?'Bu vardiyada 2 kez seçildi: yalnızca vardiya amiri kartı':'Son 5 panel insan kontrolünden geçti',fault||aLock],['B','YZ\'siz manuel moda geç (R12)','Hız %70, lazer + 1/10 insan kontrolü, en fazla 8 saat',false],['C','Makineyi durdurulmuş tut, proses mühendisi çağır','Hat güvenli duruşta kalır',false]];
  const cur=document.querySelector('input[name=ovo]:checked')?.value;
  $('#ovrOpts').innerHTML=opts.map(([k,t,d,dis])=>`<label class="opt ${dis?'dis':''}"><input type="radio" name="ovo" value="${k}" ${dis?'disabled':''} ${cur===k&&!dis?'checked':''}><span><b>[${k}] ${t}</b><br><span class="mut small">${d}</span></span></label>`).join('');
}
function ovrGo(){
  const u=$('#ovrUser').value,o=document.querySelector('input[name=ovo]:checked')?.value;
  if(!u){log('Human Override reddedildi: kişisel RFID kartı okutulmadı (paylaşılan hesap yok)','warn');return}
  if(!o){log('Human Override reddedildi: seçenek seçilmedi','warn');return}
  if(M.estop||M.guardOpen||M.harm){log('Katman 0: acil stop/kapak/alarm aktif. Human Override emniyet fonksiyonunu aşamaz','warn');return}
  const name=$('#ovrUser').selectedOptions[0].textContent;
  log(`HUMAN OVERRIDE: ${name} · seçenek [${o}] · fiziksel buton · SIEM'e loglandı (EP 14)`,'sec');
  AILOG.push(`${new Date().toLocaleTimeString('tr-TR')} · Human Override: ${name} · seçenek [${o}]`);
  if(o==='C'){log('Hat durdurulmuş kalıyor; proses mühendisi çağrıldı','info');return}
  AI.stopped=false;AI.lowRun=0;AI.lensRun=0;AI.disRun=0;AI.hits.clear();
  if(o==='A'){AI.aCount++;setMode('NORMAL','normal · %95+');M.speedF=1}
  else{setMode('MANUAL','manuel mod · YZ bypass · %70');M.speedF=0.7;AI.hits.add('R12')}
  $('#ovr').classList.remove('on');
  M.safe=false;M.safeWhy='';M.stbTrip=false;
  start();renderRules();renderOvr();
}

/* ---------------- Sekme 6: EP & RACI ---------------- */
