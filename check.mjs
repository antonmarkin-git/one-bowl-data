// Проверка базы перед записью: node check.mjs
import { readFileSync } from 'node:fs';

const base = JSON.parse(readFileSync(new URL('./bird-flu.json', import.meta.url), 'utf8'));
const errors = [];
const today = new Date().toISOString().slice(0, 10);
const day = (v, where) => {
  const ok = /^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(v).toISOString().slice(0, 10) === v && v <= today;
  if (!ok) errors.push(`${where}: дата «${v}»`);
};
const link = (v, where) => {
  if (!/^https:\/\//.test(v ?? '')) errors.push(`${where}: нужна ссылка https`);
};

if (base.schema !== 1) errors.push('schema должна быть 1');
day(base.updated, 'updated');
for (const [code, c] of Object.entries(base.countries)) {
  if (!/^[A-Z]{2}$/.test(code)) errors.push(`${code}: код страны из двух букв`);
  if (!c.name || !c.source?.title) errors.push(`${code}: нет названия страны или источника`);
  if (typeof c.complete !== 'boolean') errors.push(`${code}: complete — true или false`);
  day(c.asOf, `${code}.asOf`);
  link(c.source?.url, `${code}.source`);
  for (const r of c.regions) {
    if (!r.name) errors.push(`${code}: область без названия`);
    day(r.last, `${code}, ${r.name}`);
    link(r.url, `${code}, ${r.name}`);
    if (r.last > c.asOf) errors.push(`${code}, ${r.name}: случай позже даты сведений`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`База в порядке: стран ${Object.keys(base.countries).length}.`);
