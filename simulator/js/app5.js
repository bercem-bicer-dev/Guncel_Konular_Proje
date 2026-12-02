function machLoop(t){
  const dt=Math.min(0.1,(t-mLast)/1000);mLast=t;
  mx+=M.feed*6*dt;if(mx>980)mx=-140;
  mAng=(mAng+M.rpm*0.06*dt)%360;
  const pn=document.getElementById('mPanel');if(pn)pn.setAttribute('transform',`translate(${mx.toFixed(1)},0)`);
  const a=document.getElementById('cutA');if(a)a.setAttribute('transform',`rotate(${mAng.toFixed(1)} 250 96)`);
  const b=document.getElementById('cutB');if(b)b.setAttribute('transform',`rotate(${mAng.toFixed(1)} 855 96)`);
  requestAnimationFrame(machLoop);
}

/* ---------- PL hesaplayıcı ---------- */
const CCF=[['ayr','Ayırma / segregasyon (kablo, devre)',15],['ces','Çeşitlilik (farklı teknoloji veya üretici)',20],['ger','Aşırı gerilim / akım koruması',15],['kan','Kanıtlanmış bileşenler',5],['fme','FMEA ile ortak arıza analizi',5],['yet','Tasarımcı yetkinliği / eğitimi',5],['emc','EMC bağışıklığı',25],['cev','Diğer çevresel etkiler (ısı, titreşim, nem)',10]];
const T7={B:{none:{L:'a',M:'b',H:null}},'1':{none:{L:null,M:null,H:'c'}},'2':{low:{L:'a',M:'b',H:'c'},med:{L:'b',M:'c',H:'d'}},'3':{low:{L:'b',M:'c',H:'d'},med:{L:'c',M:'d',H:'d'}},'4':{high:{L:null,M:null,H:'e'}}};
const PFHR={a:'≥ 10⁻⁵ … < 10⁻⁴',b:'≥ 3×10⁻⁶ … < 10⁻⁵',c:'≥ 10⁻⁶ … < 3×10⁻⁶',d:'≥ 10⁻⁷ … < 10⁻⁶',e:'≥ 10⁻⁸ … < 10⁻⁷'};
const CH0=[['RFID kilitli switch · Schmersal AZM400 (kilitleme)','1.8e-9','e'],['2 endüktif duruş sensörü · Kat. 4 (Ek K)','2.47e-8','e'],['F-DI modülü (varsayım)','1.0e-9','e'],['Safety PLC · S7-1500F (< 1E-09)','1.0e-9','e'],['F-DQ modülü (varsayım)','1.0e-9','e'],['Sürücü STO · SEW (PL e, Kat. 3)','2.5e-9','e']];
let CH=CH0.map(r=>r.slice());
function buildPL(){
  $('#plCCF').innerHTML=CCF.map(c=>`<label><input type="checkbox" data-ccf="${c[0]}" ${['ayr','ces','ger','fme','yet','emc'].includes(c[0])?'checked':''}> ${esc(c[1])} <b class="mono" style="margin-left:auto">${c[2]}</b></label>`).join('');
  renderChain();calcPL();renderSF();
}
function calcPL(){
  const cat=$('#plCat').value,R=$('#plR').value,dc=+$('#plDC').value;
  const ms=['#plM1','#plM2','#plM3'].map(x=>+$(x).value).filter(v=>v>0);
  const cap=cat==='4'?2500:100;
  let mt=ms.length?1/ms.reduce((a,v)=>a+1/v,0):0;const mtC=Math.min(mt,cap);
  const mb=mtC>=30?'H':mtC>=10?'M':mtC>=3?'L':null;
  const db=dc>=99?'high':dc>=90?'med':dc>=60?'low':'none';
  const ccf=CCF.filter(c=>document.querySelector(`[data-ccf=${c[0]}]`)?.checked).reduce((a,c)=>a+c[2],0);
  const msg=[];let pl=null;
  if(!mb)msg.push('Kanal MTTFd en az 3 yıl olmalı.');
  else{
    let dcU=db;
    if(cat==='B'||cat==='1')dcU='none';
    if(cat==='4'&&db!=='high')msg.push('Kategori 4, DCavg yüksek (≥ %99) gerektirir.');
    if((cat==='2'||cat==='3')&&db==='none')msg.push(`Kategori ${cat}, en az düşük DCavg (≥ %60) gerektirir.`);
    if((cat==='2'||cat==='3')&&db==='high')dcU='med';
    if(['2','3','4'].includes(cat)&&ccf<65)msg.push(`CCF puanı ${ccf} < 65: Kategori ${cat} için yetersiz.`);
    pl=T7[cat]?.[dcU]?.[mb]??null;
    if(cat==='4'&&db!=='high')pl=null;
    if(['2','3','4'].includes(cat)&&ccf<65)pl=null;
    if(pl==null&&!msg.length)msg.push(`Bu kombinasyon (Kategori ${cat}, MTTFd ${({L:'düşük',M:'orta',H:'yüksek'})[mb]}) basitleştirilmiş yöntemde tanımlı değil.`);
  }
  let pfhK=null;
  if(pl&&cat==='4'&&db==='high'&&mtC>=100)pfhK=mtC>100?'≤ 2,47×10⁻⁸ (100 yıl değeri, güvenli tarafta)':'2,47×10⁻⁸ (Ek K)';
  if(pl&&cat==='3'&&(db==='med'||db==='high')&&mb==='H'&&mtC>=100){pl='e';pfhK='4,29×10⁻⁸ (Ek K, Kat. 3 · DC orta · 100 yıl)'}
  const ok=pl&&pl>=R;
  $('#plOut').innerHTML=`<div><small>Kanal MTTFd</small><b>${mt?Math.round(mt).toLocaleString('tr-TR'):'—'}</b><small>${mt>cap?`hesapta ${cap} yıl (üst sınır)`:''} ${mb?['','düşük','orta','yüksek'][{L:1,M:2,H:3}[mb]]:''}</small></div><div><small>DCavg</small><b>%${dc}</b><small>${({none:'yok',low:'düşük',med:'orta',high:'yüksek'})[db]}</small></div><div><small>CCF puanı</small><b style="color:${ccf>=65?'var(--g)':'var(--r)'}">${ccf}</b><small>en az 65</small></div><div style="border-color:${pl?(ok?'var(--g)':'var(--r)'):'var(--ln)'}"><small>Ulaşılan PL</small><b style="color:${pl?(ok?'var(--g)':'var(--r)'):'var(--mut)'}">${pl?'PL '+pl:'—'}</b><small>${pfhK?'PFHd '+pfhK:pl?'PFHd '+PFHR[pl]+' /saat':''}</small></div><div><small>Gerekli PLr</small><b>PL ${R}</b><small>${pl?(ok?'✓ karşılanıyor':'✕ karşılanmıyor'):''}</small></div>`;
  $('#plMsg').textContent=msg.join(' ')||(ok?`Kategori ${cat} + MTTFd yüksek + DCavg ${({low:'düşük',med:'orta',high:'yüksek'})[db]||'yok'} + CCF ${ccf} → PL ${pl}.`:'');
  $('#plMsg').style.color=msg.length?'var(--y)':'var(--mut)';
}
const plOf=v=>v<1e-7&&v>0?'e':v<1e-6?'d':v<3e-6?'c':v<1e-5?'b':v<1e-4?'a':'—';
function renderChain(){
  $('#plChain').innerHTML=`<thead><tr><th>Alt sistem</th><th>PFHd (1/saat)</th><th>PL</th></tr></thead><tbody>${CH.map((r,i)=>`<tr><td><input data-ch="${i}" data-f="0" value="${esc(r[0])}" aria-label="Alt sistem adı"></td><td><input data-ch="${i}" data-f="1" value="${esc(r[1])}" inputmode="decimal" aria-label="PFHd"></td><td><select data-ch="${i}" data-f="2" style="background:var(--p3);border:1px solid var(--ln2);border-radius:6px;padding:8px;min-height:40px">${['a','b','c','d','e'].map(x=>`<option ${x===r[2]?'selected':''}>${x}</option>`).join('')}</select></td></tr>`).join('')}</tbody>`;
  calcChain();
}
function calcChain(){
  const vals=CH.map(r=>parseFloat(String(r[1]).replace(',','.'))).filter(v=>v>0);
  const sum=vals.reduce((a,v)=>a+v,0),pl=plOf(sum),minPL=CH.map(r=>r[2]).sort()[0],R=$('#plR').value;
  const fin=pl!=='—'&&minPL<pl?minPL:pl;const ok=fin!=='—'&&fin>=R;
  $('#plChainOut').innerHTML=`<div><small>Toplam PFHd</small><b>${sum?sum.toExponential(2).replace('.',','):'—'}</b><small>1/saat</small></div><div><small>Toplamdan PL</small><b>${pl==='—'?'—':'PL '+pl}</b><small>${pl!=='—'?PFHR[pl]:''}</small></div><div><small>En düşük alt sistem</small><b>PL ${minPL}</b><small>zincir bunu aşamaz</small></div><div style="border-color:${ok?'var(--g)':'var(--r)'}"><small>SF sonucu</small><b style="color:${ok?'var(--g)':'var(--r)'}">${fin==='—'?'—':'PL '+fin}</b><small>PLr ${R}: ${ok?'✓':'✕'}</small></div>`;
}

