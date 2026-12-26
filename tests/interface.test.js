'use strict';
// Minimal DOM doubles exercise the actual event handlers, with no browser or network.
const fs=require('node:fs');
const vm=require('node:vm');
const test=require('node:test');
const assert=require('node:assert/strict');
class Element {
  constructor(){ this.children=[];this.value='';this.textContent=''; }
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(){this.children=[];}
  setAttribute(k,v){this[k]=v;}
  scrollIntoView(){}
  requestSubmit(){this.onsubmit({preventDefault(){}});}
  showModal(){this.open=true;}
  get text(){return [this.textContent,...this.children.map(c=>c.text)].join('\n');}
  find(predicate){if(predicate(this))return this;for(const c of this.children){const match=c.find(predicate);if(match)return match;}}
}
function open(storage=new Map()){
  const ids=Object.fromEntries([...fs.readFileSync('index.html','utf8').matchAll(/ id="(\w+)"/g)].map(m=>[m[1],new Element()]));
  ids.book.value='sample';
  const $=id=>ids[id]||ids.thread.find(node=>node.id===id);
  const sandbox=vm.createContext({location:{hostname:''},window:{scrollTo(){}},document:{getElementById:$,createElement:()=>new Element()},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
  for (const file of ['src/core.js','src/app.js']) vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{filename:file});
  return {$,storage,select:i=>$('numbers').children[i-1].onclick(),ask:text=>{$('question').value=text;$('ask').requestSubmit();},
    answer:text=>{$('answer').value=text;$('pending').requestSubmit();}};
}
test('click example from Q8, read under Q2, return to Q8 and reload',()=>{
  const {$,storage}=open();
  assert.equal($('count').textContent,'6 of 10 answered');
  const q8=$('thread').children[0].text;
  $('thread').find(n=>n.textContent.startsWith('Explain step 2')).onclick();
  assert.equal($('tag').textContent,'Question 2 / 10');
  assert.match($('thread').children[0].text,/3x \+ 6/);
  assert.match($('thread').children[1].text,/undo that multiplication/);
  $('back').onclick();
  assert.equal($('thread').children[0].text,q8);
  const next=open(storage);
  next.select(2);
  assert.match(next.$('thread').text,/undo that multiplication/);
  next.select(4);
  assert.equal(next.$('where').textContent,'Question 4');
});
test('own notebook attaches a typed follow-up under Q2 without disturbing Q8',()=>{
  const {$,select,ask,answer}=open();
  $('book').value='own';$('book').onchange();
  for(const id of [1,2,3,6,7,8]){
    select(id);ask('Question number '+id);answer('Saved solution '+id);
  }
  ask('Explain the step 2 of Q 2');
  assert.equal($('tag').textContent,'Question 2 / 10');
  answer('Detailed explanation for Q2');
  assert.match($('thread').text,/Saved solution 2[\s\S]*Detailed explanation for Q2/);
  assert.doesNotMatch($('thread').text,/Saved solution 8/);
  $('back').onclick();
  assert.match($('thread').text,/Saved solution 8/);
  assert.doesNotMatch($('thread').text,/Detailed explanation/);
  ask('//sum Q2');assert.match($('result').value,/Detailed explanation/);
  assert.equal($('tag').textContent,'Question 8 / 10');
});
test('manual pending answers survive navigation, drafts and errors',()=>{
  const {$,select,ask,answer}=open();
  select(4);ask('Question four');$('answer').value='draft';$('answer').oninput();
  select(5);ask('Question five');answer('Five');select(4);
  assert.equal($('answer').value,'draft');answer('Four');
  ask('//new Q4: conflicting title');assert.match($('notice').textContent,/already exists/);
  assert.match($('thread').text,/Four/);
});
