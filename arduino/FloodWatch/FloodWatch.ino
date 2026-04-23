// ================================================================
//  FloodWatch.ino
//  Deskripsi : Sistem Peringatan Banjir berbasis IoT
//              ESP32 + Sensor Ultrasonik HC-SR04 + Buzzer
//
//  Alur kerja:
//  1. Konek WiFi
//  2. Sinkronisasi waktu via NTP
//  3. Konek MQTT broker
//  4. Loop: baca sensor → hitung → kirim MQTT → update buzzer
//
//  Library (Install via Arduino IDE → Library Manager):
//  - PubSubClient   by Nick O'Leary       (MQTT)
//  - ArduinoJson    by Benoit Blanchon    (JSON)
//  - NTPClient      by Fabrice Weinberg   (Waktu)
//
//  Wiring ESP32 (30-pin Expansion Board):
//  ┌─────────────┬──────────────┬──────────┐
//  │ Komponen    │ Pin Komponen │ Pin ESP32│
//  ├─────────────┼──────────────┼──────────┤
//  │ HC-SR04     │ VCC          │ VIN (5V) │
//  │             │ GND          │ GND      │
//  │             │ TRIG         │ GPIO 5   │
//  │             │ ECHO         │ GPIO 18  │
//  ├─────────────┼──────────────┼──────────┤
//  │ Buzzer Aktif│ (+)          │ GPIO 14  │
//  │             │ (-)          │ GND      │
//  └─────────────┴──────────────┴──────────┘
// ================================================================

#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <NTPClient.h>
#include <WiFiUDP.h>

#include "config.h"
#include "sensor.h"
#include "buzzer.h"
#include "ntp.h"
#include "mqtt.h"

// ---------------------------------------------------------------
//  Objek global
// ---------------------------------------------------------------
WiFiClient   wifiClient;
PubSubClient mqttClient(wifiClient);

// ---------------------------------------------------------------
//  Variabel state
// ---------------------------------------------------------------
unsigned long waktuKirimTerakhir = 0;
StatusLevel   statusSekarang     = LEVEL_AMAN;


// ================================================================
//  SETUP — Dijalankan sekali saat ESP32 menyala
// ================================================================
void setup() {
  Serial.begin(115200);
  delay(500);

  Serial.println(F("\n================================================"));
  Serial.println(F("   FLOODWATCH — Sistem Peringatan Banjir IoT"));
  Serial.println(F("================================================"));

  // Init hardware
  sensorInit();
  buzzerInit();

  // Konek WiFi
  wifiKonek();

  // Sinkronisasi waktu
  ntpInit();

  // Init MQTT
  mqttInit(mqttClient, wifiClient);

  // Beep tanda sistem siap
  buzzerBeepSiap();

  Serial.println(F("================================================"));
  Serial.println(F("   Sistem siap. Mulai monitoring..."));
  Serial.println(F("================================================\n"));
}


// ================================================================
//  LOOP — Dijalankan terus-menerus
// ================================================================
void loop() {
  // Jaga koneksi MQTT tetap aktif
  if (!mqttClient.connected()) {
    mqttReconnect(mqttClient);
  }
  mqttClient.loop();

  // Update waktu NTP secara berkala
  ntpClient.update();

  // Baca dan kirim data setiap INTERVAL_BACA_MS
  if (millis() - waktuKirimTerakhir >= INTERVAL_BACA_MS) {
    waktuKirimTerakhir = millis();
    bacaDanKirim();
  }

  // Update buzzer (non-blocking)
  buzzerUpdate(statusSekarang);
}


// ================================================================
//  FUNGSI BACA SENSOR & KIRIM DATA
// ================================================================
void bacaDanKirim() {
  // 1. Baca sensor
  float jarak  = sensorBacaJarak();
  float tinggi = hitungTinggiAir(jarak);
  float persen = hitungPersen(tinggi);

  // 2. Tentukan status
  statusSekarang = tentukanStatus(persen);

  // 3. Ambil timestamp
  String tanggal = ntpGetTanggal();
  String waktu   = ntpGetWaktu();

  // 4. Cetak ke Serial Monitor
  Serial.println(F("\n----------------"));
  Serial.printf("Waktu    : %s %s\n", tanggal.c_str(), waktu.c_str());
  Serial.printf("Jarak    : %.1f cm\n",  jarak);
  Serial.printf("Tinggi   : %.1f cm\n",  tinggi);
  Serial.printf("Level    : %.1f %%\n",  persen);
  Serial.printf("Status   : %s\n",       STATUS_LABEL[statusSekarang]);

  // 5. Kirim ke MQTT
  mqttKirimData(mqttClient, jarak, tinggi, persen,
                statusSekarang, tanggal, waktu);
}


// ================================================================
//  FUNGSI KONEKSI WIFI
// ================================================================
void wifiKonek() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.printf("\n  [WiFi] Connecting ke %s", WIFI_SSID);

  int timeout = 0;
  while (WiFi.status() != WL_CONNECTED && timeout < 40) {
    delay(500);
    Serial.print(F("."));
    timeout++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println(F("\n  [WiFi] Terhubung!"));
    Serial.printf("  [WiFi] IP Address: %s\n", WiFi.localIP().toString().c_str());
  } else {
    Serial.println(F("\n  [WiFi] Gagal terhubung — lanjut tanpa WiFi"));
  }
}
