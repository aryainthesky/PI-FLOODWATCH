# 🌊 FloodWatch IoT
**Sistem Peringatan Banjir Berbasis IoT**
Sensor Ultrasonik HC-SR04 + ESP32 + Dashboard Web Real-time

---

## 📁 Struktur Project

```
FloodWatch/
│
├── arduino/
│   └── FloodWatch/               ← Buka folder ini di Arduino IDE
│       ├── FloodWatch.ino        ← Main sketch (upload ke ESP32)
│       ├── config.h              ← Konfigurasi WiFi, MQTT, pin, threshold
│       ├── sensor.h              ← Fungsi baca HC-SR04 & hitung tinggi air
│       ├── buzzer.h              ← Kontrol buzzer non-blocking
│       ├── ntp.h                 ← Ambil waktu real dari internet
│       └── mqtt.h                ← Kirim data JSON via MQTT
│
├── dashboard/                    ← Buka folder ini di VSCode
│   ├── index.html                ← Halaman utama dashboard
│   ├── css/
│   │   └── style.css             ← Styling dark mode
│   └── js/
│       ├── config.js             ← Konfigurasi & konstanta
│       ├── gauge.js              ← Gauge kapasitas (canvas)
│       ├── chart.js              ← Grafik real-time (Chart.js)
│       ├── dashboard.js          ← Update UI & log tabel
│       ├── telegram.js           ← Notifikasi Telegram Bot API
│       ├── mqtt.js               ← Koneksi MQTT via WebSocket
│       └── demo.js               ← Simulasi data (presentasi)
│
└── README.md
```

---

## 🔧 Hardware

| Komponen        | Spesifikasi              | Pin ESP32     |
|-----------------|--------------------------|---------------|
| Mikrokontroler  | ESP32 DevKit (30-pin)    | —             |
| Sensor jarak    | HC-SR04 Ultrasonik       | TRIG: GPIO 5, ECHO: GPIO 18 |
| Alarm           | Buzzer Aktif 5V          | GPIO 14       |
| Koneksi         | Kabel Jumper             | —             |
| Prototyping     | Breadboard               | —             |
| Catu daya       | Kabel USB Micro          | VIN, GND      |

### Wiring

```
HC-SR04          ESP32
VCC    ────────  VIN (5V)
GND    ────────  GND
TRIG   ────────  GPIO 5
ECHO   ────────  GPIO 18

Buzzer (+) ────  GPIO 14
Buzzer (-) ────  GND
```

---

## 📚 Library Arduino IDE

Install via **Tools → Manage Libraries**:

| Library        | Author              | Kegunaan        |
|----------------|---------------------|-----------------|
| PubSubClient   | Nick O'Leary        | Koneksi MQTT    |
| ArduinoJson    | Benoit Blanchon     | Format JSON     |
| NTPClient      | Fabrice Weinberg    | Sinkronisasi waktu |

---

## 🚀 Cara Menjalankan

### Arduino (ESP32)
1. Buka folder `arduino/FloodWatch/` di Arduino IDE
2. Edit `config.h` → isi `WIFI_SSID` dan `WIFI_PASSWORD`
3. Pilih board: **ESP32 Dev Module**
4. Upload sketch ke ESP32
5. Buka Serial Monitor (baud: 115200) untuk cek status

### Dashboard Web
1. Buka folder `dashboard/` di VSCode
2. Install ekstensi **Live Server** di VSCode
3. Klik kanan `index.html` → **Open with Live Server**
4. Dashboard langsung terhubung ke MQTT HiveMQ otomatis

---

## 📊 Level Status

| Level  | Threshold    | Buzzer                  | Warna  |
|--------|-------------|--------------------------|--------|
| AMAN   | 0 – 30%     | Diam                     | Hijau  |
| SIAGA  | 30 – 60%    | Beep 1x / 5 detik        | Kuning |
| BAHAYA | 60 – 85%    | Beep 2x / 2 detik        | Oranye |
| KRITIS | > 85%       | Beep cepat terus-menerus | Merah  |

---

## 🔔 Setup Telegram Bot

1. Buka Telegram → cari **@BotFather** → ketik `/newbot`
2. Ikuti instruksi → copy **Bot Token**
3. Kirim pesan ke bot kamu
4. Buka: `https://api.telegram.org/bot<TOKEN>/getUpdates`
5. Cari nilai `"id"` di dalam `"chat"` → itu **Chat ID** kamu
6. Tempel Token & Chat ID di form dashboard → klik **Test**

---

## 📡 MQTT Broker

Project ini menggunakan **HiveMQ Public Broker** (gratis, tanpa registrasi):
- Host  : `broker.hivemq.com`
- Port  : `1883` (Arduino) / `8884` (Dashboard WebSocket)
- Topic data   : `floodwatch/data`
- Topic status : `floodwatch/status`
