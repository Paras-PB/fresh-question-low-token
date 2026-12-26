'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>'+read('src/style.css')+'</style>')
  .replace(/<script defer src="src\/(?:app|core)\.js"><\/script>/g,'')
  .replace('</body>',()=>'<script>'+read('src/core.js')+'</script>\n<script>'+read('src/app.js')+'</script></body>');
if (/<(?:script|link)\b[^>]*\b(?:src|href)=/i.test(html)) throw Error('Unbundled asset');
const dir = path.join(root,'dist');
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'Question-Book.html'),html);
