const fs = require('fs');
const html = fs.readFileSync('/tmp/scrap_recheck.html', 'utf-8');

const LIST_ITEM_REGEX = /<li>\s*<a href="([a-z0-9_]+-\d+\.php)"[^>]*>\s*<img[^>]*src=([^\s>]+)[^>]*title="([^"]+)"[^>]*>\s*<strong[^>]*>\s*<span>([^<]+)<\/span>/g;

// 同时支持全名 + 三字母缩写
const MONTH_MAP = {
  january: '01', jan: '01',
  february: '02', feb: '02',
  march: '03', mar: '03',
  april: '04', apr: '04',
  may: '05',
  june: '06', jun: '06',
  july: '07', jul: '07',
  august: '08', aug: '08',
  september: '09', sep: '09', sept: '09',
  october: '10', oct: '10',
  november: '11', nov: '11',
  december: '12', dec: '12',
};

const parseDate = (title) => {
  const patterns = [
    { re: /Released\s+(\d{4}),\s+([A-Za-z]+)(?:\s+(\d{1,2}))?/, ord: ['y', 'm', 'd'] },
    { re: /Announced\s+(\d{4}),\s+([A-Za-z]+)(?:\s+(\d{1,2}))?/, ord: ['y', 'm', 'd'] },
    { re: /Announced\s+([A-Za-z]+)\s+(\d{4})/, ord: ['m', 'y'] },
    { re: /Released\s+([A-Za-z]+)\s+(\d{4})/, ord: ['m', 'y'] },
  ];
  for (const p of patterns) {
    const m = title.match(p.re);
    if (!m) continue;
    let y, mn, d = '01';
    for (let i = 0; i < p.ord.length; i++) {
      const k = p.ord[i];
      const v = m[i + 1];
      if (k === 'y') y = v;
      if (k === 'm') mn = v;
      if (k === 'd' && v) d = v;
    }
    if (!y || !mn) continue;
    const month = MONTH_MAP[mn.toLowerCase()];
    if (!month) continue;
    return y + '-' + month + '-' + d.padStart(2, '0');
  }
  return null;
};

let m, ok = 0, fail = 0;
const samples = [];
const failedSamples = [];
while ((m = LIST_ITEM_REGEX.exec(html)) !== null) {
  const d = parseDate(m[3]);
  if (d) {
    ok++;
    if (samples.length < 8) samples.push({ name: m[4], date: d });
  } else {
    fail++;
    if (failedSamples.length < 5) failedSamples.push(m[3].slice(0, 100));
  }
}
console.log('parsed_ok =', ok, ' failed =', fail);
console.log('OK samples:', JSON.stringify(samples, null, 2));
console.log('FAILED samples:', JSON.stringify(failedSamples, null, 2));
