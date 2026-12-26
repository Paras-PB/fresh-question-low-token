'use strict';
const $ = id => document.getElementById(id);
const create = (tag, text, cls = '') => {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = cls;
  return node;
};
const button = (label, action, cls) => {
  const node = create('button',label,cls);
  node.type = 'button';
  node.onclick = action;
  return node;
};
const explanation = 'After step 1, 3x = 15. The 3 multiplies x, so divide both sides by 3 to undo that multiplication. On the left, 3x ÷ 3 = x. On the right, 15 ÷ 3 = 5. So x = 5. Check it by substituting 5 into the original equation. 3 × 5 + 6 = 21.';
// Shows **bold** and `code`. Text is never treated as HTML.
function format(text) {
  const box = create('div','','answer');
  for (const part of text.split(/((?<![\w)])\*\*(?![\s*])[^\n]*?[^\s*]\*\*(?!\w)|`[^`\n]+`)/)) {
    if (part.startsWith('**') && part.endsWith('**') && part.length>4) box.append(create('strong',part.slice(2,-2)));
    else if (part.startsWith('`') && part.endsWith('`') && part.length>2) box.append(create('code',part.slice(1,-1)));
    else if (part) box.append(create('span',part));
  }
  return box;
}
function initial(sample) {
  const book = {...Notebook.empty(),active:1,size:10};
  if (sample) {
    const pairs = [
      [1,'Solve 2x + 4 = 12','1. Subtract 4 from both sides. 2x = 8.\n2. Divide by 2. x = 4.'],
      [2,'Solve 3x + 6 = 21','1. Subtract 6 from both sides.\n3x = 21 − 6 = 15\n\n2. Divide both sides by 3.\nx = 15 ÷ 3 = 5'],
      [3,'Factor x² − 9','1. Write 9 as 3².\n2. Use the difference of squares. (x − 3)(x + 3).'],
      [6,'Solve 5x − 7 = 18','1. Add 7. 5x = 25.\n2. Divide by 5. x = 5.'],
      [7,'Expand (x + 2)²','1. Multiply (x + 2)(x + 2).\n2. Collect terms. x² + 4x + 4.'],
      [8,'Solve x² = 49','1. Take both square roots of 49.\n2. The two solutions are x = 7 and x = −7.']
    ];
    for (const [id,question,answer] of pairs) book.threads[id]=[{question,answer}];
    book.active=8;
  }
  return book;
}
let book, key, previous, enabled=false, busy=false;
const drafts=new Map();
const note = text => { $('notice').textContent=text; };
function save(){
  try {
    localStorage.setItem(key,JSON.stringify(book));
    localStorage.setItem('fq.current',$('book').value);
    $('save').textContent='Saved on this device';
  } catch { $('save').textContent='Storage unavailable · session only'; }
}
function load(){
  key='fq.v2.'+$('book').value;
  previous=null;
  book=initial($('book').value==='sample');
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if (data?.threads && data.keep && data.size) book=data;
  } catch { $('save').textContent='Local storage unavailable'; }
  render();
}
function show(title,text) {
  $('outTitle').textContent=title;
  $('result').value=text;
  $('copy').textContent='Copy text';
  $('output').showModal();
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); note('Copied. Paste into a fresh chat, then save the reply here.'); }
  catch { show('Copy this prompt',text); $('result').select(); }
}
function navigate(id){
  if (id!==book.active) previous=book.active;
  book.active=id;
  book.size=Math.max(book.size,id);
  save(); render();
  window.scrollTo(0,0);
}
function submit(text){
  try {
    const plan=Notebook.route(book,text);
    const old=book.active;
    Notebook.apply(book,plan);
    if (plan.kind==='reset') {
      book.active=Number(Object.keys(book.threads).length ? Math.max(...Object.keys(book.threads).map(Number))+1 : 1);
      if (book.active>999) book.active=Array.from({length:999},(_,i)=>i+1).find(id=>!book.threads[id]) || old;
    }
    if (old!==book.active) previous=old;
    book.size=Math.max(book.size,book.active);
    drafts.delete(key+':q:'+old);
    save(); render();
    if (plan.kind==='summary') show('Q'+plan.id+' summary',plan.message);
    else if (plan.message) note(plan.message);
    if (plan.kind==='ask') {
      const turns=book.threads[plan.id];
      if ($('book').value==='sample' && plan.id===2 && turns.length===2 &&
          /^explain (?:the )?step 2 of q(?:uestion)?\s*2[?.!]?$/i.test(plan.question)) {
        attach(2,explanation,'Prepared example');
      } else $('pending').scrollIntoView({block:'nearest'});
    }
  } catch (err) { note(err.message); }
}
function attach(id,text,source) {
  try {
    Notebook.respond(book,id,text);
    if (source) book.threads[id].at(-1).source=source;
    drafts.delete(key+':a:'+id);
    save(); render();
    $('ask').scrollIntoView({block:'nearest'});
  } catch (err) { note(err.message); }
}
async function askAI(id){
  const target=book;
  busy=true;
  render(); note('Waiting for the answer to Q'+id+'…');
  try {
    const response=await fetch('/answer',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({thread:target.threads[id],keep:target.keep})});
    const data=await response.json();
    if (!response.ok) throw new Error(data.error);
    busy=false;
    attach(id,data.answer,data.usage ? 'AI · '+data.usage.input_tokens+' input / '+data.usage.output_tokens+' output tokens' : 'AI');
  } catch (err) { busy=false; render(); note(err.message); }
}
function editor(parent,id,turn,thread){
  const form=create('form','');
  form.id='pending';
  const label=create('label','Answer for Q'+id);
  label.htmlFor='answer';
  const field=create('textarea','');
  field.id='answer'; field.rows=4; field.maxLength=32000; field.required=true;
  field.placeholder='Paste a reply here or write your own solution…';
  const name=key+':a:'+id;
  field.value=drafts.get(name)||'';
  field.oninput=()=>drafts.set(name,field.value);
  const actions=create('div','','actions');
  const saveAnswer=create('button','Save answer','primary');
  actions.append(button('Copy prompt',()=>copy(Notebook.prompt(thread,book.keep))));
  if (enabled) actions.append(button('Ask AI',()=>askAI(id)));
  actions.append(saveAnswer);
  form.append(label,field,actions);
  form.onsubmit=e=>{ e.preventDefault(); attach(id,field.value); };
  form.append(button('Edit question',()=>{
    if (field.value && !confirm('Discard this unsaved answer and edit the question?')) return;
    thread.pop();
    if (!thread.length) delete book.threads[id];
    drafts.delete(name);
    drafts.set(key+':q:'+id,turn.question);
    save(); render(); $('question').focus();
  },'plain'));
  parent.append(form);
}
function render(){
  note('');
  const id=book.active;
  const thread=book.threads[id] || [];
  const demo=$('book').value==='sample';
  const completed=Object.values(book.threads).filter(t=>t[0]?.answer).length;
  $('count').textContent=completed+' of '+book.size+' answered';
  $('bar').max=book.size; $('bar').value=completed;
  $('numbers').replaceChildren();
  for(let i=1;i<=book.size;i++){
    const turns=book.threads[i];
    const row=button('',()=>navigate(i),'slot');
    row.setAttribute('aria-current',String(i===id));
    row.append(create('b','Q'+i),create('span',turns?.[0].question||'Not started'),
      create('em',turns ? turns.at(-1).answer ? '✓' : '…' : '○'));
    row.title=turns?.[0].question || 'Start Q'+i;
    $('numbers').append(row);
  }
  $('add').disabled=book.size>=999;
  $('back').hidden=!previous || previous===id;
  $('back').textContent='← Back to Q'+previous;
  $('tag').textContent='Question '+id+' / '+book.size;
  $('sum').disabled=!thread.length;
  $('remove').disabled=!thread.length;
  const area=$('thread');
  area.replaceChildren();
  if (!thread.length) {
    area.append(create('h1','Start Q'+id),create('p','Enter your question below. Other answers stay in their own threads.','muted'));
  }
  for(const [index,turn] of thread.entries()){
    const block=create('article','',index?'reply':'');
    if (index) block.append(create('small','Follow-up '+index));
    block.append(create(index?'h3':'h1',turn.question));
    if (turn.answer) {
      block.append(format(turn.answer));
      if (turn.source) block.append(create('small',turn.source));
    } else editor(block,id,turn,thread);
    area.append(block);
  }
  if (demo && (id===8 || id===2) && book.threads[2]?.length===1 && thread.at(-1)?.answer) {
    const tip=create('div','','example');
    tip.append(create('small','Try the example'),button('Explain step 2 of Q2 ↗',()=>submit('Explain step 2 of Q2')));
    area.append(tip);
  }
  const pending=thread.length && !thread.at(-1).answer;
  $('ask').hidden=!!pending;
  $('where').textContent=thread.length?'Follow up on Q'+id:'Question '+id;
  $('question').placeholder=thread.length?'Ask about this answer or type “Explain step 2 of Q2”':'Type a question here…';
  $('send').textContent=thread.length?'Add follow-up ↗':'Add question ↗';
  const name=key+':q:'+id;
  $('question').value=drafts.get(name)||'';
  $('question').oninput=()=>drafts.set(name,$('question').value);
  $('mode').textContent=enabled?'Ask AI available · API charges apply':'Copy & paste mode';
  $('settings').textContent=Object.entries(book.keep).map(([k,v])=>k+' · '+v).join('   /   ');
  $('book').disabled=busy;
  if (busy) document.querySelectorAll('main button,main textarea').forEach(n=>n.disabled=true);
  else {
    for (const el of [$('question'),$('send'),$('reset'),$('back'),$('export'),$('import')]) el.disabled=false;
  }
}
$('ask').onsubmit=e=>{
  e.preventDefault();
  submit($('question').value);
};
$('book').onchange=()=>{load();save();};
$('add').onclick=()=>navigate(book.size+1);
$('back').onclick=()=>navigate(previous);
$('sum').onclick=()=>show('Q'+book.active+' summary',Notebook.summary(book.threads[book.active]));
$('remove').onclick=()=>{
  if (!confirm('Delete Q'+book.active+' and its follow-ups?')) return;
  delete book.threads[book.active];
  drafts.delete(key+':q:'+book.active);
  drafts.delete(key+':a:'+book.active);
  save(); render();
};
$('export').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(book,null,2)],{type:'application/json'}));
  link.download='question-book.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
$('import').onclick=()=>$('file').click();
$('file').onchange=async()=>{
  const file=$('file').files[0];
  if (!file) return;
  try {
    const next=Notebook.restore(await file.text());
    if (confirm('Replace this notebook with the imported one?')) {
      for (const k of drafts.keys()) if (k.startsWith(key+':')) drafts.delete(k);
      book=next; previous=null; save(); render(); note('Imported.');
    }
  } catch (err) { note(err.message); }
  $('file').value='';
};
$('help').onclick=()=>$('guide').showModal();
$('reset').onclick=()=>{
  if (!confirm('Reset this notebook and erase all its saved changes?')) return;
  for (const k of drafts.keys()) if (k.startsWith(key+':')) drafts.delete(k);
  book=initial($('book').value==='sample'); previous=null; save(); render();
};
$('copy').onclick=async()=>{
  try { await navigator.clipboard.writeText($('result').value); $('copy').textContent='Copied'; }
  catch { $('result').select(); $('copy').textContent='Press Ctrl+C or ⌘C'; }
};
try { if (localStorage.getItem('fq.current')==='own') $('book').value='own'; } catch {}
load();
if (location.hostname==='127.0.0.1') {
  fetch('/status').then(r=>r.json()).then(s=>{ if (s.enabled) {enabled=true;render();} }).catch(()=>{});
}
