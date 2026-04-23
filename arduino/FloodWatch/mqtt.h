// ================================================================
//  mqtt.h
//  Deskripsi : Koneksi MQTT dan pengiriman data sensor
//              Format payload : JSON
//
//  Contoh payload yang dikirim:
//  {
//    "device"    : "floodwatch-esp32-001",
//    "tanggal"   : "2025-04-16",
//    "waktu"     : "14:32:05",
//    "jarak_cm"  : 112.3,
//    "tinggi_cm" : 42.7,
//    "persen"    : 28.5,
//    "status"    : "AMAN",
//    "uptime_s"  : 3600
//  }
// ================================================================

#ifndef MQTT_H
#define MQTT_H

#include <PubSubClient.h>
#include <ArduinoJson.h>
#include "config.h"
#include "sensor.h"

// ---------------------------------------------------------------
//  Inisialisasi MQTT client
// ---------------------------------------------------------------
void mqttInit(PubSubClient &client, WiFiClient &wifi) {
  client.setClient(wifi);
  client.setServer(MQTT_HOST, MQTT_PORT);
  client.setKeepAlive(60);
  Serial.println(F("  [MQTT] Client siap"));
}


// ---------------------------------------------------------------
//  Reconnect ke broker jika koneksi terputus
// ---------------------------------------------------------------
void mqttReconnect(PubSubClient &client) {
  int percobaan = 0;

  while (!client.connected() && percobaan < 5) {
    percobaan++;
    Serial.printf("  [MQTT] Connecting... (percobaan %d)\n", percobaan);

    if (client.connect(MQTT_CLIENT_ID)) {
      Serial.println(F("  [MQTT] Terhubung!"));
      client.publish(MQTT_TOPIC_STATUS, "ONLINE");
    } else {
      Serial.printf("  [MQTT] Gagal (rc=%d), coba lagi 3 detik\n", client.state());
      delay(3000);
    }
  }
}


// ---------------------------------------------------------------
//  Kirim data sensor ke broker MQTT
// ---------------------------------------------------------------
void mqttKirimData(PubSubClient &client,
                   float jarakCm,
                   float tinggiCm,
                   float persen,
                   StatusLevel status,
                   String tanggal,
                   String waktu) {

  // Buat JSON
  StaticJsonDocument<256> doc;
  doc["device"]    = MQTT_CLIENT_ID;
  doc["tanggal"]   = tanggal;
  doc["waktu"]     = waktu;
  doc["jarak_cm"]  = serialized(String(jarakCm,  1));
  doc["tinggi_cm"] = serialized(String(tinggiCm, 1));
  doc["persen"]    = serialized(String(persen,   1));
  doc["status"]    = STATUS_LABEL[status];
  doc["uptime_s"]  = millis() / 1000;

  // Serialize ke string
  char payload[256];
  serializeJson(doc, payload);

  // Publish
  bool berhasil = client.publish(MQTT_TOPIC_DATA, payload, true);
  Serial.printf("  [MQTT] %s → %s\n",
    berhasil ? "Terkirim" : "GAGAL",
    MQTT_TOPIC_DATA
  );

  // Kirim status singkat ke topic terpisah
  client.publish(MQTT_TOPIC_STATUS, STATUS_LABEL[status]);
}

#endif // MQTT_H
