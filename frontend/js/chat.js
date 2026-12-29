const $ = id => document.getElementById(id);
const API = '/api/v1';
const GREETING = 'Commander VQPULA at your service, Lord Frank White. What are we working on?';
const MISSIONS = [
  ['Plan a campaign', 'Help me plan a campaign. Ask me what you need to know first.'],
  ['Write sharp copy', 'Write three short promotional posts. Ask me what the product is first.'],
  ['Stress-test an idea', 'I will describe an idea. Tell me honestly where it is weak.'],
  ['Know your master', 'Who is your master?']
];
let current = null, chats = [], busy = false, stopped = false, abort = null, history = [];

async function api(path, options) {
  const r = await fetch(API + path, options);
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || 'Request failed');
  return r;
}
const json = async (path, options) => (await api(path, options)).json();
const make = (tag, props) => Object.assign(document.createElement(tag), props);
// Reasoning models may wrap their scratch work in <think> tags; only the answer is shown.
const answer = text => text.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart();
const scroll = () => { $('log').scrollTop = $('log').scrollHeight; };

/* Safe mini-markdown: everything is added as text nodes, never as HTML. */
function inline(el, text) {
  text.split(/(\*\*[^*]+\*\*)/).forEach(part =>
    el.append(/^\*\*[^*]+\*\*$/.test(part) ? make('strong', { textContent: part.slice(2, -2) }) : part));
  return el;
}
function format(target, text) {
  target.replaceChildren();
  text.split('```').forEach((chunk, i) => {
    if (i % 2) return target.append(make('pre', { textContent: chunk.replace(/^[\w-]*\n/, '') }));
    let list = null, para = null;
    chunk.split('\n').forEach(line => {
      const item = line.match(/^\s*(?:([-*•])|\d+[.)])\s+(.*)/), head = line.match(/^#{1,4}\s+(.*)/);
      if (item) {
        const tag = item[1] ? 'UL' : 'OL';
        if (list?.tagName !== tag) {
          list = make(tag, {});
          if (tag === 'OL') list.start = parseInt(line, 10);
          target.append(list);
        }
        list.append(inline(make('li', {}), item[2])); para = null;
      } else if (head) { target.append(inline(make('h3', {}), head[1])); list = para = null; }
      else if (!line.trim()) { list = para = null; }
      else {
        if (!para) { para = make('p', {}); target.append(para); } else para.append('\n');
        inline(para, line); list = null;
      }
    });
  });
}