const LOG3=['F-DI modülü (V)','1.0e-9','e'],CPU=['Safety PLC · S7-1500F (< 1E-09)','1.0e-9','e'],DQ=['F-DQ modülü (V)','1.0e-9','e'],STO=['Sürücü STO · SEW (PL e, Kat. 3)','2.5e-9','e'];
const SFT=[
 ['SF1 Acil durdurma','d',[['E-Stop 3SU1 · 2 NC, Kat. 3 (Ek K)','4.29e-8','e'],LOG3,CPU,DQ,['K1/K2 kontaktör 3RT2 · Kat. 4 (Ek K)','2.47e-8','e'],STO]],
 ['SF2 Kapak kilidi + duruş','e',null],
 ['SF3 Frenli duruş','d',[['2 endüktif duruş sensörü · Kat. 4 (Ek K)','2.47e-8','e'],LOG3,CPU,DQ,STO]],
 ['SF4 Işık perdesi','d',[['SICK deTec4 · Tip 4','1.53e-8','e'],LOG3,CPU,DQ,STO]],
 ['SF5 Aşırı sıcaklık (STB)','d',[['JUMO STB + prob (V, en kötü durum)','1.0e-7','d'],['Isıtıcı kontaktörleri · Kat. 3 (Ek K)','4.29e-8','e']]],
 ['SF6 Giyotin tahliyesi','d',[['Schmersal AZM400 (kilitleme)','1.0e-9','e'],LOG3,CPU,DQ,['Festo MS6-SV emniyet valfi','4.29e-8','e']]],
 ['SF7 Baskı merdanesi tahliyesi','c',[['Schmersal AZM400 (kilitleme)','1.0e-9','e'],LOG3,CPU,DQ,['Festo MS6-SV emniyet valfi','4.29e-8','e']]],
 ['SF8 Ayar modu + SLS','d','Alt sistem yöntemi: en düşük PL d (sürücü SLS PL d, Kat. 3)','d'],
 ['SF9 Emiş kilidi','b','Akış anahtarı · Kat. B, MTTFd orta (V)','b'],
 ['SF10 Yeniden başlamanın önlenmesi','d','Reset butonu + F-DI · Kat. 2, DC orta (V)','d']];
