/**
 * dashboard.js
 * Logika utama: update semua elemen UI berdasarkan data sensor
 */

// ── Jam digital di topbar ─────────────────────────────────────
setInterval(() => {
  document.getElementById('clock').textContent =
    new Date().toLocaleTimeString('id-ID', { hour12: false });
}, 1000);


// ── Tentukan status dari persentase ──────────────────────────
function dapatkanStatus(persen) {
  if (persen >= BATAS.KRITIS) return 'KRITIS';
  if (persen >= BATAS.BAHAYA) return 'BAHAYA';
  if (persen >= BATAS.SIAGA)  return 'SIAGA';
  return 'AMAN';
}


// ════════════════════════════════════════════════════════════
// FUNGSI UTAMA — Update seluruh dashboard
// Dipanggil setiap data baru masuk (dari MQTT atau demo)
// ════════════════════════════════════════════════════════════
function dashboardUpdate(tinggi, tanggalStr, waktuStr) {
  state.kapasitas = parseInt(document.getElementById('kapasitasInput').value) || 150;

  const jarak  = Math.max(JARAK_SENSOR - tinggi, 0);
  const persen = Math.min((tinggi / state.kapasitas) * 100, 100);
  const status = dapatkanStatus(persen);
  const cfg    = STATUS_CFG[status];

  // Jika tanggal/waktu tidak dikirim (mode demo), pakai waktu browser
  const sekarang = new Date();
  const tgl = tanggalStr || sekarang.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const wkt = waktuStr   || sekarang.toLocaleTimeString('id-ID', { hour12: false });

  state.pktCount++;

  // ── 1. Status Banner ──
  _updateBanner(status, cfg, persen, tgl, wkt);

  // ── 2. Kartu metrik ──
  _updateKartu(tinggi, jarak, persen);

  // ── 3. Gauge ──
  gaugeGambar(persen, cfg.color);
  _updateLevelIndikator(status);

  // ── 4. Chart ──
  chartTambahData(wkt, tinggi);

  // ── 5. Cek & kirim Telegram ──
  const tgTerkirim = telegramCekKirim(status, persen, tinggi, tgl, wkt);

  // ── 6. Log tabel ──
  logTambahBaris({ no: state.pktCount, tanggal: tgl, waktu: wkt, tinggi, jarak, persen, status, tg: tgTerkirim });
}


// ── Update banner status ──────────────────────────────────────
function _updateBanner(status, cfg, persen, tgl, wkt) {
  const banner = document.getElementById('banner');
  banner.className = 'banner' + (status === 'KRITIS' ? ' kritis-flash' : '');

  // Warna garis kiri via CSS variable
  banner.style.setProperty('--border-kiri', cfg.color);

  // Update elemen
  const levelEl = document.getElementById('bannerLevel');
  levelEl.textContent    = status;
  levelEl.style.color    = cfg.color;
  levelEl.style.borderColor = cfg.color;

  document.getElementById('bannerJudul').textContent  = cfg.judul;
  document.getElementById('bannerPesan').textContent  = cfg.pesan;

  const persenEl = document.getElementById('bannerPersen');
  persenEl.innerHTML    = `${persen.toFixed(1)}<sup>%</sup>`;
  persenEl.style.color  = cfg.color;

  document.getElementById('bannerTanggal').textContent = tgl;
  document.getElementById('bannerWaktu').textContent   = wkt;
}


// ── Update kartu metrik ───────────────────────────────────────
function _updateKartu(tinggi, jarak, persen) {
  document.getElementById('kTinggi').innerHTML = `${tinggi.toFixed(1)}<sup>cm</sup>`;
  document.getElementById('kJarak').innerHTML  = `${jarak.toFixed(1)}<sup>cm</sup>`;

  // Kecepatan naik
  const sekarang = Date.now();
  if (state.lastTinggi !== null && state.lastTinggiMs !== null) {
    const dt  = (sekarang - state.lastTinggiMs) / 60000; // menit
    const spd = dt > 0 ? (tinggi - state.lastTinggi) / dt : 0;
    const el  = document.getElementById('kKecepatan');
    el.innerHTML   = `${Math.abs(spd).toFixed(1)}<sup>cm/m</sup>`;
    el.style.color = spd > 2 ? '#ff6d00' : spd > 0 ? '#ffb300' : '#00e676';
  }

  // Trend naik/turun
  if (state.lastTinggi !== null) {
    const delta = tinggi - state.lastTinggi;
    const el    = document.getElementById('kTrend');
    el.textContent = delta > 0.05  ? `▲ +${delta.toFixed(2)} cm`
                   : delta < -0.05 ? `▼ ${delta.toFixed(2)} cm`
                   : '→ Stabil';
    el.style.color = delta > 0 ? '#ff6d00' : delta < 0 ? '#00e676' : '#3d5068';
  }

  state.lastTinggi   = tinggi;
  state.lastTinggiMs = Date.now();
}


// ── Update indikator level ────────────────────────────────────
function _updateLevelIndikator(status) {
  const map = { AMAN: 'lvlAman', SIAGA: 'lvlSiaga', BAHAYA: 'lvlBahaya', KRITIS: 'lvlKritis' };
  Object.entries(map).forEach(([lvl, id]) => {
    document.getElementById(id).classList.toggle('active', lvl === status);
  });
}


// ════════════════════════════════════════════════════════════
// LOG TABEL
// ════════════════════════════════════════════════════════════
function logTambahBaris(data) {
  state.logData.unshift(data);
  if (state.logData.length > MAX_LOG) state.logData.pop();
  logRender();
}

function logRender() {
  const tbody = document.getElementById('tabelBody');

  if (!state.logData.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="tabel-kosong">Tidak ada data</td></tr>`;
    return;
  }

  tbody.innerHTML = state.logData.slice(0, 60).map(d => {
    const c  = STATUS_CFG[d.status].color;
    const em = STATUS_CFG[d.status].emoji;
    return `<tr>
      <td style="color:var(--txt-dim)">${d.no}</td>
      <td>${d.tanggal}</td>
      <td>${d.waktu}</td>
      <td style="color:#00d4ff;font-weight:500">${d.tinggi.toFixed(1)}</td>
      <td>${d.jarak.toFixed(1)}</td>
      <td style="color:${c}">${d.persen.toFixed(1)}</td>
      <td>
        <span class="status-pill" style="color:${c};border-color:${c}40;background:${c}10">
          ${em} ${d.status}
        </span>
      </td>
      <td style="color:${d.tg ? 'var(--c-aman)' : 'var(--txt-dim)'}">
        ${d.tg ? '✓ Terkirim' : '—'}
      </td>
    </tr>`;
  }).join('');
}

function logHapus() {
  state.logData = [];
  logRender();
}

function logExportCSV() {
  if (!state.logData.length) { alert('Belum ada data.'); return; }

  const header = '#,Tanggal,Waktu,Tinggi Air (cm),Jarak Sensor (cm),Level (%),Status,Telegram';
  const baris  = state.logData.map(d =>
    `${d.no},${d.tanggal},${d.waktu},${d.tinggi.toFixed(1)},${d.jarak.toFixed(1)},${d.persen.toFixed(1)},${d.status},${d.tg ? 'Terkirim' : '-'}`
  );

  const blob = new Blob([header + '\n' + baris.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `floodwatch_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}
