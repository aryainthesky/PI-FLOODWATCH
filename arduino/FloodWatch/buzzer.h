// ================================================================
//  buzzer.h
//  Deskripsi : Kontrol buzzer aktif berdasarkan status level
//              Non-blocking (tidak menggunakan delay)
//
//  Pola bunyi:
//  AMAN    → Diam
//  SIAGA   → Beep 1x pendek  setiap 5 detik
//  BAHAYA  → Beep 2x         setiap 2 detik
//  KRITIS  → Beep cepat terus-menerus
// ================================================================

#ifndef BUZZER_H
#define BUZZER_H

#include <Arduino.h>
#include "config.h"
#include "sensor.h"

// ---------------------------------------------------------------
//  Variabel internal (private)
// ---------------------------------------------------------------
static unsigned long _buzzerWaktu = 0;
static bool          _buzzerNyala = false;
static int           _beepLangkah = 0;


// ---------------------------------------------------------------
//  Inisialisasi pin buzzer
// ---------------------------------------------------------------
void buzzerInit() {
  pinMode(PIN_BUZZER, OUTPUT);
  digitalWrite(PIN_BUZZER, LOW);
  Serial.println(F("  [BUZZER] Buzzer aktif OK"));
}


// ---------------------------------------------------------------
//  Beep pendek saat sistem pertama kali menyala
// ---------------------------------------------------------------
void buzzerBeepSiap() {
  for (int i = 0; i < 2; i++) {
    digitalWrite(PIN_BUZZER, HIGH); delay(100);
    digitalWrite(PIN_BUZZER, LOW);  delay(100);
  }
}


// ---------------------------------------------------------------
//  Update buzzer — dipanggil di dalam loop()
//  Non-blocking menggunakan millis()
// ---------------------------------------------------------------
void buzzerUpdate(StatusLevel status) {
  unsigned long sekarang = millis();

  switch (status) {

    // Diam
    case LEVEL_AMAN:
      digitalWrite(PIN_BUZZER, LOW);
      _buzzerNyala = false;
      break;

    // Beep 1x pendek setiap 5 detik
    case LEVEL_SIAGA:
      if (!_buzzerNyala && (sekarang - _buzzerWaktu >= 5000)) {
        _buzzerWaktu = sekarang;
        _buzzerNyala = true;
        digitalWrite(PIN_BUZZER, HIGH);
      }
      if (_buzzerNyala && (sekarang - _buzzerWaktu >= 150)) {
        _buzzerNyala = false;
        digitalWrite(PIN_BUZZER, LOW);
      }
      break;

    // Beep 2x setiap 2 detik
    case LEVEL_BAHAYA:
      if (sekarang - _buzzerWaktu >= 2000) {
        _buzzerWaktu = sekarang;
        _beepLangkah = 1;
      }
      if (_beepLangkah == 1 && sekarang - _buzzerWaktu >= 0)   { digitalWrite(PIN_BUZZER, HIGH); _beepLangkah = 2; }
      if (_beepLangkah == 2 && sekarang - _buzzerWaktu >= 150) { digitalWrite(PIN_BUZZER, LOW);  _beepLangkah = 3; }
      if (_beepLangkah == 3 && sekarang - _buzzerWaktu >= 300) { digitalWrite(PIN_BUZZER, HIGH); _beepLangkah = 4; }
      if (_beepLangkah == 4 && sekarang - _buzzerWaktu >= 450) { digitalWrite(PIN_BUZZER, LOW);  _beepLangkah = 0; }
      break;

    // Beep cepat terus-menerus setiap 300ms
    case LEVEL_KRITIS:
      if (sekarang - _buzzerWaktu >= 300) {
        _buzzerWaktu = sekarang;
        _buzzerNyala = !_buzzerNyala;
        digitalWrite(PIN_BUZZER, _buzzerNyala ? HIGH : LOW);
      }
      break;
  }
}

#endif // BUZZER_H
