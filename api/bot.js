import { redis } from "./leaderboard.js";

export default async function handler(req, res) {
  const msg = req.body?.message;
  if (!msg) return res.json({ ok: true });
  if (String(msg.from.id) !== process.env.ADMIN_ID) return res.json({ ok: true });

  const text = (msg.text || "").trim();

  async function kirim(t) {
    await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: msg.chat.id, text: t })
    });
  }

  let buyers = JSON.parse(await redis(["GET", "buyers"]) || "{}");
  const add = text.match(/^\/addjuara\s+(.+),(\d+)$/i);
  const kurang = text.match(/^\/kurangjuara\s+(.+),(\d+)$/i);

  if (add || kurang) {
    const m = add || kurang;
    const nama = m[1].trim();
    const kunci = nama.toLowerCase();
    if (!buyers[kunci]) buyers[kunci] = { nama, file: 0 };
    buyers[kunci].file += add ? parseInt(m[2]) : -parseInt(m[2]);
    if (buyers[kunci].file < 0) buyers[kunci].file = 0;
    await redis(["SET", "buyers", JSON.stringify(buyers)]);

    const urut = Object.values(buyers).sort((a, b) => b.file - a.file);
    const rank = urut.findIndex(x => x.nama.toLowerCase() === kunci) + 1;
    await kirim(`✅ ${nama} ${add ? "+" : "-"}${m[2]} = ${buyers[kunci].file} File/Res\n🏆 Posisi sekarang: Juara ${rank}`);
  } else if (text === "/reset") {
    await redis(["SET", "buyers", "{}"]);
    await kirim("🔄 Semua data direset");
  } else if (text === "/cek") {
    const urut = Object.values(buyers).sort((a, b) => b.file - a.file);
    await kirim(urut.length
      ? urut.map((x, i) => `${i + 1}. ${x.nama} - ${x.file} File/Res`).join("\n")
      : "Belum ada data");
  }

  res.json({ ok: true });
}