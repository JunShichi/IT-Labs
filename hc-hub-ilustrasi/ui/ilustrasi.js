/* HC Hub: ilustrasi pengerjaan tiket untuk halaman detail tiket (Portal Anggota dan Portal Admin).
   SVG buatan sendiri, tanpa aset pihak ketiga. Adegan dipilih dari jenis kendala, gerakan dari status.
   Pakai: el.innerHTML = ILUSTRASI.html({kendala, status, persen?, catatan?, penangan?, catatanTerakhir?})
   - kendala: label kendala HC Hub, mis. "Aplikasi dan Sistem"
   - status : label status HC Hub, mis. "Diproses" atau "Minta info pemohon"
   - persen : opsional; bila kosong dihitung dari status dan jumlah catatan penangan
   Semua teks dari server di-escape. Butuh ilustrasi.css. */
(function(){'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const JENIS={
 perangkat:{label:'Perangkat',tahap:['Diagnosa','Perbaikan','Uji perangkat']},
 aplikasi:{label:'Aplikasi dan Sistem',tahap:['Periksa log','Bersihkan & perbaiki','Uji aplikasi']},
 akun:{label:'Akun dan Akses',tahap:['Cek identitas','Atur akses','Uji masuk']},
 lainnya:{label:'Lainnya',tahap:['Pahami kebutuhan','Kerjakan','Tinjau hasil']}
};

/* label kendala HC Hub -> kunci adegan */
function jenis(k){
 const s=String(k||'').toLowerCase();
 if(/perangkat|laptop|printer|jaringan|konektivitas/.test(s))return 'perangkat';
 if(/aplikasi|sistem|software|office/.test(s))return 'aplikasi';
 if(/akun|akses|sandi|login/.test(s))return 'akun';
 return 'lainnya';
}
/* label status HC Hub -> kunci status */
function status(v){
 const s=String(v||'').toLowerCase();
 if(/selesai/.test(s))return 'selesai';
 if(/tolak|batal/.test(s))return 'ditolak';
 if(/menunggu|info/.test(s))return 'menunggu';
 if(/pending|kendala|tunda/.test(s))return 'pending';
 if(/proses|dikerjakan/.test(s))return 'diproses';
 return 'baru';
}
/* persen otomatis: Baru 5, Diproses 30 + 20 per catatan penangan (maks 90), Selesai 100 */
function persen(st,catatan){
 if(st==='selesai')return 100;
 if(st==='baru')return 5;
 if(st==='ditolak')return 0;
 return Math.min(90,30+20*Math.max(0,catatan|0));
}
function tahap(st,p){
 if(st==='baru'||st==='ditolak')return 0;
 if(st==='selesai')return 3;
 return p<40?1:p<70?2:3;
}

/* potongan gambar yang dipakai bersama */
const LATAR='<rect class="f-soft" width="320" height="180" opacity=".5"/>';
const jam=(x,y)=>`<g class="q"><circle class="f-w s-ink3" stroke-width="2" cx="${x}" cy="${y}" r="12"/><g class="sp a-clock"><circle class="nf" cx="${x}" cy="${y}" r="9"/><rect class="f-ink3" x="${x-1}" y="${y-8}" width="2" height="8" rx="1"/></g><rect class="f-ink3" x="${x-1}" y="${y-1}" width="6" height="2" rx="1"/></g>`;
const centang=(x,y,r)=>`<circle class="f-ok" cx="${x}" cy="${y}" r="${r}"/><path class="nf s-w" stroke-width="${(r/4.5).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" d="M${x-r*.42} ${y}l${r*.3} ${r*.3}l${r*.56} ${-r*.6}"/>`;
const kilau=(x,y,s,c)=>`<path class="${c}" d="M${x} ${y-s}l${s*.3} ${s*.7}l${s*.7} ${s*.3}l${-s*.7} ${s*.3}l${-s*.3} ${s*.7}l${-s*.3} ${-s*.7}l${-s*.7} ${-s*.3}l${s*.7} ${-s*.3}z"/>`;

const ADEGAN={
 /* Perangkat: laptop di meja servis. Diagnosa = pemindai di layar, Perbaikan = obeng dan kipas berputar, Uji = grafik naik turun */
 perangkat:()=>`${LATAR}
<rect class="f-line" x="30" y="140" width="260" height="10" rx="5"/>
<g class="t2"><g class="sp a-bob"><rect class="f-a" x="50" y="84" width="10" height="26" rx="4"/><rect class="f-ink3" x="53.5" y="108" width="3" height="24" rx="1.5"/></g></g>
<rect class="f-ink" x="96" y="36" width="128" height="84" rx="8"/>
<rect class="f-a" x="102" y="42" width="116" height="72" rx="4" opacity=".3"/>
<path class="f-w s-ink3" stroke-width="1.5" stroke-linejoin="round" d="M82 120H238L250 136H70Z"/>
<rect class="f-line" x="140" y="125" width="40" height="6" rx="3"/>
<g class="nofin" opacity=".55"><rect class="f-w" x="110" y="50" width="52" height="4" rx="2"/><rect class="f-w" x="110" y="58" width="34" height="4" rx="2"/></g>
<g class="run1"><rect class="f-d sp a-scan" x="102" y="44" width="116" height="3" rx="1.5"/><circle class="f-d a-pulse" cx="206" cy="54" r="4"/></g>
<g class="run2"><circle class="nf s-w sp a-spin" stroke-width="4" stroke-linecap="round" stroke-dasharray="36 100" cx="160" cy="84" r="14"/></g>
<g class="run3"><rect class="f-ok sp a-bar" x="131" y="72" width="10" height="34" rx="2"/><rect class="f-d sp a-bar" style="animation-delay:.2s" x="147" y="72" width="10" height="34" rx="2"/><rect class="f-ok sp a-bar" style="animation-delay:.4s" x="163" y="72" width="10" height="34" rx="2"/><rect class="f-d sp a-bar" style="animation-delay:.6s" x="179" y="72" width="10" height="34" rx="2"/></g>
${jam(160,84)}
<g class="t2"><rect class="f-w s-line" stroke-width="1.5" x="252" y="104" width="38" height="36" rx="8"/><g class="sp a-fan"><circle class="f-soft" cx="271" cy="122" r="13"/><ellipse class="f-a" opacity=".75" cx="271" cy="115" rx="4" ry="7"/><ellipse class="f-a" opacity=".75" cx="271" cy="115" rx="4" ry="7" transform="rotate(120 271 122)"/><ellipse class="f-a" opacity=".75" cx="271" cy="115" rx="4" ry="7" transform="rotate(240 271 122)"/></g><circle class="f-ink3" cx="271" cy="122" r="3"/></g>
<g class="fin">${centang(160,78,18)}${kilau(78,62,8,'f-d')}${kilau(244,50,6,'f-ok')}</g>`,

 /* Aplikasi dan Sistem: jendela aplikasi. Periksa = kaca pembesar di baris log, Perbaiki = roda gigi dan cache terhapus, Uji = baris log hijau */
 aplikasi:p=>`${LATAR}
<rect class="f-w s-line" stroke-width="1.5" x="48" y="24" width="224" height="134" rx="12"/>
<path class="f-soft" d="M49 36a11 11 0 0 1 11-11h200a11 11 0 0 1 11 11v8H49z"/>
<circle class="f-b" opacity=".55" cx="62" cy="34" r="3"/><circle class="f-c" opacity=".55" cx="72" cy="34" r="3"/><circle class="f-a" opacity=".55" cx="82" cy="34" r="3"/>
<rect class="f-soft" x="58" y="52" width="44" height="96" rx="6"/>
<rect class="f-line" x="66" y="62" width="28" height="5" rx="2.5"/><rect class="f-line" x="66" y="74" width="22" height="5" rx="2.5"/><rect class="f-line" x="66" y="86" width="26" height="5" rx="2.5"/>
<rect class="f-line" x="114" y="56" width="132" height="5" rx="2.5"/><rect class="f-line" x="114" y="66" width="100" height="5" rx="2.5"/><rect class="f-line" x="114" y="76" width="140" height="5" rx="2.5"/><rect class="f-line" x="114" y="86" width="88" height="5" rx="2.5"/><rect class="f-line" x="114" y="96" width="116" height="5" rx="2.5"/>
<rect class="f-bad pre3" opacity=".5" x="114" y="76" width="140" height="5" rx="2.5"/>
<g class="pre3"><rect class="f-b sp a-clear" fill-opacity=".6" x="114" y="110" width="16" height="16" rx="4"/><rect class="f-b sp a-clear" style="animation-delay:.3s" fill-opacity=".6" x="136" y="110" width="16" height="16" rx="4"/><rect class="f-b sp a-clear" style="animation-delay:.6s" fill-opacity=".6" x="158" y="110" width="16" height="16" rx="4"/></g>
<g class="run1"><g class="sp a-scanx"><circle class="f-w s-a" fill-opacity=".65" stroke-width="3" cx="124" cy="78" r="10"/><path class="nf s-a" stroke-width="3.5" stroke-linecap="round" d="M131 85l8 8"/></g></g>
<g class="run3">${[56,66,76,86,96].map((y,i)=>`<circle class="f-ok a-dot" style="animation-delay:${(i*.15).toFixed(2)}s" cx="108" cy="${y+2.5}" r="2.5"/>`).join('')}</g>
<g class="t3"><rect class="f-line" x="114" y="136" width="140" height="7" rx="3.5"/><rect class="f-ok" x="114" y="136" width="${Math.round(140*p/100)}" height="7" rx="3.5"/></g>
<g class="t2"><g class="sp a-gear"><circle class="nf s-a" stroke-width="7" stroke-dasharray="4.2 3.6" cx="270" cy="28" r="13"/><circle class="f-w s-a" stroke-width="3" cx="270" cy="28" r="6"/></g></g>
${jam(206,118)}
<g class="fin">${centang(214,114,18)}${kilau(30,52,7,'f-d')}${kilau(294,70,6,'f-ok')}</g>`,

 /* Akun dan Akses: kartu identitas, sakelar hak akses, gembok. Cek = bingkai pemindai, Atur = sakelar menyala, Uji = kunci masuk dan gembok terbuka */
 akun:()=>`${LATAR}
<rect class="f-w s-line" stroke-width="1.5" x="30" y="42" width="128" height="88" rx="12"/>
<path class="f-a" opacity=".16" d="M31 54a11 11 0 0 1 11-11h104a11 11 0 0 1 11 11v6H31z"/>
<circle class="f-soft" cx="62" cy="94" r="18"/><circle class="f-a" opacity=".6" cx="62" cy="88" r="6.5"/><path class="f-a" opacity=".6" d="M50 106a12 10 0 0 1 24 0z"/>
<rect class="f-line" x="90" y="84" width="54" height="5" rx="2.5"/><rect class="f-line" x="90" y="96" width="42" height="5" rx="2.5"/><rect class="f-line" x="90" y="108" width="30" height="5" rx="2.5"/>
<g class="run1"><rect class="nf s-a a-pulse" stroke-width="2" stroke-dasharray="7 6" x="24" y="36" width="140" height="100" rx="16"/><rect class="f-d sp a-scan2" x="36" y="64" width="116" height="3" rx="1.5"/></g>
${[56,80,104].map((y,i)=>`<g class="tg t2"><rect class="f-line tr" style="animation-delay:${(i*.45).toFixed(2)}s" x="178" y="${y}" width="32" height="16" rx="8"/><circle class="f-w s-line kn" style="animation-delay:${(i*.45).toFixed(2)}s" stroke-width="1.5" cx="186" cy="${y+8}" r="6"/><rect class="f-line" x="216" y="${y+5}" width="22" height="6" rx="3"/></g>`).join('')}
<g class="t3"><path class="nf s-ink3 sp sh" stroke-width="5" stroke-linecap="round" d="M254 97v-9a12 12 0 0 1 24 0v9"/><rect class="f-a" x="246" y="96" width="40" height="32" rx="7"/><circle class="f-w" cx="266" cy="109" r="4"/><rect class="f-w" x="264.5" y="111" width="3" height="8" rx="1.5"/></g>
<g class="run3"><g class="sp a-key"><circle class="nf s-c" stroke-width="4" cx="301" cy="112" r="7"/><rect class="f-c" x="272" y="110" width="23" height="4" rx="2"/><rect class="f-c" x="278" y="114" width="4" height="5" rx="1"/></g></g>
${jam(266,58)}
<g class="fin">${centang(150,46,13)}${kilau(298,52,6,'f-ok')}${kilau(176,150,6,'f-d')}</g>`,

 /* Lainnya (konsultasi & layanan IT): percakapan, papan centang, lampu ide. Pahami = sedang mengetik, Kerjakan = centang terisi, Tinjau = lampu menyala */
 lainnya:()=>`${LATAR}
<path class="f-w s-line" stroke-width="1.5" stroke-linejoin="round" d="M40 64l-6 12 18-12z"/>
<rect class="f-w s-line" stroke-width="1.5" x="26" y="26" width="124" height="40" rx="12"/>
<rect class="f-line" x="38" y="38" width="88" height="5" rx="2.5"/><rect class="f-line" x="38" y="49" width="60" height="5" rx="2.5"/>
<path class="f-a" opacity=".16" d="M166 122l8 11-20-11z"/>
<rect class="f-a" opacity=".16" x="56" y="84" width="124" height="40" rx="12"/>
<g class="no1"><rect class="f-a" opacity=".5" x="68" y="96" width="90" height="5" rx="2.5"/><rect class="f-a" opacity=".5" x="68" y="107" width="64" height="5" rx="2.5"/></g>
<g class="run1"><circle class="f-a a-dot" cx="100" cy="104" r="4"/><circle class="f-a a-dot" style="animation-delay:.2s" cx="114" cy="104" r="4"/><circle class="f-a a-dot" style="animation-delay:.4s" cx="128" cy="104" r="4"/></g>
<g class="t2"><rect class="f-w s-line" stroke-width="1.5" x="198" y="30" width="94" height="120" rx="10"/><rect class="f-ink3" x="229" y="23" width="32" height="13" rx="5"/>
${[56,84,112].map((y,i)=>`<rect class="f-soft s-line" stroke-width="1.5" x="210" y="${y}" width="16" height="16" rx="4"/><rect class="f-line" x="234" y="${y+5}" width="46" height="6" rx="3"/><path class="nf s-ok ck" style="animation-delay:${(i*.5).toFixed(2)}s" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="M213.5 ${y+8}l3.5 3.5 6.5-7"/>`).join('')}</g>
<g class="t3"><circle class="f-lamp run3 sp a-glow" cx="34" cy="134" r="19"/><circle class="f-w s-line bl" stroke-width="1.5" cx="34" cy="134" r="12"/><path class="nf s-ink3" stroke-width="1.5" stroke-linecap="round" d="M29 135q5-7 10 0"/><rect class="f-ink3" x="28" y="145" width="12" height="9" rx="2"/></g>
${jam(150,152)}
<g class="fin">${centang(286,36,12)}${kilau(176,40,7,'f-d')}${kilau(186,152,5,'f-ok')}</g>`
};

function html(o){
 o=o||{};
 const j=jenis(o.kendala),st=status(o.status),J=JENIS[j];
 const manual=o.persen!=null&&o.persen!==''&&isFinite(+o.persen);
 const p=Math.max(0,Math.min(100,manual?Math.round(+o.persen):persen(st,o.catatan)));
 const t=tahap(st,p);
 const aktif=st==='diproses'||st==='menunggu'||st==='pending';
 const nama=J.tahap[Math.max(0,t-1)];
 const chip={baru:'Menunggu diambil penangan',diproses:'Sedang dikerjakan · '+nama,menunggu:'Menunggu info dari pemohon · '+nama,pending:'Tertunda karena ada kendala',selesai:'Selesai',ditolak:'Ditolak'}[st];
 const langkah=J.tahap.map((n,i)=>{
  const k=st==='selesai'?'done':aktif?(i<t-1?'done':i===t-1?'now':''):'';
  return '<li'+(k?' class="'+k+'"':'')+'>'+esc(n)+'</li>';
 }).join('');
 const label='Ilustrasi pengerjaan '+J.label+': '+chip+', progres '+p+' persen';
 return '<div class="il" data-jenis="'+j+'" data-st="'+st+'" data-tahap="'+t+'"'+(aktif?' data-aktif':'')+(st==='diproses'?' data-gerak':'')+'>'
  +'<div class="il-scene"><svg viewBox="0 0 320 180" role="img" aria-label="'+esc(label)+'">'+ADEGAN[j](p)+'</svg></div>'
  +'<div class="il-cap"><span class="il-chip il-chip--'+st+'">'+esc(chip)+'</span>'
  +'<ol class="il-steps" aria-label="Tahapan pengerjaan">'+langkah+'</ol>'
  +'<div class="il-meta"><b>'+p+'%</b>'+(o.penangan?'<span>Ditangani '+esc(o.penangan)+'</span>':'')+'</div>'
  +(o.catatanTerakhir?'<p class="il-note">'+esc(o.catatanTerakhir)+'</p>':'')
  +'</div></div>';
}

window.ILUSTRASI={html,jenis,status,persen,JENIS};
})();