function sfRow(r,i){
  if(r[2]===null||Array.isArray(r[2])){const ch=r[2]||CH0;const sum=ch.reduce((a,x)=>a+parseFloat(x[1]),0);const pl=plOf(sum);
    return `<tr><td>${esc(r[0])}</td><td class="mono">${sum.toExponential(2).replace('.',',')}</td><td>PL ${pl}</td><td>PL ${r[1]}</td><td>${pl>=r[1]?'✓':'✗'}</td><td><button class="btn" data-act="sfLoad" data-v="${i}">Yükle</button></td></tr>`}
  return `<tr><td>${esc(r[0])}</td><td class="small">${esc(r[2])}</td><td>PL ${r[3]}</td><td>PL ${r[1]}</td><td>${r[3]>=r[1]?'✓':'✗'}</td><td></td></tr>`}
function renderSF(){$('#sfTbl').innerHTML=`<thead><tr><th>SF</th><th>Toplam PFHd (1/saat)</th><th>Ulaşılan</th><th>PLr</th><th></th><th></th></tr></thead><tbody>${SFT.map(sfRow).join('')}</tbody>`}
function sfLoad(i){const r=SFT[i];CH=(r[2]||CH0).map(x=>x.slice());$('#plR').value=r[1];renderChain();calcPL();log(`PL hesaplayıcı: ${r[0]} zinciri yüklendi`,'info')}
function plPreset(v){
  if(v==='sf2'){$('#plCat').value='4';$('#plM1').value='1643';$('#plM2').value='';$('#plM3').value='';$('#plDC').value='99';$('#plR').value='e';document.querySelectorAll('[data-ccf]').forEach(c=>c.checked=['ayr','ces','ger','fme','yet','emc'].includes(c.dataset.ccf));CH=CH0.map(r=>r.slice());renderChain()}
  else{$('#plCat').value='3';$('#plM1').value='150';$('#plM2').value='80';$('#plM3').value='';$('#plDC').value='92';$('#plR').value='d';document.querySelectorAll('[data-ccf]').forEach(c=>c.checked=['ayr','ger','kan','fme','emc','cev'].includes(c.dataset.ccf))}
  calcPL();calcChain();log(`PL hesaplayıcı: ${v==='sf2'?'SF2 duruş sensörleri ön ayarı':'Kategori 3 örneği'} yüklendi`,'info');
}

