async function redis(cmd) {
  const r = await fetch(process.env.UPSTASH_REDIS_REST_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cmd),
  });
  return (await r.json()).result;
}

async function getBuyers() {
  return JSON.parse((await redis(["GET", "buyers"])) || "{}");
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).json({ ok: true, message: "Bot jalan" });
  }

  const message = req.body?.message;
  if (!message || !message.text) {
    return res.status(200).json({ ok: true });
  }

  const chatId = message.chat.id;
  const parts = message.text.trim().split(/\s+/);
  const command = parts[0].toLowerCase().split("@")[0];
  const args = parts.slice(1);
  const isAdmin = String(message.from.id) === String(process.env.ADMIN_ID);

  let reply = "Gw denger kok 🗿 Ketik /help buat liat perintahnya.";

  if (command === "/start") {
    reply = "Halo, bot leaderboardnya udah jalan 🗿\nKetik /help buat liat perintahnya.";
  } else if (command === "/help") {
    reply = "Perintahnya:\n/addjuara Nama jumlah - tambah buyer (admin)\nContoh: /addjuara Roxy 20000\n/leaderboard - liat top 10, juara 1-3\n/topjuara - buyer paling besar\n/resetjuara - kosongin (admin)\n/ping - tes bot";
  } else if (command === "/ping") {
    reply = "Pong 🗿";
  } else if (command === "/addjuara") {
    if (!isAdmin) {
      reply = "Lu bukan admin jir 🗿";
    } else if (args.length < 2 || isNaN(args[args.length - 1])) {
      reply = "Formatnya gini:\n/addjuara Roxy 20000";
    } else {
      const jumlah = parseInt(args[args.length - 1]);
      const nama = args.slice(0, -1).join(" ");
      const data = await getBuyers();
      const key = nama.toLowerCase();

      if (!data[key]) data[key] = { nama, file: 0 };
      data[key].file += jumlah;

      await redis(["SET", "buyers", JSON.stringify(data)]);
      reply = `Total buy ${nama} sekarang ${data[key].file} 🗿`;
    }
  } else if (command === "/leaderboard" || command === "/topjuara") {
    const data = await getBuyers();
    const urut = Object.values(data).sort((a, b) => b.file - a.file);

    if (urut.length === 0) {
      reply = "Leaderboardnya masih kosong 🗿";
    } else if (command === "/topjuara") {
      reply = `🏆 Buyer paling besar:\n\n🥇 ${urut[0].nama} - ${urut[0].file}`;
    } else {
      const medals = ["🥇", "🥈", "🥉"];
      const lines = urut.slice(0, 10).map((item, i) => {
        const label = i < 3 ? medals[i] : `${i + 1}.`;
        return `${label} ${item.nama} - ${item.file}`;
      });
      reply = "🏆 Leaderboard Top 10\nJuara diambil 1-3\n\n" + lines.join("\n");
    }
  } else if (command === "/resetjuara") {
    if (!isAdmin) {
      reply = "Lu bukan admin jir 🗿";
    } else {
      await redis(["DEL", "buyers"]);
      reply = "Leaderboardnya udah dikosongin 🗿";
    }
  }

  await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: reply }),
  });

  return res.status(200).json({ ok: true });
}
