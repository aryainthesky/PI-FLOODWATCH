/**
 * gauge.js
 * Menggambar gauge (setengah lingkaran) pada canvas
 */

/**
 * Gambar gauge kapasitas air
 * @param {number} persen  - Nilai 0–100
 * @param {string} warna   - Warna hex untuk angka tengah
 */
function gaugeGambar(persen, warna) {
  const canvas = document.getElementById('chartGauge');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const cx  = 110;
  const cy  = 108;
  const r   = 80;

  ctx.clearRect(0, 0, 220, 120);

  // ── Track kosong ──
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 2 * Math.PI);
  ctx.strokeStyle = '#1a2230';
  ctx.lineWidth   = 16;
  ctx.lineCap     = 'round';
  ctx.stroke();

  // ── Fill gradasi warna ──
  const sudutAkhir = Math.PI + (Math.min(persen, 100) / 100) * Math.PI;
  const gradasi    = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
  gradasi.addColorStop(0,    '#00e676');
  gradasi.addColorStop(0.30, '#ffb300');
  gradasi.addColorStop(0.60, '#ff6d00');
  gradasi.addColorStop(1,    '#ff1744');

  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, sudutAkhir);
  ctx.strokeStyle = gradasi;
  ctx.lineWidth   = 16;
  ctx.lineCap     = 'round';
  ctx.stroke();

  // ── Angka tengah ──
  ctx.fillStyle = warna;
  ctx.font      = 'bold 24px Syne';
  ctx.textAlign = 'center';
  ctx.fillText(Math.round(persen) + '%', cx, cy + 6);

  // ── Label bawah ──
  ctx.fillStyle = '#3d5068';
  ctx.font      = '9px JetBrains Mono';
  ctx.fillText('KAPASITAS', cx, cy + 22);
}

// Gambar kondisi awal
gaugeGambar(0, '#00e676');
