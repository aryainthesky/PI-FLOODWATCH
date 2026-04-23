// ================================================================
//  ntp.h
//  Deskripsi : Mengambil waktu real dari internet via NTP
//              Menghasilkan tanggal dan jam untuk timestamp data
// ================================================================

#ifndef NTP_H
#define NTP_H

#include <NTPClient.h>
#include <WiFiUDP.h>
#include "config.h"

// ---------------------------------------------------------------
//  Objek NTP (didefinisikan di sini, dipakai di .ino)
// ---------------------------------------------------------------
WiFiUDP   ntpUDP;
NTPClient ntpClient(ntpUDP, NTP_SERVER, NTP_OFFSET_SEC, 60000);


// ---------------------------------------------------------------
//  Inisialisasi NTP
// ---------------------------------------------------------------
void ntpInit() {
  ntpClient.begin();
  ntpClient.update();
  Serial.println("  [NTP] Waktu: " + ntpClient.getFormattedTime());
}


// ---------------------------------------------------------------
//  Ambil tanggal format: YYYY-MM-DD
// ---------------------------------------------------------------
String ntpGetTanggal() {
  time_t     epoch = ntpClient.getEpochTime();
  struct tm* ti    = localtime(&epoch);

  char buf[12];
  sprintf(buf, "%04d-%02d-%02d",
    ti->tm_year + 1900,
    ti->tm_mon  + 1,
    ti->tm_mday
  );
  return String(buf);
}


// ---------------------------------------------------------------
//  Ambil jam format: HH:MM:SS
// ---------------------------------------------------------------
String ntpGetWaktu() {
  time_t     epoch = ntpClient.getEpochTime();
  struct tm* ti    = localtime(&epoch);

  char buf[10];
  sprintf(buf, "%02d:%02d:%02d",
    ti->tm_hour,
    ti->tm_min,
    ti->tm_sec
  );
  return String(buf);
}

#endif // NTP_H
