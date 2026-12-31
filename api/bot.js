let leaderboard = global.leaderboard || [];
global.leaderboard = leaderboard;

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

  let reply = "Gw denger kok 🗿 Ketik /help buat liat perintahnya.";

  if (command === "/start") {
    reply = "Halo, bot leaderboardnya udah jalan 🗿\nKetik /help buat liat perintahnya.";
  } else if (command === "/help") {
    reply = "Perintahnya:\n/addjuara Nama jumlah - tambah buyer\nContoh: /addjuara Roxy 20000\n/leaderboard - liat top 10, juara 1-3\n/topjuara - liat buyer paling besar\n/resetjuara - kosongin leaderboard\n/ping - tes bot";
  } else if (command === "/ping") {
    reply = "Pong 🗿";
  } else if (command === "/addjuara") {
    if (args.length === 0) {
      reply = "Formatnya gini jir:\n/addjuara Roxy 20000";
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
        reply = `Total buy ${existing.name} ditambah ${points}, sekarang ${existing.points} 🗿`;
      } else {
        leaderboard.push({ name, points });
        reply = `${name} masuk leaderboard dengan total buy ${points} 🗿`;
      }
    }
  } else if (command === "/leaderboard") {
    if (leaderboard.length === 0) {
      reply = "Leaderboardnya masih kosong 🗿\nTambah pake /addjuara Roxy 20000";
    } else {
      const sorted = [...leaderboard].sort((a, b) => b.points - a.points);
      const medals = ["🥇", "🥈", "🥉"];
      const lines = sorted.slice(0, 10).map((item, i) => {
        if (i < 3) return `${medals[i]} ${item.name} - ${item.points}`;
        return `${i + 1}. ${item.name} - ${item.points}`;
      });
      reply = "🏆 Leaderboard Top 10\nJuara diambil 1-3\n\n" + lines.join("\n");
    }
  } else if (command === "/topjuara") {
    if (leaderboard.length === 0) {
      reply = "Belum ada yang buy 🗿";
    } else {
      const top = [...leaderboard].sort((a, b) => b.points - a.points)[0];
      reply = `🏆 Buyer paling besar:\n\n🥇 ${top.name} - ${top.points}`;
    }
  } else if (command === "/resetjuara") {
    leaderboard.length = 0;
    reply = "Leaderboardnya udah dikosongin 🗿";
  }

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: reply }),
  });

  return res.status(200).json({ ok: true });
}
