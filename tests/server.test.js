'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {Readable}=require('node:stream');
const {createServer}=require('../src/server');
const valid={thread:[{question:'Test',answer:''}],keep:{style:'simple'}};
async function simulate({url='/answer',method='POST',origin='http://127.0.0.1:4173',host='127.0.0.1:4173',key='test',data=valid,send=()=>{throw Error('No external calls');}}={}){
  const req=Object.assign(Readable.from([JSON.stringify(data)]),{url,method,headers:{origin,host,'content-type':'application/json'},socket:{localPort:4173}});
  const result={};
  const res={writeHead(code,headers){result.code=code;result.headers=headers;},end(body){result.body=body;}};
  await createServer({key,send}).listeners('request')[0](req,res);
  return result;
}
test('API adapter builds a new request with one thread and returns usage',async()=>{
  let packet;
  const res=await simulate({data:{...valid,previous_response_id:'ignored',input:'irrelevant',model:'ignored'},
    send:async (url,opts)=>{
      packet=JSON.parse(opts.body);
      return {ok:true,json:async()=>({status:'completed',usage:{input_tokens:17,output_tokens:2},output:[{type:'reasoning'},{content:[{type:'output_text',text:'OK'}]}]})};
    }});
  assert.equal(res.code,200); assert.equal(packet.store,false);
  assert.equal(packet.previous_response_id,undefined);assert.equal(packet.input.length,1);
  assert.equal(JSON.parse(res.body).usage.input_tokens,17);
  assert.equal(JSON.parse(res.body).answer,'OK');
});
for(const [name,params,code] of [
  ['disabled',{key:''},503],['foreign origin',{origin:'https://example.org'},403],['foreign host',{host:'example.org'},403],
  ['invalid input',{data:{thread:[]}},400],['unknown preference',{data:{...valid,keep:{format:'custom'}}},400],
  ['oversized input',{data:{text:'x'.repeat(200001)}},413],['network error',{},502],
  ['incomplete answer',{send:async()=>({ok:true,json:async()=>({status:'incomplete'})})},502],
  ['unsupported file',{url:'/server.js',method:'GET'},404],['page',{url:'/',method:'GET'},200],
  ['script',{url:'/core.js',method:'GET'},200],['status',{url:'/status',method:'GET'},200]
]) test(name,async()=>assert.equal((await simulate(params)).code,code));

test('the server and offline page load the same notebook assets',async()=>{
  const fs=require('node:fs');
  const page=await simulate({url:'/',method:'GET'});
  assert.equal(page.body,fs.readFileSync('index.html','utf8'));
  const paths=[...page.body.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(paths,['src/style.css','src/core.js','src/app.js']);
  for (const file of paths) {
    const response=await simulate({url:'/'+file,method:'GET'});
    assert.equal(response.code,200);
    assert.equal(response.body,fs.readFileSync(file,'utf8'));
  }
  assert.equal((await simulate({url:'/src/server.js',method:'GET'})).code,404);
});
