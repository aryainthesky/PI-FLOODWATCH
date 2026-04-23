// ================================================================
//  sensor.h
//  Deskripsi : Membaca sensor ultrasonik HC-SR04
//              dan menghitung tinggi air
// ================================================================

#ifndef SENSOR_H
#define SENSOR_H

#include <Arduino.h>
#include "config.h"

// ---------------------------------------------------------------
//  Tipe data level status
// ---------------------------------------------------------------
enum StatusLevel {
  LEVEL_AMAN   = 0,
  LEVEL_SIAGA  = 1,
  LEVEL_BAHAYA = 2,
  LEVEL_KRITIS = 3
};

// Label string untuk setiap level
const char* STATUS_LABEL[] = { "AMAN", "SIAGA", "BAHAYA", "KRITIS" };


// ---------------------------------------------------------------
//  Inisialisasi pin sensor
// ---------------------------------------------------------------
void sensorInit() {
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  digitalWrite(PIN_TRIG, LOW);
  Serial.println(F("  [SENSOR] HC-SR04 OK"));
}


// ---------------------------------------------------------------
//  Baca jarak dari HC-SR04
//  Return : jarak dalam cm, -1 jika gagal/timeout
// ---------------------------------------------------------------
float sensorBacaJarak() {
  float total = 0.0f;
  int   valid = 0;

  // Ambil 3 sample, rata-ratakan untuk akurasi
  for (int i = 0; i < 3; i++) {
    digitalWrite(PIN_TRIG, LOW);
    delayMicroseconds(2);
    digitalWrite(PIN_TRIG, HIGH);
    delayMicroseconds(10);
    digitalWrite(PIN_TRIG, LOW);

    // Tunggu pulsa ECHO, timeout 30ms (~5m max)
    long durasi = pulseIn(PIN_ECHO, HIGH, 30000);

    if (durasi > 0) {
      // Rumus: jarak = (durasi × kecepatan suara) / 2
      // Kecepatan suara 343 m/s = 0.0343 cm/µs
      total += (durasi * 0.0343f) / 2.0f;
      valid++;
    }
    delay(10);
  }

  return (valid > 0) ? (total / valid) : -1.0f;
}


// ---------------------------------------------------------------
//  Hitung tinggi air dari jarak sensor
//
//  Ilustrasi:
//  [Sensor] ← jarak_sensor_ke_dasar (JARAK_SENSOR)
//     ↕ ← jarak (hasil baca sensor)
//  [Permukaan Air]
//     ↕ ← tinggi_air (yang kita hitung)
//  [Dasar Saluran]
// ---------------------------------------------------------------
float hitungTinggiAir(float jarakCm) {
  if (jarakCm < 0) return 0.0f;
  float tinggi = JARAK_SENSOR - jarakCm;
  return constrain(tinggi, 0.0f, TINGGI_SALURAN);
}


// ---------------------------------------------------------------
//  Hitung persentase kapasitas saluran
// ---------------------------------------------------------------
float hitungPersen(float tinggiAir) {
  return (tinggiAir / TINGGI_SALURAN) * 100.0f;
}


// ---------------------------------------------------------------
//  Tentukan status level berdasarkan persentase
// ---------------------------------------------------------------
StatusLevel tentukanStatus(float persen) {
  if (persen >= THRESHOLD_KRITIS) return LEVEL_KRITIS;
  if (persen >= THRESHOLD_BAHAYA) return LEVEL_BAHAYA;
  if (persen >= THRESHOLD_SIAGA)  return LEVEL_SIAGA;
  return LEVEL_AMAN;
}

#endif // SENSOR_H