/* ---------- Mevcut vs Hedef ---------- */
let cmpSel='T4',cmpBusy=false;
const SAFEMSG={T1:'VE kapısı: komut ∧ emniyet izni = 0 → giyotin hareketsiz, pnömatik tahliye (SF6)',T2:'Sürücü emniyet CRC\'si ≠ referans → STO (SF11)',T3:'F-imza ≠ mühürlü referans → start engeli (SF11)',T4:'Bağımsız STB 230 °C\'de ısıtıcıyı kesti (SF5)'};
const METER={T1:['Giyotin bıçağı','üst nokta','alt nokta (kesim)',0,100,0,'%'],T2:['Jog besleme hızı','2 m/dk','25 m/dk',2,25,0,' m/dk'],T3:['Kapak kilidi açılma devri','10 d/dk','3.000 d/dk',10,3000,10,' d/dk'],T4:['Tutkal sıcaklığı','200 °C','285 °C',200,285,230,' °C']};
function simulate(id,sec){
  const p=PROF[id],steps=[];let blocked=-1;const si=p.nodes.findIndex(x=>x[2]==='S');
  for(let i=0;i<si;i++){const nd=p.nodes[i];if(nd[2]&&sec[nd[2]]){steps.push({i,st:'block',m:nd[3]});blocked=i;break}steps.push({i,st:'pass'})}
  if(blocked>=0)for(let i=blocked+1;i<si;i++)steps.push({i,st:'hyp'});
  const safe=!!sec.iso;
  steps.push({i:si,st:safe?'safe':'pass',m:safe?SAFEMSG[id]:'Safety PLC izole değil: emniyet parametresi/programı değişti'});
  steps.push({i:p.nodes.length-1,st:safe?'safe':'harm',m:safe?'Fiziksel zarar yok · güvenli duruş':p.result});
  return{steps,blocked,safe,r:risk(id,sec)};
}
function cmpSide(el,title,sec,res,k){
  const p=PROF[cmpSel],m=METER[cmpSel],r=res?res.r:risk(cmpSel,sec),b=band(r.R),n=TOG.filter(t=>sec[t[0]]).length;
  const items=p.nodes.map((nd,i)=>{const s=res&&res.shown[i];const cls=s?s.st:'';const led=!s?'':s.st==='block'||s.st==='safe'?'g':s.st==='hyp'?'y':'r';
    const lab=!s?'':s.st==='block'?'BLOKLANDI':s.st==='hyp'?'varsayımsal sızma':s.st==='safe'?'GÜVENLİ':s.st==='harm'?'ZARAR':'geçildi';
    return `<li class="${cls}"><span class="led ${led}"></span><span><b>${esc(nd[0])}</b> <span class="mut">${esc(nd[1])}</span>${lab?` · <b>${lab}</b>`:''}${s&&s.m?`<br><span class="small">${esc(s.m)}</span>`:''}</span></li>`}).join('');
  const mv=res?res.mv:m[3];const pct=(mv-m[3])/(m[4]-m[3])*100;
  const out=res&&res.done?`<div class="out ${res.safe?'safe':'harm'}"><b>${res.safe?'GÜVENLİ DURUM':'FİZİKSEL ZARAR'}</b><br><span class="small">${esc(res.safe?SAFEMSG[cmpSel]:p.result)}</span></div>`:`<div class="out"><span class="mut small">Sonuç bekleniyor</span></div>`;
  el.innerHTML=`<header style="margin:0"><h2>${title}</h2><span class="pill ${n===TOG.length?'g':'r'}">${n}/${TOG.length} savunma</span></header>
  <div class="score"><div><small>L</small><b>${r.L}</b></div><div><small>S</small><b style="color:var(--r)">${r.S}</b></div><div><small>E</small><b>${r.E}</b></div><div style="border-color:${bandCol(r.R)}"><small>Skor</small><b>${r.R}</b></div></div>
  <ol>${items}</ol>
  <div><div class="lbl small mut" style="display:flex;justify-content:space-between"><span>${m[0]}</span><span class="mono">${Math.round(mv).toLocaleString('tr-TR')}${m[6]}</span></div><div class="bar" style="height:14px;margin-top:4px"><i style="width:${Math.max(2,pct)}%;background:${res&&res.done&&!res.safe?'var(--r)':res&&res.safe&&res.done?'var(--g)':'var(--c)'}"></i></div></div>
  ${out}`;
}
const SEC0=Object.fromEntries(Object.keys(SEC).map(k=>[k,false])),SEC1=Object.fromEntries(Object.keys(SEC).map(k=>[k,true]));
let cmpRes=[null,null];
function renderCmp(){
  $('#cmpProf').innerHTML=Object.entries(PROF).map(([k,p])=>`<button class="prof" data-act="cmpProf" data-k="${k}" aria-pressed="${k===cmpSel}"><b>${k} · ${p.name}</b><span>${esc(p.result)}</span></button>`).join('');
  cmpSide($('#cmpL'),'Mevcut mimari',SEC0,cmpRes[0]);cmpSide($('#cmpR'),'Hedef mimari',SEC1,cmpRes[1]);
}
async function animSide(ix,sec){
  const sim=simulate(cmpSel,sec),m=METER[cmpSel];
  const res={shown:{},mv:m[3],done:false,safe:sim.safe,r:sim.r};cmpRes[ix]=res;
  for(const st of sim.steps){
    if(st.i===PROF[cmpSel].nodes.length-1){
      const target=sim.safe?m[5]:m[4],from=res.mv,N=18;
      for(let k=1;k<=N;k++){res.mv=from+(target-from)*k/N;renderCmp();await sleep(70)}
      if(sim.safe&&cmpSel==='T4'){for(let k=1;k<=8;k++){res.mv=230-(k*3);renderCmp();await sleep(70)}}
    }
    res.shown[st.i]=st;renderCmp();await sleep(st.st==='hyp'?260:420);
  }
  res.done=true;renderCmp();
}
async function runCmp(){
  if(cmpBusy)return;cmpBusy=true;$('#bCmp').disabled=true;cmpRes=[null,null];
  log(`=== KARŞILAŞTIRMA: ${cmpSel} ${PROF[cmpSel].name} · mevcut (0/${TOG.length}) vs hedef (${TOG.length}/${TOG.length}) ===`,'sec');
  await Promise.all([animSide(0,SEC0),animSide(1,SEC1)]);
  const a=simulate(cmpSel,SEC0),b=simulate(cmpSel,SEC1);
  log(`Karşılaştırma sonucu ${cmpSel}: mevcut → ${a.safe?'güvenli':'FİZİKSEL ZARAR'} (${a.r.R}) · hedef → ${b.safe?'güvenli duruş':'zarar'} (${b.r.R})`,'ok');
  cmpBusy=false;$('#bCmp').disabled=false;
}