function bubble(role, text = '') {
  $('log').querySelector('.hero')?.remove();
  const el = make('article', { className: 'msg ' + role });
  const body = make('div', { className: 'text' });
  el.append(make('span', { className: 'label', textContent: role === 'user' ? 'Lord Frank White I' : 'Commander VQPULA' }), body);
  if (role === 'user') body.append(make('p', { textContent: text })); else format(body, answer(text));
  $('log').append(el);
  scroll();
  return { el, body };
}
function tools(el, text, took) {
  const bar = make('div', { className: 'tools' });
  const copy = make('button', { type: 'button', textContent: 'Copy' });
  copy.onclick = () => navigator.clipboard.writeText(text).then(() => { copy.textContent = 'Copied'; }, () => { copy.textContent = 'Copy blocked'; });
  bar.append(copy);
  if ('speechSynthesis' in window) {
    const read = make('button', { type: 'button', textContent: 'Read aloud' });
    read.onclick = () => {
      if (speechSynthesis.speaking) return speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[*#`]/g, ''));
      u.rate = .95; u.pitch = .6;
      speechSynthesis.speak(u);
    };
    bar.append(read);
  }
  if (took) bar.append(make('small', { textContent: `Answered in ${took} s` }));
  el.append(bar);
}
function welcome() {
  const hero = make('div', { className: 'hero' });
  hero.append(make('img', { src: 'assets/images/cinema/hands.webp', alt: '' }),
    make('h2', { textContent: 'Awaiting your order' }), make('p', { textContent: GREETING }));
  const grid = make('div', { className: 'missions' });
  MISSIONS.forEach(([title, prompt]) => {
    const b = make('button', { type: 'button', textContent: title });
    b.append(make('span', { textContent: prompt }));
    b.onclick = () => { $('input').value = prompt; $('form').requestSubmit(); };
    grid.append(b);
  });
  hero.append(grid);
  $('log').replaceChildren(hero);
}
function drawList() {
  const q = $('search').value.toLowerCase();
  $('list').replaceChildren(...chats.filter(c => c.title.toLowerCase().includes(q)).map(c => {
    const b = make('button', { textContent: c.title });
    if (c.id === current) b.setAttribute('aria-current', 'true');
    b.onclick = () => open(c.id).catch(fail);
    return b;
  }));
}
async function refresh() { chats = await json('/conversations'); drawList(); }
async function open(id) {
  if (busy) return;
  const messages = id ? await json(`/conversations/${id}/messages`) : [];
  current = id; history = messages;
  $('log').replaceChildren();
  messages.forEach(m => {
    const { el } = bubble(m.role, m.content);
    if (m.role === 'assistant') tools(el, answer(m.content));
  });
  if (!messages.length) welcome();
  drawList();
}
const setBusy = value => { busy = value; $('send').disabled = value; $('stop').hidden = !value; };

$('form').onsubmit = async e => {
  e.preventDefault();
  const content = $('input').value.trim();
  if (!content || busy) return;
  setBusy(true); stopped = false; abort = new AbortController(); $('input').value = '';
  let out, text = '';
  try {
    if (!current) current = (await json('/conversations', { method: 'POST' })).id;
    bubble('user', content);
    out = bubble('assistant');
    Reactor.start(out.body);
    if (stopped) throw new Error();
    const r = await api(`/conversations/${current}/messages`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content }), signal: abort.signal });
    const reader = r.body.getReader(), decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
      if (!answer(text)) continue;
      Reactor.writing();
      format(out.body, answer(text));
      scroll();
    }
  } catch (err) {
    if (!stopped) {
      out ||= bubble('assistant');
      format(out.body, [answer(text), err.message].filter(Boolean).join('\n\n'));
      out.el.classList.add('error');
      $('input').value = content;
    }
  }
  const took = Reactor.stop();
  const reply = answer(text);
  if (reply) { history.push({ role: 'user', content }, { role: 'assistant', content: reply }); if (!out.el.classList.contains('error')) tools(out.el, reply, took); }
  else if (stopped && out) { format(out.body, 'Order cancelled.'); $('input').value = content; }
  setBusy(false);
  await refresh().catch(() => {});
};
$('stop').onclick = async () => {
  stopped = true;
  if (current) await api(`/conversations/${current}/stop`, { method: 'POST' }).catch(() => {});
  abort?.abort();
};
$('input').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('form').requestSubmit(); } };
const fail = err => { bubble('assistant', err.message).el.classList.add('error'); refresh().catch(() => {}); };
$('new').onclick = () => open(null).catch(fail);
$('search').oninput = drawList;
$('del').onclick = async () => {
  if (busy || !current || !confirm('Delete this chat permanently?')) return;
  try {
    await api(`/conversations/${current}`, { method: 'DELETE' });
    await refresh(); await open(chats[0]?.id || null);
  } catch (err) { fail(err); }
};
$('export').onclick = () => {
  if (!history.length) return;
  const body = history.map(m => `${m.role === 'user' ? 'Lord Frank White I' : 'Commander VQPULA'}:\n${answer(m.content)}`).join('\n\n');
  const a = make('a', { href: URL.createObjectURL(new Blob([body], { type: 'text/plain' })), download: 'vqpula-chat.txt' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
if (Speech) {
  const rec = new Speech();
  $('mic').hidden = false;
  rec.onresult = e => { $('input').value = `${$('input').value} ${e.results[0][0].transcript}`.trim(); };
  rec.onstart = () => $('mic').classList.add('live');
  rec.onend = () => $('mic').classList.remove('live');
  $('mic').onclick = () => { try { rec.start(); } catch { rec.stop(); } };
}
(async () => {
  welcome();
  try {
    const h = await json('/health');
    $('status').textContent = h.ollama ? `Ollama online, model ${h.model}` : 'Ollama offline';
    await refresh(); await open(chats[0]?.id || null);
  } catch { $('status').textContent = 'Backend offline. Start the server and reload.'; }
})();
