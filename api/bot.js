let leaderboard = global.leaderboard || [];
global.leaderboard = leaderboard;

const formatAngka = (n) => n.toLocaleString("id-ID");
const escapeHtml = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).json({ ok: true, message: "Bot jalan" });
  }

  const token = process.env.BOT_TOKEN;
  const message = req.body?.message;

  if (!message || !message.text) {
    return res.status(200).json({ ok: true });
  }

  const chatId = message.chat.id;
  const text = message.text.trim();
  const parts = text.split(/\s+/);
  const command = parts[0].toLowerCase().split("@")[0];
  const args = parts.slice(1);

  let reply = "Gw denger kok 🗿\nKetik /help buat liat perintahnya.";

  if (command === "/start") {
    reply =
      "👋 <b>Halo!</b>\n" +
      "Bot leaderboard-nya udah jalan 🗿\n\n" +
      "Ketik /help buat liat perintahnya.";
  } else if (command === "/help") {
    reply =
      "📖 <b>DAFTAR PERINTAH</b>\n" +
      "━━━━━━━━━━━━━━\n\n" +
      "➕ <b>/addjuara</b> Nama jumlah\n" +
      "└ Tambah buyer\n" +
      "└ Contoh: <code>/addjuara Roxy 20000</code>\n\n" +
      "🏆 <b>/leaderboard</b>\n" +
      "└ Liat Top 5 leaderboard\n\n" +
      "👑 <b>/topjuara</b>\n" +
      "└ Liat buyer paling besar\n\n" +
      "🗑️ <b>/resetjuara</b>\n" +
      "└ Kosongin leaderboard\n\n" +
      "🏓 <b>/ping</b>\n" +
      "└ Tes bot";
  } else if (command === "/ping") {
    reply = "🏓 <b>Pong!</b> 🗿";
  } else if (command === "/addjuara") {
    if (args.length === 0) {
      reply =
        "⚠️ <b>Formatnya salah jir</b>\n\n" +
        "Contoh:\n" +
        "<code>/addjuara Roxy 20000</code>";
    } else {
      let points = 1;
      let nameParts = args;

      const last = args[args.length - 1];
      if (!isNaN(last) && args.length > 1) {
        points = parseInt(last);
        nameParts = args.slice(0, -1);
      }

      const name = nameParts.join(" ");
      const existing = leaderboard.find(
        (item) => item.name.toLowerCase() === name.toLowerCase()
      );

      if (existing) {
        existing.points += points;
        reply =
          "✅ <b>Berhasil ditambah!</b>\n" +
          "━━━━━━━━━━━━━━\n\n" +
          `👤 Nama: <b>${escapeHtml(existing.name)}</b>\n` +
          `➕ Ditambah: <b>${formatAngka(points)} File/Res</b>\n` +
          `📊 Total sekarang: <b>${formatAngka(existing.points)} File/Res</b>`;
      } else {
        leaderboard.push({ name, points });
        reply =
          "✅ <b>Berhasil masuk leaderboard!</b>\n" +
          "━━━━━━━━━━━━━━\n\n" +
          `👤 Nama: <b>${escapeHtml(name)}</b>\n` +
          `📊 Total buy: <b>${formatAngka(points)} File/Res</b>`;
      }
    }
  } else if (command === "/leaderboard") {
    if (leaderboard.length === 0) {
      reply =
        "🏆 <b>LEADERBOARD BALAP</b>\n" +
        "━━━━━━━━━━━━━━\n\n" +
        "Masih kosong 🗿\n\n" +
        "Tambah pake:\n" +
        "<code>/addjuara Roxy 20000</code>";
    } else {
      const sorted = [...leaderboard].sort((a, b) => b.points - a.points);
      const medals = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"];

      const lines = sorted.slice(0, 5).map((item, i) => {
        return `${medals[i]} <b>${escapeHtml(item.name)}</b>\n     └ ${formatAngka(item.points)} File/Res`;
      });

      reply =
        "🏆 <b>LEADERBOARD BALAP</b>\n" +
        "━━━━━━━━━━━━━━\n\n" +
        lines.join("\n\n") +
        "\n\n━━━━━━━━━━━━━━\n" +
        "🎁 Juara diambil peringkat 1-3";
    }
  } else if (command === "/topjuara") {
    if (leaderboard.length === 0) {
      reply = "Belum ada yang buy 🗿";
    } else {
      const top = [...leaderboard].sort((a, b) => b.points - a.points)[0];
      reply =
        "👑 <b>BUYER PALING BESAR</b>\n" +
        "━━━━━━━━━━━━━━\n\n" +
        `🥇 <b>${escapeHtml(top.name)}</b>\n` +
        `└ ${formatAngka(top.points)} File/Res`;
    }
  } else if (command === "/resetjuara") {
    leaderboard.length = 0;
    reply =
      "🗑️ <b>Leaderboard dikosongin!</b>\n\n" +
      "Semua data udah dihapus 🗿";
  }

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: reply,
      parse_mode: "HTML",
    }),
  });

  return res.status(200).json({ ok: true });
}
