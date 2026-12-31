// Checks the generated Dhaka data: run `node scripts/check-dhaka.mjs`
import { readFileSync } from 'node:fs'
const d = JSON.parse(readFileSync('src/data/dhaka.json', 'utf8')), src = readFileSync('src/lib/dhaka.ts', 'utf8')
const want = (k) => Number(src.match(new RegExp(`${k} = (\\d+)`))[1]), bad = []
const ok = (c, m) => c || bad.push(m)
ok(d.places.length === want('DHAKA_PLACES'), 'DHAKA_PLACES is out of date'); ok(d.areas.length === want('DHAKA_AREAS'), 'DHAKA_AREAS is out of date')
const seen = new Set()
for (const p of d.places) {
  const [name, x, y, a, t, k, street, hours] = p, key = `${name}|${x}|${y}`
  ok(name.trim().length > 1, `short name ${name}`); ok(Math.abs(x) < 13000 && Math.abs(y) < 14500, `outside the city: ${name}`); ok(d.areas[a] && d.types[t], `bad area or type: ${name}`); ok(k >= 0 && k < 1 << d.kinds.length, `bad kinds: ${name}`)
  ok(!hours || /^(24\/7|\d\d:\d\d-\d\d:\d\d)$/.test(hours), `bad hours: ${name}`); ok(!seen.has(key), `twice: ${name}`); seen.add(key)
}
console.log(bad.length ? bad.slice(0, 20).join('\n') : `${d.places.length} places in ${d.areas.length} areas, all fine`); process.exit(bad.length ? 1 : 0)
