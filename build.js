'use strict';
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
  .replace(/<script defer src="(?:app|core)\.js"><\/script>/g,'')
  .replace('</body>',()=>'<script>'+read('core.js')+'</script>\n<script>'+read('app.js')+'</script></body>');
if (/\b(?:src|href)="(?:app.js|core.js|style.css)"/.test(html)) throw Error('Unbundled asset');
const dir = path.join(__dirname,'dist');
fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'Question-Book.html'),html);