/* ---------------- Ortak ---------------- */
function renderAll(){renderToggles();renderDec();renderHeat();if(!cmpBusy&&$('#cmpL'))renderCmp();renderPath();renderTopo();renderProfiles();renderTele();if(!busy)renderOvr()}
function showTab(id){if(id==='t6')setTimeout(renderRep,0);$$('.pane').forEach(p=>p.classList.toggle('on',p.id===id));$$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===id));try{history.replaceState(null,'','#'+id)}catch(e){}}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act],[data-tab]');if(!b)return;
  if(b.dataset.tab){showTab(b.dataset.tab);return}
  const a=b.dataset.act,k=b.dataset.k;
  switch(a){
    case'start':start();break;
    case'stop':stop();break;
    case'reset':reset();break;
    case'estop':estop();break;
    case'guard':guard();break;
    case'tog':SEC[k]=!SEC[k];log(`Güvenlik anahtarı: ${TOG.find(t=>t[0]===k)[1]} → ${SEC[k]?'AÇIK':'KAPALI'}`,'sec');if(k==='iso'&&!SEC.iso&&M.stbTrip){M.stbTrip=false}renderAll();break;
    case'preset':{const v=b.dataset.v==='1';for(const x in SEC)SEC[x]=v;DEC.hesap=v?1:0;DEC.kayit=v?1:0;log(v?'Hedef mimari yüklendi: tüm savunma katmanları AÇIK':'Mevcut (savunmasız) mimari yüklendi: tüm katmanlar KAPALI',v?'ok':'warn');renderAll();break}
    case'prof':if(!busy){selP=k;chainSt={};chainPos=-1;renderProfiles()}break;
    case'attack':attack();break;
    case'ir':runIR();break;
    case'cve':if(!cveBusy){selC=+k;renderCveList()}break;
    case'cveRun':runCve();break;
    case'craStart':craStart();break;
    case'craPause':CRA.paused=!CRA.paused;CRA.last=performance.now();renderCra();break;
    case'craReset':Object.assign(CRA,{on:false,paused:false,h:0,patchAt:null,patchProg:0,done:{},sent:{}});$('#craPrev').textContent='Bir görev kartını gönderdiğinizde SRP bildiriminin önizlemesi burada görünür.';$('#prevTitle').textContent='Bildirim Önizlemesi';renderCra();break;
    case'craSend':craSend(k);break;
    case'copyPrev':{const t=$('#craPrev').textContent;try{navigator.clipboard.writeText(t).then(()=>log('Önizleme panoya kopyalandı','ok'),()=>log('Kopyalama izni verilmedi','warn'))}catch(err){log('Kopyalama desteklenmiyor','warn')}break}
    case'aiFault':aiFault(b.dataset.v);break;
    case'aiFix':aiFix(b.dataset.v);break;
    case'aiStart':aiStart();break;
    case'ovrGo':ovrGo();break;
    case'epReset':EP=EP0.map(e=>e[1]);save();renderEP();log('Evidence Pack Lab 7 sonu değerlerine döndü','info');break;
    case'raci':{const i=+b.dataset.i,j=+b.dataset.j;RACI[i][j]=CYC[(CYC.indexOf(RACI[i][j])+1)%CYC.length];save();renderRACI();break}
    case'raciReset':RACI=RACI0.map(r=>r[1].split(' '));save();renderRACI();break;
    case'clearLog':logEl.innerHTML='';break;
    case'dec':setDec(k,+b.dataset.v);break;
    case'hmDot':if(PROF[k]&&!busy){selP=k;chainSt={};chainPos=-1;renderProfiles();log(`Isı haritası: ${k} seçildi`,'info')}else if(EXTRA[k]){const r=risk(k);log(`${k} · ${EXTRA[k].name}: ${r.L}×${r.S}×${r.E} = ${r.R}`,'info')}break;
    case'plPreset':plPreset(b.dataset.v);break;
    case'sfLoad':sfLoad(+b.dataset.v);break;
    case'cmpProf':if(!cmpBusy){cmpSel=k;cmpRes=[null,null];renderCmp()}break;
    case'cmpRun':runCmp();break;
    case'pkPause':pkPaused=!pkPaused;b.textContent=pkPaused?'Devam':'Duraklat';renderPk();break;
    case'tour':tourGo(tourI<0?0:tourI);break;
    case'tourNext':if(tourI>=TOUR.length-1){$('#tour').classList.remove('on');tourI=-1;log('Sunum modu tamamlandı','ok')}else tourGo(tourI+1);break;
    case'tourPrev':tourGo(tourI-1);break;
    case'tourRun':tourGo(tourI);break;
    case'tourClose':$('#tour').classList.remove('on');break;
    case'repRefresh':renderRep();break;
    case'repCopy':{renderRep();const t=$('#sessRep').textContent;try{navigator.clipboard.writeText(t).then(()=>log('Oturum raporu panoya kopyalandı','ok'),()=>log('Kopyalama izni verilmedi: metni seçip kopyalayın','warn'))}catch(err){log('Kopyalama desteklenmiyor: metni seçip kopyalayın','warn')}break}
    case'ackAlarm':$('#alarm').classList.remove('on');log('Alarm onaylandı (kaynak giderilmedi: olay müdahalesi gerekli)','info');break;
  }
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.act==='craChk'){CRA.done[t.dataset.k]=t.checked;renderCra()}
  if(t.dataset.act==='ep'){EP[+t.dataset.k]=+t.value;save();renderEP();log(`Evidence Pack ${String(+t.dataset.k+1).padStart(2,'0')} ${EP0[+t.dataset.k][0]} → ${ST[+t.value]}`,'info')}
  if(t.id==='ovrUser'||t.name==='ovo')renderOvr();
  if(t.id==='pkF')renderPk();
});
document.addEventListener('input',e=>{const t=e.target;
  if(['plCat','plM1','plM2','plM3','plDC','plR'].includes(t.id)||t.dataset.ccf){calcPL();calcChain()}
  if(t.dataset.ch!=null){CH[+t.dataset.ch][+t.dataset.f]=t.value;calcChain()}
});
$('#tgModbus').addEventListener('click',()=>{modbusSrv=!modbusSrv;$('#tgModbus').setAttribute('aria-checked',modbusSrv);log(`EdgeMaster Modbus sunucu modu → ${modbusSrv?'AÇIK (TCP/502 dinliyor)':'KAPALI'}`,'sec')});

/* ---------------- Başlangıç ---------------- */
renderQ8();buildPL();renderAll();renderCmp();renderPk();renderMach();requestAnimationFrame(machLoop);renderIR();renderCveList();renderCra();renderRules();setMode('NORMAL','normal · %95+');drawCam();updAiUi();renderEP();renderRACI();renderRep();
const h0=(location.hash||'').slice(1);if(['t1','t2','t3','t4','t5','t6','t7'].includes(h0))showTab(h0);
log('Dijital ikiz başlatıldı · KBM-4500 · mevcut (savunmasız) mimari yüklü','info');
log('İpucu: Reset → Başlat ile üretime geçin; Sekme 1\'de güvenlik anahtarlarını değiştirip Sekme 2\'de saldırı deneyin','info');
setInterval(tick,200);
setInterval(()=>{renderPath()},600);
setInterval(aiPanel,900);
setInterval(bgTraffic,900);
setInterval(craLoop,100);
