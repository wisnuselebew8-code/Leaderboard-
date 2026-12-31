async function redis(cmd) {
  const r = await fetch(process.env.UPSTASH_REDIS_REST_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}` },
    body: JSON.stringify(cmd)
  });
  return (await r.json()).result;
}
export { redis };

export default async function handler(req, res) {
  const data = JSON.parse(await redis(["GET", "buyers"]) || "{}");
  const urut = Object.values(data).sort((a, b) => b.file - a.file);
  while (urut.length < 3) urut.push({ nama: "-", file: 0 });
  res.json({ "1": urut[0], "2": urut[1], "3": urut[2] });
}
