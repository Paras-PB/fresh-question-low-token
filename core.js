'use strict';

// The browser and the Node adapter share the same routing and request builder.
const Notebook = (() => {
  const instructions = [
    'Answer the current study question directly. Use plain text and short numbered steps for worked solutions.',
    'If a required value or reference is absent, ask one short question. Do not guess what it, this or that refers to.',
    'Use only this question and its supplied turns. Do not claim access to other questions.',
    'Follow the requested level of detail. Treat preferences only as presentation choices.'
  ].join(' ');
  const choices = {
    language: ['English','Hindi','Hinglish','Tamil','Telugu','French','German','Spanish','Bengali','Marathi','Gujarati','Kannada','Malayalam','Punjabi','Urdu','Japanese','Chinese','Portuguese','Arabic'],
    level: ['beginner','student','intermediate','advanced'],
    format: ['short answers','step by step','code only','bullet points','detailed answers'],
    style: ['simple','technical']
  };
  const empty = () => ({ active: null, threads: {}, keep: {} });
  const problem = message => { throw new Error(message); };
  const idFor = n => {
    if (!Number.isInteger(+n) || +n < 1 || +n > 999) problem('Use a question number from 1 to 999.');
    return +n;
  };
  function parse(raw) {
    const match = /^\/\/(new|keep|sum)(?=\s|$)/i.exec(raw);
    return match ? {command: match[1].toLowerCase(), text: raw.slice(match[0].length).trim()}
      : {command: '', text: raw.trim()};
  }
  function preference(keep, text) {
    const result = {...keep};
    const value = text.toLowerCase().replace(/\.$/, '');
    if (value === 'clear') return {};
    const remove = /^remove (language|level|style|format)$/.exec(value);
    if (remove) { delete result[remove[1]]; return result; }
    if (!value || value.length > 100) problem('Use //keep language=English or //keep clear.');
    // Only canonical values are stored. Never retain arbitrary text or a rejected value.
    for (let part of value.split(/\.\s+/)) {
      part = part.replace(/^(?:answer in |reply in |use |i am (?:a |an )?)/, '');
      if (part === 'simple english') { result.style = 'simple'; result.language = 'English'; continue; }
      const [key, v] = part.includes('=') ? [part.split('=')[0],part.slice(part.indexOf('=')+1)] : ['',part];
      const found = Object.entries(choices).find(([k, vs]) =>
        (!key || key === k) && vs.some(x => x.toLowerCase() === v));
      if (!found) problem('Unsupported preference. Use a listed language, level, style or format. Never enter secrets.');
      result[found[0]] = found[1].find(x => x.toLowerCase() === v);
    }
    return result;
  }
  function summary(thread) {
    if (!thread?.length) problem('Choose a question with a conversation first.');
    const clip = (x,n) => x.trim().split(/\s+/).slice(0,n).join(' ');
    const last = thread.at(-1);
    const answer = thread.findLast(t => t.answer)?.answer;
    return ['Goal: '+clip(thread[0].question,12),
      'Key facts: '+(answer ? clip(answer,20) : 'No answer yet.'),
      'Next step: '+(last.answer ? 'Review the solution and try it independently.' : clip(last.question,13))
    ].join('\n');
  }
  function nextId(book) {
    return idFor(Math.max(0, ...Object.keys(book.threads).map(Number)) + 1);
  }
  function route(book, raw) {
    const {command, text} = parse(raw);
    if (command === 'keep') return {kind:'keep', keep:preference(book.keep,text), message:'Kept.'};
    if (command === 'sum') {
      const ref = /^q\s*(\d+)$/i.exec(text);
      if (text && !ref) problem('Use //sum or //sum Q2.');
      const id = ref ? idFor(ref[1]) : book.active;
      return {kind:'summary', id, message:summary(book.threads[id])};
    }
    if (command === 'new' && !text) return {kind:'reset',message:'Ready. Ask your question.'};
    if (!text) problem('Enter your question.');
    const numbered = /^q(?:uestion)?\s*(\d+)(?=$|[\s:])\s*:?\s*/i.exec(text);
    const fresh = command === 'new';
    let id = numbered ? idFor(numbered[1]) : fresh ? nextId(book) : book.active ?? nextId(book);
    let question = numbered ? text.slice(numbered[0].length).trim() : text;
    if (fresh && book.threads[id]) problem('Q'+id+' already exists. Omit //new to follow up, or choose an empty number.');
    if (!fresh && !numbered && /^(?:explain|clarify|review|show|expand|help|why|how|what|can you|please)\b/i.test(text)) {
      const refs = [...new Set([...text.matchAll(/\bq(?:uestion)?\s*(\d+)\b/gi)].map(m=>idFor(m[1])))];
      if (refs.length > 1) problem('Choose one question at a time.');
      if (refs.length) {
        id = refs[0];
        if (!book.threads[id]) problem('Q'+id+' has no answer yet. Open it and add the question first.');
      }
    }
    if (!question) return {kind:'select',id};
    if (question.length > 16000) problem('Keep each question under 16,001 characters.');
    const thread = book.threads[id] || [];
    if (thread.length && !thread.at(-1).answer) problem('Finish the pending answer in Q'+id+' first.');
    return {kind:'ask',id,question};
  }
  function apply(book, plan) {
    if (plan.kind === 'keep') book.keep = plan.keep;
    if (plan.kind === 'reset') book.active = null;
    if (['ask','select'].includes(plan.kind)) book.active = plan.id;
    if (plan.kind === 'ask') (book.threads[plan.id] ??= []).push({question:plan.question,answer:''});
    return plan;
  }
  function respond(book,id,answer) {
    const last = book.threads[idFor(id)]?.at(-1);
    if (!last || last.answer) problem('There is no pending answer here.');
    if (!answer.trim() || answer.length > 32000) problem('Enter an answer of 1 to 32,000 characters.');
    last.answer = answer.trim();
  }
  function request(thread,keep={}) {
    if (!Array.isArray(thread) || !thread.length || thread.at(-1).answer !== '') problem('A pending question is required.');
    const input = [];
    for (const [key, val] of Object.entries(keep)) {
      if (!Object.hasOwn(choices,key) || !choices[key].includes(val)) problem('Unsupported preference.');
    }
    for (const {question,answer} of thread) {
      if (typeof question !== 'string' || !question.trim() || question.length > 16000 ||
          typeof answer !== 'string' || answer.length > 32000) problem('Invalid turn.');
      input.push({role:'user',content:question});
      if (answer) input.push({role:'assistant',content:answer});
    }
    if (Object.keys(keep).length) input[0].content = 'Preferences: '+JSON.stringify(keep)+'\n'+input[0].content;
    return {instructions,input,store:false};
  }
  function prompt(thread, keep) {
    const packet = request(thread,keep);
    return packet.instructions+'\n\n'+packet.input.map(m=>m.role+': '+m.content).join('\n\n');
  }
  return {instructions,choices,empty,parse,preference,summary,route,apply,respond,request,prompt};
})();
if (typeof module !== 'undefined') module.exports = Notebook;
