/**
 * telegram.js
 * Kirim notifikasi peringatan ke Telegram via Bot API
 *
 * Cara setup bot Telegram:
 * 1. Cari @BotFather di Telegram → /newbot → ikuti langkah
 * 2. Copy Bot Token yang diberikan
 * 3. Kirim pesan ke bot kamu (atau tambahkan ke group)
 * 4. Buka URL: https://api.telegram.org/bot<TOKEN>/getUpdates
 *    Cari nilai "id" di dalam objek "chat" → itu Chat ID kamu
 * 5. Tempel Token & Chat ID di form dashboard
 */

// Cooldown per status agar tidak spam (60 detik)
const _tgCooldown = {};


/**
 * Cek apakah perlu kirim notif, lalu kirim jika memenuhi syarat
 * @returns {boolean} true jika notif berhasil dikirim
 */
function telegramCekKirim(status, persen, tinggi, tanggal, waktu) {
  const token     = document.getElementById('tgToken').value.trim();
  const chatId    = document.getElementById('tgChatId').value.trim();
  const threshold = document.getElementById('tgLevel').value;

  // Tidak ada konfigurasi
  if (!token || !chatId) return false;

  // Level belum mencapai threshold
  if (LEVEL_URUTAN[status] < LEVEL_URUTAN[threshold]) return false;

  // Masih dalam cooldown
  const sekarang = Date.now();
  if (_tgCooldown[status] && sekarang - _tgCooldown[status] < 60000) return false;

  _tgCooldown[status] = sekarang;

  // Kirim pesan
  const pesan = _buatPesan(status, persen, tinggi, tanggal, waktu);
  _kirimPesan(token, chatId, pesan);

  return true;
}


/**
 * Buat format pesan Telegram
 */
function _buatPesan(status, persen, tinggi, tanggal, waktu) {
  const cfg = STATUS_CFG[status];
  return (
    `${cfg.emoji} *FLOODWATCH ALERT*\n`            +
    `━━━━━━━━━━━━━━━━━━━━\n`                        +
    `📍 *Status*      : \`${status}\`\n`            +
    `💧 *Tinggi Air*  : \`${tinggi.toFixed(1)} cm\`\n` +
    `📊 *Level*       : \`${persen.toFixed(1)}%\` kapasitas\n` +
    `🗓 *Tanggal*     : \`${tanggal}\`\n`           +
    `🕐 *Waktu*       : \`${waktu}\`\n`             +
    `━━━━━━━━━━━━━━━━━━━━\n`                        +
    `_${cfg.pesan}_`
  );
}


/**
 * Kirim pesan ke Telegram Bot API
 */
function _kirimPesan(token, chatId, teks) {
  fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method  : 'POST',
    headers : { 'Content-Type': 'application/json' },
    body    : JSON.stringify({
      chat_id    : chatId,
      text       : teks,
      parse_mode : 'Markdown',
    }),
  })
  .then(r => r.json())
  .then(r => {
    const wkt = new Date().toLocaleTimeString('id-ID', { hour12: false });

    if (r.ok) {
      state.notifCount++;
      document.getElementById('kNotif').innerHTML      = `${state.notifCount}<sup>notif</sup>`;
      document.getElementById('kNotifWaktu').textContent = `Terakhir: ${wkt}`;
      document.getElementById('tgStatus').innerHTML    = `<span>✅</span><span>Terkirim (${wkt})</span>`;
    } else {
      document.getElementById('tgStatus').innerHTML    = `<span>❌</span><span>Gagal: ${r.description}</span>`;
    }
  })
  .catch(() => {
    document.getElementById('tgStatus').innerHTML = `<span>❌</span><span>Network error — cek koneksi</span>`;
  });
}


/**
 * Tombol Test — kirim pesan percobaan
 */
function telegramTest() {
  const token  = document.getElementById('tgToken').value.trim();
  const chatId = document.getElementById('tgChatId').value.trim();

  if (!token || !chatId) {
    alert('Isi Bot Token dan Chat ID terlebih dahulu.');
    return;
  }

  document.getElementById('tgStatus').innerHTML = '<span>⏳</span><span>Mengirim test...</span>';

  const waktu = new Date().toLocaleString('id-ID');
  _kirimPesan(
    token,
    chatId,
    `✅ *FloodWatch* — Koneksi berhasil!\n\n🗓 _${waktu}_\n\nBot siap mengirim peringatan banjir secara otomatis.`
  );
}
