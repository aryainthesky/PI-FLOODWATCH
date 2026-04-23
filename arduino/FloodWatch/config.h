// ================================================================
//  config.h
//  Deskripsi : Semua konfigurasi project FloodWatch
//              Edit file ini sesuai kondisi kamu
// ================================================================

#ifndef CONFIG_H
#define CONFIG_H

// ---------------------------------------------------------------
//  WIFI
// ---------------------------------------------------------------
#define WIFI_SSID     "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// ---------------------------------------------------------------
//  MQTT — HiveMQ Public Broker (gratis, tanpa registrasi)
// ---------------------------------------------------------------
#define MQTT_HOST         "broker.hivemq.com"
#define MQTT_PORT         1883
#define MQTT_CLIENT_ID    "floodwatch-esp32-001"
#define MQTT_TOPIC_DATA   "floodwatch/data"
#define MQTT_TOPIC_STATUS "floodwatch/status"

// ---------------------------------------------------------------
//  NTP — Waktu dari internet
//  WIB  = UTC+7 → 7  * 3600 = 25200
//  WITA = UTC+8 → 8  * 3600 = 28800
//  WIT  = UTC+9 → 9  * 3600 = 32400
// ---------------------------------------------------------------
#define NTP_SERVER        "pool.ntp.org"
#define NTP_OFFSET_SEC    25200            // Ganti sesuai zona waktu

// ---------------------------------------------------------------
//  PIN ESP32 (30-pin Expansion Board)
// ---------------------------------------------------------------
#define PIN_TRIG          5               // HC-SR04 TRIG
#define PIN_ECHO          18              // HC-SR04 ECHO
#define PIN_BUZZER        14              // Buzzer aktif

// ---------------------------------------------------------------
//  DIMENSI SALURAN AIR
//  Ukur sendiri sesuai lokasi pemasangan!
// ---------------------------------------------------------------
#define TINGGI_SALURAN    150.0f          // Tinggi total saluran (cm)
#define JARAK_SENSOR      155.0f          // Jarak sensor ke dasar (cm)

// ---------------------------------------------------------------
//  THRESHOLD STATUS (% dari kapasitas saluran)
// ---------------------------------------------------------------
#define THRESHOLD_SIAGA   30.0f           // >= 30% → SIAGA
#define THRESHOLD_BAHAYA  60.0f           // >= 60% → BAHAYA
#define THRESHOLD_KRITIS  85.0f           // >= 85% → KRITIS

// ---------------------------------------------------------------
//  INTERVAL KIRIM DATA
// ---------------------------------------------------------------
#define INTERVAL_BACA_MS  5000            // Baca & kirim tiap 5 detik

#endif // CONFIG_H
