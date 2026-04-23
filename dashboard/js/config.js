/**
 * config.js
 * Konfigurasi dan konstanta yang dipakai seluruh dashboard
 */

// ── Konfigurasi MQTT ─────────────────────────────────────────
const MQTT_HOST  = 'broker.hivemq.com';
const MQTT_PORT  = 8884;              // WebSocket Secure
const MQTT_TOPIC = 'floodwatch/data';

// ── Konfigurasi sensor ───────────────────────────────────────
const JARAK_SENSOR   = 155;           // cm (harus sama dengan config.h)

// ── Batas level status (%) ───────────────────────────────────
const BATAS = {
  SIAGA  : 30,
  BAHAYA : 60,
  KRITIS : 85,
};

// ── Konfigurasi tampilan setiap status ───────────────────────
const STATUS_CFG = {
  AMAN: {
    color  : '#00e676',
    judul  : 'Kondisi Normal',
    pesan  : 'Tinggi air dalam batas aman. Tidak ada tindakan diperlukan.',
    emoji  : '✅',
  },
  SIAGA: {
    color  : '#ffb300',
    judul  : 'Waspada',
    pesan  : 'Air mulai naik. Pantau kondisi lapangan secara berkala.',
    emoji  : '⚠️',
  },
  BAHAYA: {
    color  : '#ff6d00',
    judul  : 'Berbahaya!',
    pesan  : 'Tinggi air mengkhawatirkan. Segera persiapkan evakuasi.',
    emoji  : '🔴',
  },
  KRITIS: {
    color  : '#ff1744',
    judul  : 'KRITIS — BANJIR!',
    pesan  : 'Banjir segera terjadi! Lakukan evakuasi segera!',
    emoji  : '🚨',
  },
};

// ── Urutan level (untuk perbandingan) ───────────────────────
const LEVEL_URUTAN = { AMAN: 0, SIAGA: 1, BAHAYA: 2, KRITIS: 3 };

// ── Batas data chart & log ───────────────────────────────────
const MAX_CHART = 40;
const MAX_LOG   = 100;

// ── State global ─────────────────────────────────────────────
let state = {
  kapasitas      : 150,
  pktCount       : 0,
  notifCount     : 0,
  lastTinggi     : null,
  lastTinggiMs   : null,
  logData        : [],
};
