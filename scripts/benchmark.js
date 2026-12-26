'use strict';
const N=require('../src/core');
const book=N.empty();
const order=[1,2,3,6,7,8];
for (const id of order) {
  N.apply(book,N.route(book,'//new Q'+id+': Solve 3x + '+id+' = 21.'));
  N.respond(book,id,'1. Subtract '+id+' from both sides. 3x = '+(21-id)+'.\n2. Divide by 3. x = '+(21-id)+'/3.');
}
N.apply(book,N.route(book,'Explain step 2 of Q2'));
const all=[...order.map(id=>book.threads[id][0]),book.threads[2][1]];
const cases={full:all,scoped:book.threads[2]};
async function measure(){
  for (const [label,thread] of Object.entries(cases)){
    const {instructions,input}=N.request(thread);
    const packet={model:process.env.OPENAI_MODEL || 'gpt-5-mini',instructions,input};
    const result={label,messages:input.length,jsonBytes:Buffer.byteLength(JSON.stringify(packet))};
    if(process.argv.includes('--tokens')){
      if (!process.env.OPENAI_API_KEY) throw Error('Set OPENAI_API_KEY for model token counts.');
      const res=await fetch('https://api.openai.com/v1/responses/input_tokens',{
        method:'POST',headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},
        body:JSON.stringify(packet),signal:AbortSignal.timeout(30000),redirect:'error'
      });
      if (!res.ok) throw Error('Token count failed with HTTP '+res.status);
      result.inputTokens=(await res.json()).input_tokens;
    }
    console.log(result);
  }
}
measure().catch(err=>{console.error(err.message);process.exitCode=1;});
