/* Local UI review only. Never deploy this synthetic API as the private backend. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const [staticDir, dataDir, portValue = '8088'] = process.argv.slice(2);
if (!staticDir || !dataDir) throw Error('Usage: node calendar-preview.cjs <out-directory> <preview-data-directory> [port]');
const root = path.resolve(staticDir), store = path.join(path.resolve(dataDir), 'preview-calendar.json');
fs.mkdirSync(path.dirname(store), {recursive: true});
const day = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Warsaw'}).format(new Date());
const add = (d, n) => {const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10);};
const distance = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 86400000);
const first = add(day, -((new Date(day + 'T12:00:00Z').getUTCDay() + 6) % 7));
let state;
if (fs.existsSync(store)) state = JSON.parse(fs.readFileSync(store, 'utf8'));
else {
  const sample = (id, offset, title, person, calendar, start, end, extra = {}) => ({id, author: person === '2' ? 2 : 1, title: title + ' (przykład)', person, calendar, date: add(first, offset), endDate: add(first, offset), start, end, allDay: false, blocking: true, important: false, color: '', place: '', note: 'Przykładowy wpis do oceny interfejsu.', series: null, source: null, course: '', courseType: '', ...extra});
  state = {revision: 0, semesterEnd: add(day, 90), choices: {type: {}, course: {}, term: {}}, events: [
    sample(1, 0, 'Sieci komputerowe — laboratorium', '1', 'agh', '09:00', '11:00', {source: 'preview-agh-1', course: 'Sieci komputerowe', courseType: 'CWL'}),
    sample(2, 0, 'Zajęcia Oliwusi', '2', 'ur', '10:00', '12:00'),
    sample(3, 1, 'Wykład', '1', 'agh', '11:00', '12:30', {source: 'preview-agh-2', course: 'Sygnały i systemy', courseType: 'W'}),
    sample(4, 2, 'Wspólny spacer', '1,2', 'plans', '17:00', '18:30'),
    sample(5, 3, 'Laboratorium', '1', 'agh', '09:00', '11:00', {source: 'preview-agh-3', course: 'Sieci komputerowe', courseType: 'CWL'}),
    sample(6, 3, 'Zajęcia Oliwusi', '2', 'uken', '10:00', '12:00'),
    sample(7, 3, 'Kawa razem', '1,2', 'plans', '13:00', '14:00'),
    sample(8, 4, 'Randka', '1,2', 'dates', '18:00', '20:00', {important: true}),
  ]};
  fs.writeFileSync(store, JSON.stringify(state));
}
function mutate(command) {
  const next = structuredClone(state), id = Number(command.id);
  const item = next.events.find(e => e.id === id);
  const targets = item && item.series && command.scope !== 'one' ? next.events.filter(e => e.series === item.series && (command.scope === 'all' || e.originalDate >= item.originalDate)) : item ? [item] : [];
  if (command.action === 'choice') {
    if (!['type', 'course', 'term'].includes(command.kind)) throw Error('Nieprawidłowy wybór.');
    if (command.included == null) delete next.choices[command.kind][command.key];
    else next.choices[command.kind][command.key] = !!command.included;
  } else if (command.action === 'delete') {
    if (!item) throw Error('Wpis już nie istnieje.');
    next.events = next.events.filter(e => !targets.some(t => t.id === e.id));
  } else if (command.action === 'save') {
    const title = String(command.title || '').trim(), date = String(command.date || '');
    const endDate = command.allDay ? add(date, 1) : String(command.endDate || date);
    const start = command.allDay ? '00:00' : String(command.start), end = command.allDay ? '00:00' : String(command.end);
    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !['1', '2', '1,2'].includes(command.person) || !['ur', 'uken', 'plans', 'dates'].includes(command.calendar)) throw Error('Sprawdź nazwę, datę, kalendarz i uczestników.');
    if (endDate < date || (date === endDate && start >= end)) throw Error('Koniec musi wypadać po początku.');
    if (item?.source) throw Error('Zajęcia AGH pomijasz w panelu Uczelnie.');
    if (id && !item) throw Error('Wpis już nie istnieje.');
    const fields = {title, start, end, person: command.person, calendar: command.calendar, allDay: !!command.allDay, blocking: !!command.blocking, important: !!command.important, color: String(command.color || ''), place: String(command.place || ''), note: String(command.note || '')};
    const span = distance(date, endDate);
    if (item) {
      const shift = distance(item.date, date);
      for (const target of targets) {Object.assign(target, fields, {date: add(target.date, shift)}); target.endDate = add(target.date, span);}
    } else {
      const repeat = Number(command.repeat || 0), until = repeat ? String(command.until || '') : date;
      if (![0, 7, 14].includes(repeat) || until < date || distance(date, until) > 366) throw Error('Sprawdź koniec serii.');
      let nextId = Math.max(0, ...next.events.map(e => e.id)) + 1;
      const series = repeat ? 'preview-' + Date.now() : null;
      for (let d = date; d <= until; d = add(d, repeat || 367)) next.events.push({...fields, id: nextId++, author: 1, date: d, endDate: add(d, span), originalDate: d, series, source: null, course: '', courseType: ''});
      if (repeat) next.semesterEnd = until;
    }
  } else if (command.action === 'import') throw Error('Podgląd używa przykładowego planu AGH. Prawdziwy import sprawdzimy po podłączeniu backendu.');
  else throw Error('Nieobsługiwana operacja podglądu.');
  next.revision++;
  fs.writeFileSync(store, JSON.stringify(next)); state = next;
}
const wrapper = `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Podgląd kalendarza razem.</title><style>body{margin:0;background:#E9D5FF;color:#3D185C;font:14px 'Segoe UI',sans-serif}header{box-sizing:border-box;min-height:44px;padding:10px 18px;background:#DEC4FF;border-bottom:1px solid #c6a5e8}iframe{display:block;width:100%;height:calc(100dvh - 44px);border:0}</style><header>Podgląd kalendarza · przykładowe dane · zapis lokalny · bez logowania</header><iframe title="Kalendarz" src="/kalendarz/"></iframe></html>`;
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json','.txt':'text/plain','.woff2':'font/woff2','.ico':'image/x-icon','.png':'image/png'};
const server = http.createServer(async(req,res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/podglad/' || url.pathname === '/') {res.setHeader('Content-Type','text/html; charset=utf-8'); return res.end(wrapper);}
    if (url.pathname === '/api/calendar.php') {
      res.setHeader('Content-Type','application/json; charset=utf-8');
      if (req.method === 'POST') {
        let body = ''; for await (const chunk of req) {body += chunk; if (body.length > 2000000) throw Error('Za duże żądanie.');}
        mutate(JSON.parse(body));
      } else if (req.method !== 'GET') throw Error('Niedozwolona metoda.');
      return res.end(JSON.stringify({user: 1, csrf: 'local-preview-only', calendar: state}));
    }
    if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405); return res.end();}
    let file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file !== root && !file.startsWith(root + path.sep)) {res.writeHead(403); return res.end();}
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) {res.writeHead(404); return res.end('Not found');}
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  } catch(e) {res.writeHead(422, {'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify({error:e.message}));}
});
server.listen(Number(portValue), '127.0.0.1', () => console.log(`Podgląd: http://127.0.0.1:${portValue}/podglad/`));
