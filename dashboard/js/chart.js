/**
 * chart.js
 * Setup Chart.js untuk grafik tinggi air real-time
 * termasuk plugin garis threshold
 */

const _chartLabel = [];
const _chartData  = [];

// ── Inisialisasi chart ────────────────────────────────────────
const grafikCtx = document.getElementById('chartGrafik').getContext('2d');

const grafikChart = new Chart(grafikCtx, {
  type : 'line',
  data : {
    labels   : _chartLabel,
    datasets : [{
      label           : 'Tinggi Air',
      data            : _chartData,
      borderColor     : '#00d4ff',
      backgroundColor : (ctx) => {
        const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height);
        g.addColorStop(0, 'rgba(0,212,255,0.18)');
        g.addColorStop(1, 'rgba(0,212,255,0.01)');
        return g;
      },
      borderWidth          : 2,
      pointRadius          : 2.5,
      pointBackgroundColor : '#00d4ff',
      fill                 : true,
      tension              : 0.45,
    }]
  },
  options : {
    responsive         : true,
    maintainAspectRatio: false,
    animation          : { duration: 300 },
    interaction        : { mode: 'index', intersect: false },
    scales : {
      x : {
        ticks  : { color: '#3d5068', font: { family: 'JetBrains Mono', size: 9 }, maxTicksLimit: 10 },
        grid   : { color: 'rgba(255,255,255,0.04)' },
        border : { color: 'rgba(255,255,255,0.05)' },
      },
      y : {
        min    : 0,
        ticks  : {
          color    : '#3d5068',
          font     : { family: 'JetBrains Mono', size: 9 },
          callback : v => v + ' cm'
        },
        grid   : { color: 'rgba(255,255,255,0.04)' },
        border : { color: 'rgba(255,255,255,0.05)' },
      },
    },
    plugins : {
      legend  : { display: false },
      tooltip : {
        backgroundColor : '#1a2230',
        borderColor     : 'rgba(0,212,255,0.25)',
        borderWidth     : 1,
        titleColor      : '#7a8fa8',
        bodyColor       : '#d4dce8',
        titleFont       : { family: 'JetBrains Mono', size: 10 },
        bodyFont        : { family: 'JetBrains Mono', size: 11 },
        callbacks       : { label: ctx => ` ${ctx.parsed.y.toFixed(1)} cm` },
      },
    },
  }
});


// ── Plugin: garis threshold ───────────────────────────────────
Chart.register({
  id       : 'garisThreshold',
  afterDraw(chart) {
    const { ctx, scales: { y }, chartArea: { left, right } } = chart;
    const kap = parseInt(document.getElementById('kapasitasInput')?.value) || 150;

    const garis = [
      { persen: BATAS.SIAGA,  warna: '#ffb300', label: 'SIAGA'  },
      { persen: BATAS.BAHAYA, warna: '#ff6d00', label: 'BAHAYA' },
      { persen: BATAS.KRITIS, warna: '#ff1744', label: 'KRITIS' },
    ];

    garis.forEach(g => {
      const nilai = (g.persen / 100) * kap;
      if (nilai > y.max || nilai < y.min) return;

      const yPos = y.getPixelForValue(nilai);

      ctx.save();
      ctx.strokeStyle = g.warna;
      ctx.lineWidth   = 1;
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(left,  yPos);
      ctx.lineTo(right, yPos);
      ctx.stroke();

      ctx.globalAlpha = 0.85;
      ctx.font        = '9px JetBrains Mono';
      ctx.fillStyle   = g.warna;
      ctx.fillText(g.label, right - 44, yPos - 3);
      ctx.restore();
    });
  }
});


// ── Fungsi tambah data ke chart ───────────────────────────────
function chartTambahData(waktuStr, tinggi) {
  state.kapasitas = parseInt(document.getElementById('kapasitasInput').value) || 150;

  _chartLabel.push(waktuStr);
  _chartData.push(parseFloat(tinggi.toFixed(1)));

  if (_chartLabel.length > MAX_CHART) {
    _chartLabel.shift();
    _chartData.shift();
  }

  const maks = Math.max(..._chartData);
  grafikChart.options.scales.y.max = Math.max(state.kapasitas * 1.05, maks * 1.1);
  grafikChart.update();
}
