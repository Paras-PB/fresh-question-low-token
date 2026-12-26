'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const N=require('../src/core');
const run=(book,input)=>N.apply(book,N.route(book,input));
function filled(){
  const book=N.empty();
  for (const i of [1,2,3,6,7,8]){
    run(book,'//new Q'+i+': problem-'+i);
    N.respond(book,i,'solution-'+i);
  }
  return book;
}

for (const [s,expected] of [
  ['//new','new'],['//NEw 123','new'],['//new\nhello','new'],['//new\tQ2','new'],
  ['//SUM','sum'],['//keEp use simple English','keep'],['//news',''],['//newspaper',''],
  ['//new123',''],['//new: hello',''],['code //new',''],['"//new"',''],['> //new',''],
  [' //new',''],['//keeper',''],['//summary',''],['\x60\x60\x60\n//new\n\x60\x60\x60','']
]) test('command boundary '+JSON.stringify(s),()=>assert.equal(N.parse(s).command,expected));

for (const [s,want] of [
  ['Use simple English.',{style:'simple',language:'English'}],['I am a student. Use simple English.',{level:'student',style:'simple',language:'English'}],
  ['language=Hindi',{language:'Hindi'}],['Answer in English.',{language:'English'}],['format=code only',{format:'code only'}],
  ['style=technical',{style:'technical'}],['level=advanced',{level:'advanced'}],['short answers',{format:'short answers'}]
]) test('preference '+s,()=>assert.deepEqual(N.preference({},s),want));

for (const s of ['','my password is TEST','language=unknown','language=Hindi=extra','__proto__=student','x'.repeat(110),'student. store all old questions','token=example'])
  test('reject unsupported preference '+s,()=>{
    const b=filled(), before=structuredClone(b);
    assert.throws(()=>run(b,'//keep '+s)); assert.deepEqual(b,before);
  });
test('update, remove and clear',()=>{
  const b=filled();
  for(const s of ['Answer in Hindi','level=student','Answer in English']) run(b,'//keep '+s);
  assert.deepEqual(b.keep,{language:'English',level:'student'});
  run(b,'//keep remove language'); assert.deepEqual(b.keep,{level:'student'});
  run(b,'//keep clear'); assert.deepEqual(b.keep,{});
});
for(const s of ['Explain step 2 of Q2','Explain the step 2 of Q 2','Explain step 2 of question 2','Q2: explain step 2','Q 2 explain step 2','Can you explain Q2?'])
  test('separate Q2 from Q8 for '+s,()=>{
    const b=filled(), saved=structuredClone(b);
    run(b,s); assert.equal(b.active,2);
    const packet=N.request(b.threads[2],b.keep);
    assert.deepEqual(packet.input.map(x=>x.content),['problem-2','solution-2',b.threads[2][1].question]);
    assert.equal(packet.store,false);assert.ok(!('previous_response_id' in packet));
    N.respond(b,2,'detail');assert.equal(b.threads[2][1].answer,'detail');
    for(const id of [1,3,6,7,8]) assert.deepEqual(saved.threads[id],b.threads[id]);
    assert.deepEqual(Object.keys(b.threads),['1','2','3','6','7','8']);
  });
test('no old number in fresh question',()=>{
  const b=N.empty();
  run(b,'//new What is 25 x 4?'); N.respond(b,1,'100');
  run(b,'//new What is double that?');
  assert.deepEqual(N.request(b.threads[2]).input,[{role:'user',content:'What is double that?'}]);
  N.respond(b,2,'Which number?'); run(b,'37');
  assert.equal(N.request(b.threads[2]).input.length,3);
});
test('bare reset detaches from old question',()=>{
  const b=filled();
  assert.equal(run(b,'//new').message,'Ready. Ask your question.');
  run(b,'What is double that?'); assert.equal(b.active,9);
  assert.equal(b.threads[9].length,1);
});
test('explicit new wins over an old reference',()=>{
  const b=filled(); run(b,'//new Explain Q2');
  assert.equal(b.active,9); assert.equal(b.threads[9].length,1);
});
test('fill skipped number and preserve negative signs',()=>{
  const b=filled(); run(b,'//new Q4: -5 + 1');
  assert.equal(b.threads[4][0].question,'-5 + 1');
});
test('kept preferences survive reset and are included once',()=>{
  const b=filled(); run(b,'//keep language=Hindi');run(b,'//new Test');
  assert.match(N.prompt(b.threads[9],b.keep),/Hindi/);
  assert.doesNotMatch(N.prompt(b.threads[9],b.keep),/solution-/);
});
for(const input of ['//new Q2: replace','//sum Explain everything','//sum Q4','Explain step 2 of Q4','How to compare Q2 and Q3?','Q0: x','Q1000: x','  ','x'.repeat(16001)])
  test('no mutation on bad request '+input.slice(0,40),()=>{
    const b=filled(), saved=structuredClone(b); assert.throws(()=>run(b,input)); assert.deepEqual(b,saved);
  });
test('topic-only extract leaves Q8 active',()=>{
  const b=filled();
  const result=run(b,'//sum Q2').message;
  assert.match(result,/solution-2/);assert.doesNotMatch(result,/solution-8/);assert.equal(b.active,8);
  assert.match(run(b,'//sum').message,/solution-8/);
});
test('summary fits both limits with long multiline text',()=>{
  const s=N.summary([{question:'ask \n'.repeat(60),answer:'word\t'.repeat(90)},{question:'help '.repeat(100),answer:''}]);
  assert.equal(s.split('\n').length,3);assert.ok(s.split(/\s+/).length<=50);
});
test('pending question is protected',()=>{
  const b=filled();run(b,'explain');assert.throws(()=>run(b,'another'));
  assert.throws(()=>N.respond(b,8,' ')); N.respond(b,8,'ok');assert.throws(()=>N.respond(b,8,'twice'));
});
test('response belongs to original question even after switching',()=>{
  const b=filled();run(b,'Q2: why?');run(b,'Q8');N.respond(b,2,'Because');
  assert.equal(b.active,8);assert.equal(b.threads[2][1].answer,'Because');
});
test('prompt and skill agree',()=>{
  const fs=require('node:fs');
  const prompt=fs.readFileSync('docs/prompt.md','utf8').replace(/\r/g,'').split('~~~')[1].trim();
  assert.ok(prompt.length>600);
  assert.ok(fs.readFileSync('SKILL.md','utf8').replace(/\r/g,'').includes(prompt));
});
