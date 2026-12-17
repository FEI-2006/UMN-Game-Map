'use strict';

// Produce a one-file copy from the same sources and assets used in the browser.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const dist = path.join(__dirname, 'dist');
const read = (name, encoding = 'utf8') => fs.readFileSync(path.join(dist, name), encoding);
const data = (name, mime) => 'data:' + mime + ';base64,' + read(name, 'base64');

let html = read('index.html').replace('url(pixel.woff2)', 'url(' + data('pixel.woff2', 'font/woff2') + ')');
let count = 0;
html = html.replace(/<script src="([^"?]+)(?:\?[^"]*)?"><\/script>/g, (_, file) => {
  let js = read(file);
  if (file === 'archive6.js') {
    for (const image of ['northrop-2010.jpg', 'bridge-2014.jpg', 'green-line-2019.jpg']) {
      assert.ok(js.includes("src:'" + image + "'"), 'Missing photo reference ' + image);
      js = js.replace("src:'" + image + "'", () => "src:'" + data(image, 'image/jpeg') + "'");
    }
  }
  assert.ok(!/<\/script/i.test(js), 'Inline script escaping required in ' + file);
  count++;
  return '<script>\n' + js + '\n</script>';
});
assert.ok(count && !html.includes('<script src='), 'Some scripts were not bundled');
const notices = ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'dist/three-LICENSE.txt', 'dist/font-LICENSE.txt']
  .map(name => fs.readFileSync(path.join(__dirname, name), 'utf8'))
  .join('\n\n').replaceAll('--', '- -');
html = html.replace('</head>', () => '<!--\n' + notices + '\n-->\n</head>');
const output = path.resolve(process.argv[2] || 'UMN-Game-Map.html');
assert.equal(path.extname(output).toLowerCase(), '.html', 'Use an .html output path');
fs.writeFileSync(output, html, { flag: 'wx' });
console.log('Bundled ' + count + ' scripts and the offline assets into ' + output);
