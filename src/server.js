'use strict';
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const {request} = require('./core');
const files = {
  '/':'../index.html',
  '/src/app.js':'app.js', '/src/core.js':'core.js', '/src/style.css':'style.css',
  // Allow previously cached versions of index.html to load their original paths.
  '/app.js':'app.js', '/core.js':'core.js', '/style.css':'style.css'
};
const mime = {html:'text/html',js:'text/javascript',css:'text/css'};

function createServer({key=process.env.OPENAI_API_KEY, model=process.env.OPENAI_MODEL || 'gpt-5-mini', send=fetch}={}) {
  return http.createServer(async (req,res)=>{
    const host = '127.0.0.1:'+req.socket.localPort;
    const reply = (status,data,type='application/json')=>{
      res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
        'Content-Security-Policy':"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'",
        'X-Content-Type-Options':'nosniff'});
      res.end(typeof data==='string' ? data : JSON.stringify(data));
    };
    if (req.headers.host!==host) return reply(403,{error:'Open the local address printed by the server.'});
    try {
      if (req.method==='GET' && Object.hasOwn(files,req.url)) {
        const file = files[req.url];
        return reply(200,await fs.readFile(path.join(__dirname,file),'utf8'),mime[file.split('.').pop()]);
      }
      if (req.method==='GET' && req.url==='/status') return reply(200,{enabled:!!key});
      if (req.method!=='POST' || req.url!=='/answer') return reply(404,{error:'Unknown route.'});
      if (req.headers.origin!=='http://'+host || req.headers['content-type']!=='application/json')
        return reply(403,{error:'Only local JSON requests are supported.'});
      if (!key) return reply(503,{error:'No API key configured. Paste an answer below.'});
      let body='';
      req.setEncoding('utf8');
      for await (const chunk of req) {
        body+=chunk;
        if (body.length>200000) return reply(413,{error:'This thread is too long. Start a fresh question with a summary.'});
      }
      let packet;
      try {
        const {thread,keep}=JSON.parse(body);
        packet=request(thread,keep);
      } catch { return reply(400,{error:'Invalid question or preference.'}); }
      const response=await send('https://api.openai.com/v1/responses',{
        method:'POST',redirect:'error',signal:AbortSignal.timeout(60000),
        headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
        body:JSON.stringify({...packet,model,max_output_tokens:2500})
      });
      if (!response.ok) return reply(502,{error:'Model request failed ('+response.status+'). Retry or paste an answer.'});
      const data=await response.json();
      const answer=data.output?.flatMap(item=>item.content||[])
        .filter(item=>item.type==='output_text').map(item=>item.text).join('\n').trim();
      if (data.status!=='completed' || !answer) return reply(502,{error:'Incomplete reply. Try a shorter question or paste your answer.'});
      return reply(200,{answer,usage:data.usage});
    } catch { return reply(502,{error:'Connection failed. Your question is still here.'}); }
  });
}
if (require.main===module) {
  const port=Number(process.env.PORT || 4173);
  createServer().listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port));
}
module.exports={createServer};
