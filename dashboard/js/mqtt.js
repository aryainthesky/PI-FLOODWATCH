/**
 * mqtt.js
 * Koneksi ke MQTT broker via WebSocket dari browser
 * Menerima data JSON dari ESP32 dan memperbarui dashboard
 */

let _mqttClient = null;


/**
 * Hubungkan ke MQTT broker HiveMQ
 */
function mqttKonek() {
  const clientId = 'floodwatch-dashboard-' + Math.random().toString(16).slice(2, 8);
  const url      = `wss://${MQTT_HOST}:${MQTT_PORT}/mqtt`;

  _setStatusKoneksi('connecting');

  _mqttClient = mqtt.connect(url, {
    clientId       : clientId,
    clean          : true,
    reconnectPeriod: 5000,
    connectTimeout : 10000,
  });

  _mqttClient.on('connect', () => {
    _setStatusKoneksi('online');
    _mqttClient.subscribe(MQTT_TOPIC, err => {
      if (!err) console.log('[MQTT] Subscribe OK:', MQTT_TOPIC);
    });
  });

  _mqttClient.on('message', (topik, payload) => {
    try {
      const data = JSON.parse(payload.toString());
      _prosesData(data);
    } catch (e) {
      console.warn('[MQTT] Gagal parse JSON:', e);
    }
  });

  _mqttClient.on('disconnect', () => _setStatusKoneksi('offline'));
  _mqttClient.on('error',      () => _setStatusKoneksi('offline'));
}


/**
 * Proses data JSON dari ESP32
 * Format yang diharapkan:
 * { tinggi_cm, jarak_cm, persen, status, tanggal, waktu }
 */
function _prosesData(data) {
  const tinggi  = parseFloat(data.tinggi_cm) || 0;
  const tanggal = data.tanggal || '';
  const waktu   = data.waktu   || '';

  dashboardUpdate(tinggi, tanggal, waktu);
}


/**
 * Update tampilan status koneksi di topbar
 */
function _setStatusKoneksi(kondisi) {
  const dot   = document.getElementById('connDot');
  const label = document.getElementById('connLabel');

  dot.className = 'conn-dot';

  switch (kondisi) {
    case 'online':
      dot.classList.add('online');
      label.textContent = 'Terhubung ke MQTT';
      break;
    case 'offline':
      dot.classList.add('offline');
      label.textContent = 'Terputus';
      break;
    case 'connecting':
      label.textContent = 'Menghubungkan...';
      break;
  }
}


// Konek otomatis saat halaman dibuka
mqttKonek();
