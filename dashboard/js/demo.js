/**
 * demo.js
 * Simulasi data sensor untuk keperluan presentasi
 * Tidak dipakai saat hardware ESP32 sudah terhubung
 */

let _demoAuto     = false;
let _demoTimer    = null;
let _demoNilai    = 30;
let _demoArah     = 1;
let _demoManual   = false;


/**
 * Set tinggi air secara manual via slider
 */
function demoSetManual(nilai) {
  _demoManual = true;
  _demoNilai  = parseFloat(nilai);

  document.getElementById('demoNilai').textContent = _demoNilai.toFixed(0) + ' cm';
  dashboardUpdate(_demoNilai);

  // Lepas override manual setelah 2 detik
  clearTimeout(_demoManual._timer);
  _demoManual._timer = setTimeout(() => { _demoManual = false; }, 2000);
}


/**
 * Toggle simulasi otomatis (naik-turun)
 */
function demoToggleAuto() {
  _demoAuto = !_demoAuto;
  const btn = document.getElementById('demoAutoBtn');

  if (_demoAuto) {
    btn.textContent = '⏹ Stop Auto';
    btn.classList.add('btn-outline');
    btn.style.borderColor = 'var(--c-siaga)';
    btn.style.color       = 'var(--c-siaga)';
    _demoMulaiAuto();
  } else {
    btn.textContent       = '▶ Auto';
    btn.style.borderColor = '';
    btn.style.color       = '';
    clearInterval(_demoTimer);
  }
}


/**
 * Mulai simulasi otomatis
 */
function _demoMulaiAuto() {
  clearInterval(_demoTimer);

  _demoTimer = setInterval(() => {
    if (_demoManual) return;

    // Naik/turun acak
    _demoNilai += _demoArah * (0.5 + Math.random() * 2.5);

    // Balik arah di ujung
    if (_demoNilai >= 148) _demoArah = -1;
    if (_demoNilai <= 3)   _demoArah =  1;

    _demoNilai = Math.max(0, Math.min(150, _demoNilai));

    // Sync slider
    document.getElementById('demoSlider').value         = _demoNilai;
    document.getElementById('demoNilai').textContent    = _demoNilai.toFixed(0) + ' cm';

    dashboardUpdate(_demoNilai);
  }, 2500);
}


/**
 * Simulasi kondisi kritis untuk demo ke dosen
 */
function demoKritis() {
  _demoArah  =  1;
  _demoNilai = 130;

  document.getElementById('demoSlider').value      = _demoNilai;
  document.getElementById('demoNilai').textContent = _demoNilai.toFixed(0) + ' cm';

  dashboardUpdate(_demoNilai);
}


// Tampilkan data awal saat halaman dibuka
dashboardUpdate(30);
