// Pruefungen fuer die Funktionen der Warteliste.
//
//   node --test tests/api.test.mjs
//
// Verschickt wird dabei nichts und es geht keine DNS-Abfrage hinaus: Versand,
// Namensaufloesung und Uhr sind Attrappen. Die Tests halten fest, was die
// Schnittstelle gegen Missbrauch leisten muss. Wer an api/ etwas aendert und
// hier etwas rot faerbt, hat eine Schutzstufe aufgeweicht.

import assert from 'node:assert/strict';
import test from 'node:test';

import { handleChallenge } from '../api/challenge.js';
import { _resetSeen, handleConfirm } from '../api/confirm.js';
import { cleanText, normalizeEmail, offerCode, offerParts } from '../api/_lib/input.js';
import { buildLeadMail, sendConfirmationMail, sendLeadMail } from '../api/_lib/mail.js';
import { decryptToken, encryptToken, tokenId } from '../api/_lib/token.js';
import { _resetRateLimit, handleWaitlist } from '../api/waitlist.js';

const env = {
  TOKEN_SECRET: 'nur-fuer-tests-0123456789abcdef0123456789abcdef0123456789',
  SITE_URL: 'https://kisuno.ai',
  SMTP2GO_API_KEY: 'api-test'
};
const T0 = 1_800_000_000_000;
const FILL = 5000;                       // so lange "fuellt" der Mensch im Test aus
const c = (...codePoints) => String.fromCodePoint(...codePoints);

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; return this; },
    end() { return this; }
  };
}

let serial = 0;
/** Frisches Challenge-Token, wie es /api/challenge ausgibt. */
function challengeAt(iat = T0) {
  serial += 1;
  return encryptToken({ typ: 'challenge', iat, n: 'n' + serial }, env);
}

/** Kopfzeilen, wie sie der Browser von unserer eigenen Seite aus schickt. */
function browserHeaders(extra = {}) {
  return {
    'content-type': 'application/json',
    host: 'kisuno.ai',
    origin: 'https://kisuno.ai',
    'sec-fetch-site': 'same-origin',
    'x-forwarded-for': '203.0.113.7',
    ...extra
  };
}

/** Schickt das Formular ab. Liefert Antwort und alle verschickten Mails. */
async function submit(fields = {}, { headers = {}, at = T0 + FILL, sendMail, resolveMx, sent = [] } = {}) {
  const body = {
    email: 'anna.muster@firma.ch',
    company: 'Muster AG',
    interest: 'hosted',
    teamSize: '',
    lang: 'de',
    hp: '',
    challenge: challengeAt(),
    ...fields
  };
  const res = mockRes();
  await handleWaitlist({ method: 'POST', headers: browserHeaders(headers), body }, res, {
    sendMail: sendMail || (async (mail) => { sent.push(mail); }),
    resolveMx: resolveMx || (async () => [{ exchange: 'mx.firma.example', priority: 10 }]),
    now: () => at,
    env,
    log: () => {}
  });
  return { res, sent };
}

function tokenFrom(confirmUrl) {
  return new URL(confirmUrl).searchParams.get('t');
}

async function confirm(token, { method = 'GET', at = T0 + FILL + 60_000, sendMail, leads = [] } = {}) {
  const res = mockRes();
  await handleConfirm({ method, query: { t: token } }, res, {
    sendMail: sendMail || (async (mail) => { leads.push(mail); }),
    now: () => at,
    env,
    log: () => {}
  });
  return { res, leads };
}

test.beforeEach(() => {
  _resetRateLimit();
  _resetSeen();
});

// --- Formularannahme ---------------------------------------------------------

test('Normalfall: eine Mail geht hinaus, der Link traegt die Angaben', async () => {
  const { res, sent } = await submit({ email: '  Anna.Muster@Firma.CH ', company: '  Muster   AG ' });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { ok: true });
  assert.equal(res.headers['cache-control'], 'no-store');
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'Anna.Muster@firma.ch');
  assert.ok(sent[0].confirmUrl.startsWith('https://kisuno.ai/api/confirm?t='));

  const payload = decryptToken(tokenFrom(sent[0].confirmUrl), env);
  assert.equal(payload.typ, 'confirm');
  assert.equal(payload.email, 'Anna.Muster@firma.ch');
  assert.equal(payload.company, 'Muster AG');
  assert.equal(payload.interest, 'hosted');
});

test('Fremde Website: der Browser meldet cross-site, es geht nichts hinaus', async () => {
  for (const site of ['cross-site', 'same-site', 'none']) {
    const { res, sent } = await submit({}, { headers: { 'sec-fetch-site': site, origin: 'https://boese.example' } });
    assert.equal(res.statusCode, 403, site);
    assert.equal(res.body.error, 'forbidden');
    assert.equal(sent.length, 0);
  }
});

test('Aelterer Browser ohne Sec-Fetch-Site: es zaehlt der Vergleich von Origin und Host', async () => {
  const old = { 'sec-fetch-site': undefined };
  const own = await submit({}, { headers: { ...old, origin: 'https://kisuno.ai' } });
  assert.equal(own.res.statusCode, 200);
  assert.equal(own.sent.length, 1);

  _resetRateLimit();
  const preview = await submit({}, { headers: { ...old, host: 'vorschau-abc.vercel.app', origin: 'https://vorschau-abc.vercel.app' } });
  assert.equal(preview.res.statusCode, 200);

  _resetRateLimit();
  for (const origin of ['https://boese.example', 'null', 'https://kisuno.ai.boese.example']) {
    const foreign = await submit({}, { headers: { ...old, origin } });
    assert.equal(foreign.res.statusCode, 403, origin);
    assert.equal(foreign.sent.length, 0);
  }
});

test('Nur JSON: was ein fremdes HTML-Formular schicken koennte, wird nicht angenommen', async () => {
  for (const type of ['text/plain', 'application/x-www-form-urlencoded', 'multipart/form-data; boundary=x', '']) {
    const { res, sent } = await submit({}, { headers: { 'content-type': type } });
    assert.equal(res.statusCode, 415, type);
    assert.equal(sent.length, 0);
  }
  const withCharset = await submit({}, { headers: { 'content-type': 'application/json; charset=utf-8' } });
  assert.equal(withCharset.res.statusCode, 200);
});

test('Kaputter Rumpf, auch wenn schon der Zugriff auf req.body wirft', async () => {
  const res = mockRes();
  const req = { method: 'POST', headers: browserHeaders() };
  Object.defineProperty(req, 'body', { get() { throw new Error('Invalid JSON'); } });
  await handleWaitlist(req, res, { sendMail: async () => { throw new Error('darf nicht laufen'); }, now: () => T0 + FILL, env, log: () => {} });
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, 'invalid_input');
});

test('Fangfeld und Zeitfalle antworten freundlich und verschicken nichts', async () => {
  const hp = await submit({ hp: 'http://spam.example' });
  assert.deepEqual([hp.res.statusCode, hp.res.body, hp.sent.length], [200, { ok: true }, 0]);

  const fast = await submit({}, { at: T0 + 500 });
  assert.deepEqual([fast.res.statusCode, fast.res.body, fast.sent.length], [200, { ok: true }, 0]);

  // Das Formular schickt immer Text. Alles andere im Fangfeld ist auch gefuellt.
  for (const value of [1, true, ['x'], { a: 1 }]) {
    const odd = await submit({ hp: value });
    assert.deepEqual([odd.res.statusCode, odd.res.body, odd.sent.length], [200, { ok: true }, 0], JSON.stringify(value));
  }
});

test('Das stille OK ist an der Antwort nicht vom echten Versand zu unterscheiden', async () => {
  // Pruefstein waere die Wiederverwendung des Tokens: bliebe er nach einem
  // stillen OK gueltig, verriete die zweite Antwort, was die erste war.
  const sent = [];
  for (let i = 0; i < 3; i++) {
    await submit({ email: 'voll@opfer-firma.ch' }, { sent, headers: { 'x-forwarded-for': `198.51.100.${i}` } });
  }
  assert.equal(sent.length, 3);

  const cases = {
    'echter Versand': { fields: { email: 'neu@andere-firma.ch' }, mails: 1 },
    'Fangfeld': { fields: { hp: 'x' }, mails: 0 },
    'Zeitfalle': { fields: {}, at: T0 + 500, mails: 0 },
    'Postfachgrenze': { fields: { email: 'voll@opfer-firma.ch' }, mails: 0 }
  };
  const seen = {};
  let ip = 50;
  for (const [name, { fields, at, mails }] of Object.entries(cases)) {
    const challenge = challengeAt();
    const first = await submit({ ...fields, challenge }, { at, headers: { 'x-forwarded-for': `198.51.100.${ip++}` } });
    assert.equal(first.sent.length, mails, name);
    const second = await submit({ challenge, email: 'zweiter-versuch@dritte-firma.ch' }, { headers: { 'x-forwarded-for': `198.51.100.${ip++}` } });
    assert.equal(second.sent.length, 0, name);
    seen[name] = [first.res.statusCode, first.res.body, second.res.statusCode, second.res.body];
  }
  const expected = [200, { ok: true }, 400, { ok: false, error: 'expired' }];
  for (const [name, answers] of Object.entries(seen)) assert.deepEqual(answers, expected, name);
});

test('Challenge: fehlend, fremd oder zu alt', async () => {
  const none = await submit({ challenge: '' });
  assert.equal(none.res.body.error, 'invalid_input');

  const foreign = await submit({ challenge: encryptToken({ typ: 'challenge', iat: T0 }, { TOKEN_SECRET: 'ein-anderes-geheimnis-0123456789abcdef0123' }) });
  assert.equal(foreign.res.body.error, 'invalid_input');

  const old = await submit({}, { at: T0 + 7 * 60 * 60 * 1000 });
  assert.equal(old.res.body.error, 'expired');
  assert.equal(old.sent.length, 0);
});

test('Ein Bestaetigungs-Token taugt nicht als Challenge', async () => {
  const first = await submit();
  const stolen = tokenFrom(first.sent[0].confirmUrl);
  _resetRateLimit();
  const { res, sent } = await submit({ challenge: stolen }, { at: T0 + 2 * FILL });
  assert.equal(res.body.error, 'invalid_input');
  assert.equal(sent.length, 0);
});

test('Ein Challenge-Token gilt fuer genau eine Mail, in jeder Schreibweise', async () => {
  const challenge = challengeAt();
  const sent = [];
  const first = await submit({ challenge }, { sent });
  assert.equal(first.res.statusCode, 200);
  assert.equal(sent.length, 1);

  const spellings = [
    challenge,
    challenge + '=',
    challenge.replace(/-/g, '+').replace(/_/g, '/'),
    challenge.slice(0, 9) + '.' + challenge.slice(9),
    ' ' + challenge + ' '
  ];
  let ip = 10;
  for (const variant of spellings) {
    const again = await submit(
      { challenge: variant, email: `andere${ip}@weitere-firma.ch` },
      { sent, headers: { 'x-forwarded-for': `198.51.100.${ip++}` } }
    );
    assert.equal(again.res.statusCode, 400);
    assert.equal(again.res.body.error, 'expired');
  }
  assert.equal(sent.length, 1);
});

test('Scheitert der Versand, ist der Token wieder frei und nichts gezaehlt', async () => {
  const challenge = challengeAt();
  const failing = async () => { throw new Error('SMTP2GO antwortete mit 500'); };

  // Mehr Fehlschlaege als die Postfachgrenze: zaehlten sie mit, verschluckte
  // der letzte Versuch die Mail stillschweigend.
  for (let i = 0; i < 4; i++) {
    const failed = await submit({ challenge }, { sendMail: failing, headers: { 'x-forwarded-for': `198.51.100.${i}` } });
    assert.equal(failed.res.statusCode, 500);
    assert.equal(failed.res.body.error, 'mail_failed');
  }

  const retry = await submit({ challenge }, { headers: { 'x-forwarded-for': '198.51.100.99' } });
  assert.equal(retry.res.statusCode, 200);
  assert.equal(retry.sent.length, 1);
});

test('Bleibt die Antwort des Maildienstes aus, zaehlt der Versuch trotzdem zum Kontingent', async () => {
  // Zeitueberschreitung heisst nicht "nicht verschickt". Gaebe es das
  // Kontingent zurueck, waeren die Grenzen wirkungslos, solange der Dienst
  // langsam antwortet.
  const silent = async () => { throw Object.assign(new Error('keine Antwort'), { outcomeUnknown: true }); };
  const challenge = challengeAt();
  for (let i = 0; i < 10; i++) {
    const { res } = await submit({ challenge, email: 'ziel@traege-firma.ch' }, { sendMail: silent, headers: { 'x-forwarded-for': `198.51.100.${i}` } });
    // Token und Postfach bleiben frei: die Person kann es von derselben Seite
    // aus noch einmal versuchen, auch mehr als dreimal.
    assert.equal(res.statusCode, 500, 'Versuch ' + i);
    assert.equal(res.body.error, 'mail_failed');
  }
  const eleventh = await submit({ challenge, email: 'ziel@traege-firma.ch' }, { headers: { 'x-forwarded-for': '198.51.100.99' } });
  assert.equal(eleventh.res.statusCode, 429);
  assert.equal(eleventh.sent.length, 0);

  // Der echte Versandweg kennzeichnet genau die Faelle ohne Antwort.
  const timeout = async () => { throw new DOMException('The operation was aborted due to timeout', 'TimeoutError'); };
  await assert.rejects(sendConfirmationMail({ to: 'a@firma.ch', lang: 'de', confirmUrl: 'https://kisuno.ai/api/confirm?t=x', fetchImpl: timeout, env }),
    (err) => err.outcomeUnknown === true && !err.message.includes('a@firma.ch'));
  const garbled = async () => ({ ok: true, json: async () => { throw new SyntaxError('kein JSON'); } });
  await assert.rejects(sendConfirmationMail({ to: 'a@firma.ch', lang: 'de', confirmUrl: 'https://kisuno.ai/api/confirm?t=x', fetchImpl: garbled, env }),
    (err) => err.outcomeUnknown === true);
  const refused = async () => ({ ok: false, status: 500, text: async () => 'nein' });
  await assert.rejects(sendConfirmationMail({ to: 'a@firma.ch', lang: 'de', confirmUrl: 'https://kisuno.ai/api/confirm?t=x', fetchImpl: refused, env }),
    (err) => err.outcomeUnknown === undefined);
  const notAccepted = async () => ({ ok: true, json: async () => ({ data: { succeeded: 0, failed: 1 } }) });
  await assert.rejects(sendConfirmationMail({ to: 'a@firma.ch', lang: 'de', confirmUrl: 'https://kisuno.ai/api/confirm?t=x', fetchImpl: notAccepted, env }),
    (err) => err.outcomeUnknown === undefined);
});

test('Je Absender fuenf Versuche in der Stunde, danach erst nach Ablauf wieder', async () => {
  for (let i = 0; i < 5; i++) {
    const { res } = await submit({ email: 'kein-at-zeichen' });
    assert.equal(res.body.error, 'invalid_email');
  }
  const sixth = await submit();
  assert.equal(sixth.res.statusCode, 429);
  assert.equal(sixth.res.body.error, 'rate_limited');
  assert.equal(sixth.sent.length, 0);

  const later = T0 + 61 * 60 * 1000;
  const afterAnHour = await submit({ challenge: challengeAt(later - FILL) }, { at: later });
  assert.equal(afterAnHour.res.statusCode, 200);
});

test('Die Absenderadresse laesst sich nicht ueber eine mitgeschickte Kopfzeile wechseln', async () => {
  // Vercel setzt alle drei Kopfzeilen selbst. Gezaehlt wird unter jedem Wert,
  // der vorkommt: liesse sich eine davon doch von aussen setzen, haelt die
  // Bremse ueber die anderen. Jede der drei darf also die gefaelschte sein.
  const names = ['x-forwarded-for', 'x-real-ip', 'x-vercel-forwarded-for'];
  for (const forged of names) {
    _resetRateLimit();
    const headers = (i) => Object.fromEntries(names.map((name) => [name, name === forged ? `10.0.0.${i}` : '203.0.113.50']));
    for (let i = 0; i < 5; i++) await submit({ email: 'kein-at-zeichen' }, { headers: headers(i) });
    const sixth = await submit({}, { headers: headers(99) });
    assert.equal(sixth.res.statusCode, 429, forged);
  }

  // Auch eine vorangestellte Adresse in der Liste hilft nicht.
  _resetRateLimit();
  for (let i = 0; i < 5; i++) await submit({ email: 'kein-at-zeichen' }, { headers: { 'x-forwarded-for': `10.0.0.${i}, 203.0.113.50` } });
  const listed = await submit({}, { headers: { 'x-forwarded-for': '10.0.0.99, 203.0.113.50' } });
  assert.equal(listed.res.statusCode, 429);
});

test('IPv6 zaehlt je /64-Netz, nicht je Adresse', async () => {
  // Einem Anschluss gehoert ein ganzes /64. Je Adresse gezaehlt, haette er
  // praktisch unbegrenzt viele Versuche.
  const inNet = (i) => ({ 'x-forwarded-for': `2001:db8:1:2:${i.toString(16)}:aaaa:bbbb:${(i * 7).toString(16)}` });
  for (let i = 1; i <= 5; i++) await submit({ email: 'kein-at-zeichen' }, { headers: inNet(i) });
  for (const same of ['2001:db8:1:2::1', '2001:0DB8:0001:0002:ffff:ffff:ffff:ffff', '[2001:db8:1:2::99]']) {
    const { res } = await submit({}, { headers: { 'x-forwarded-for': same } });
    assert.equal(res.statusCode, 429, same);
  }
  const neighbour = await submit({}, { headers: { 'x-forwarded-for': '2001:db8:1:3::1' } });
  assert.equal(neighbour.res.statusCode, 200);

  // IPv4 in IPv6-Schreibweise ist dieselbe Gegenstelle wie die IPv4-Adresse.
  _resetRateLimit();
  for (let i = 0; i < 5; i++) await submit({ email: 'kein-at-zeichen' }, { headers: { 'x-forwarded-for': '203.0.113.9' } });
  for (const same of ['::ffff:203.0.113.9', '::ffff:cb00:7109', '0:0:0:0:0:ffff:203.0.113.9']) {
    const { res } = await submit({}, { headers: { 'x-forwarded-for': same } });
    assert.equal(res.statusCode, 429, same);
  }
  const other = await submit({}, { headers: { 'x-forwarded-for': '::ffff:203.0.113.10' } });
  assert.equal(other.res.statusCode, 200);
});

test('Dasselbe Postfach bekommt hoechstens drei Mails, auch ueber Schreibweisen und Absender hinweg', async () => {
  const sent = [];
  const spellings = ['ziel@opfer-firma.ch', 'ziel+1@opfer-firma.ch', 'Z.I.E.L@Opfer-Firma.ch', 'ziel+noch-eine@opfer-firma.ch', 'zi.el+x@opfer-firma.ch'];
  const answers = [];
  for (let i = 0; i < spellings.length; i++) {
    const { res } = await submit({ email: spellings[i] }, { sent, headers: { 'x-forwarded-for': `198.51.100.${i}` } });
    answers.push([res.statusCode, res.body.ok]);
  }
  // Nach aussen fuenfmal dieselbe Antwort, verschickt wurden aber nur drei.
  assert.deepEqual(answers, Array(5).fill([200, true]));
  assert.equal(sent.length, 3);

  const other = await submit({ email: 'jemand-anderes@opfer-firma.ch' }, { sent, headers: { 'x-forwarded-for': '198.51.100.77' } });
  assert.equal(other.res.statusCode, 200);
  assert.equal(sent.length, 4);
});

test('Eine einzelne Domain bekommt hoechstens zehn Mails in der Stunde', async () => {
  const sent = [];
  for (let i = 0; i < 10; i++) {
    const { res } = await submit({ email: `person${i}@grosse-firma.ch` }, { sent, headers: { 'x-forwarded-for': `198.51.100.${i}` } });
    assert.equal(res.statusCode, 200);
  }
  const eleventh = await submit({ email: 'person10@grosse-firma.ch' }, { sent, headers: { 'x-forwarded-for': '198.51.100.200' } });
  assert.equal(eleventh.res.statusCode, 429);
  assert.equal(sent.length, 10);
});

test('Insgesamt hoechstens hundert Bestaetigungsmails in der Stunde', async () => {
  const sent = [];
  for (let i = 0; i < 100; i++) {
    const { res } = await submit({ email: `kontakt@firma-${i}.ch` }, { sent, headers: { 'x-forwarded-for': `198.51.${Math.floor(i / 200)}.${i % 200}` } });
    assert.equal(res.statusCode, 200);
  }
  const next = await submit({ email: 'kontakt@firma-neu.ch' }, { sent, headers: { 'x-forwarded-for': '192.0.2.1' } });
  assert.equal(next.res.statusCode, 429);
  assert.equal(next.res.body.error, 'rate_limited');
  assert.equal(sent.length, 100);
});

test('Adressen: nur was eindeutig eine einzelne Adresse ist', async () => {
  const good = {
    'anna@firma.ch': 'anna@firma.ch',
    "o'brien+liste@sub.firma.co.uk": "o'brien+liste@sub.firma.co.uk",
    ['info@m' + c(0xFC) + 'ller.ch']: 'info@xn--mller-kva.ch',
    'A@FIRMA.CH': 'A@firma.ch'
  };
  for (const [input, expected] of Object.entries(good)) {
    assert.equal(normalizeEmail(input)?.address, expected, input);
  }

  const bad = [
    '', 'ohne-at', '@firma.ch', 'a@', 'a@b@firma.ch', 'a b@firma.ch', 'a,b@firma.ch', 'a<b@firma.ch', '<a@firma.ch>',
    'a@firma.ch,b@andere.ch', 'a;b@firma.ch', '"a"@firma.ch', 'a(x)@firma.ch', 'a:b@firma.ch',
    // Wegangaben alter Mailsysteme: zugestellt wuerde an eine andere Domain als die gepruefte.
    'opfer%gmail.com@relais.ch', 'gmail.com!opfer@relais.ch',
    'a@firma.ch' + c(0x0A) + 'Bcc: opfer@andere.ch', 'a@firma.ch' + c(0x0D, 0x0A) + 'X: y', 'a' + c(0x00) + '@firma.ch',
    'a' + c(0x85) + '@firma.ch', 'j' + c(0xFC) + 'rgen@firma.ch', 'a@fir' + c(0x200B) + 'ma.ch', 'a' + c(0x202E) + '@firma.ch',
    'a@firma.ch/pfad', 'a@firma.ch?x=1', 'a@%67mail.com', 'a@firma.ch.', 'a@firma..ch', 'a@-firma.ch', 'a@fir_ma.ch',
    'a@1.2.3.4', 'a@[127.0.0.1]', 'a@localhost', 'a@firma.c', 'x'.repeat(65) + '@firma.ch', 'a@' + 'x'.repeat(64) + '.ch',
    'a@' + 'x.'.repeat(130) + 'ch', 42, null, undefined, {}, ['a@firma.ch']
  ];
  for (const input of bad) {
    assert.equal(normalizeEmail(input), null, JSON.stringify(input));
  }

  const { res, sent } = await submit({ email: 'a@firma.ch' + c(0x0A) + 'Bcc: opfer@andere.ch' });
  assert.equal(res.body.error, 'invalid_email');
  assert.equal(sent.length, 0);
});

test('Freemail-Sperre haelt auch gegen Schreibweisen, die wie ASCII aussehen', async () => {
  const fullwidthGmail = c(0xFF47, 0xFF4D, 0xFF41, 0xFF49, 0xFF4C) + '.com';
  for (const email of ['x@gmail.com', 'x@GMAIL.COM', 'x@' + fullwidthGmail, 'x@mail.gmx.ch']) {
    _resetRateLimit();
    const { res, sent } = await submit({ email });
    assert.equal(res.body.error, 'free_email', email);
    assert.equal(sent.length, 0);
  }
});

test('Domain ohne Mailserver, auch in der amtlichen Form "nimmt keine Post an"', async () => {
  const nullMx = await submit({}, { resolveMx: async () => [{ exchange: '', priority: 0 }] });
  assert.equal(nullMx.res.body.error, 'invalid_email');

  const dnsError = (code) => async () => { throw Object.assign(new Error('queryMx ' + code), { code }); };
  for (const code of ['ENOTFOUND', 'ENODATA', 'EBADNAME']) {
    _resetRateLimit();
    const { res, sent } = await submit({}, { resolveMx: dnsError(code) });
    assert.equal(res.body.error, 'invalid_email', code);
    assert.equal(sent.length, 0);
  }
});

test('Ein gestoerter Resolver kostet keine echte Anmeldung', async () => {
  // Diese Antworten sagen etwas ueber den Resolver, nicht ueber die Domain.
  const dnsError = (code) => async () => { throw Object.assign(new Error('queryMx ' + code), { code }); };
  for (const code of ['ESERVFAIL', 'ETIMEOUT', 'ECONNREFUSED', 'EREFUSED', undefined]) {
    _resetRateLimit();
    const { res, sent } = await submit({}, { resolveMx: dnsError(code) });
    assert.equal(res.statusCode, 200, String(code));
    assert.equal(sent.length, 1);
  }
});

test('Der Firmenname kommt als eine saubere Zeile im Token an', async () => {
  const company = 'ACME' + c(0x0D, 0x0A) + 'E-Mail: chef@andere.ch' + c(0x0A) + 'Fir' + c(0x200B) + 'ma' + c(0x202E) + ' GA' + c(0xE0041);
  const { sent } = await submit({ company });
  const payload = decryptToken(tokenFrom(sent[0].confirmUrl), env);
  assert.equal(payload.company, 'ACME E-Mail: chef@andere.ch Firma GA');

  assert.equal(cleanText('x'.repeat(500), 200).length, 200);
  assert.equal(cleanText({ toString: () => 'x' }, 200), '');
});

test('Unerlaubte Auswahlwerte und falsche Methode', async () => {
  const bad = await submit({ interest: 'constructor' });
  assert.equal(bad.res.body.error, 'invalid_input');

  const res = mockRes();
  await handleWaitlist({ method: 'GET', headers: {} }, res, { sendMail: async () => {}, env });
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.allow, 'POST');
});

// --- Bestaetigung ------------------------------------------------------------

test('Bestaetigung: genau eine Lead-Mail, der zweite Klick verschickt nichts', async () => {
  const { sent } = await submit();
  const token = tokenFrom(sent[0].confirmUrl);
  const leads = [];

  const first = await confirm(token, { leads });
  assert.equal(first.res.statusCode, 303);
  assert.equal(first.res.headers.location, '/warteliste?confirm=ok');
  assert.equal(first.res.headers['cache-control'], 'no-store');
  assert.equal(first.res.headers['referrer-policy'], 'no-referrer');
  assert.equal(leads.length, 1);
  assert.equal(leads[0].lead.email, 'anna.muster@firma.ch');

  const second = await confirm(token, { leads });
  assert.equal(second.res.headers.location, '/warteliste?confirm=ok');
  assert.equal(leads.length, 1);
});

test('Derselbe Link in anderer Schreibweise loest keine weitere Lead-Mail aus', async () => {
  const { sent } = await submit();
  const token = tokenFrom(sent[0].confirmUrl);
  const leads = [];
  await confirm(token, { leads });
  assert.equal(leads.length, 1);

  const last = token[token.length - 1];
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const sameBytes = [...alphabet].filter((ch) => ch !== last && tokenId(token.slice(0, -1) + ch) === tokenId(token));
  const spellings = [
    token + '=', token + '==', token + '.', token + '>',
    token.replace(/-/g, '+').replace(/_/g, '/'),
    token.slice(0, 20) + ' ' + token.slice(20),
    token.slice(0, 20) + '!' + token.slice(20),
    ...sameBytes.map((ch) => token.slice(0, -1) + ch)
  ];
  for (const variant of spellings) {
    // Die Schreibweise bleibt ein gueltiger Token, sonst pruefte der Test nichts.
    assert.ok(decryptToken(variant, env), 'gueltig: ' + variant.slice(-6));
    const { res } = await confirm(variant, { leads });
    assert.equal(res.headers.location, '/warteliste?confirm=ok');
  }
  assert.equal(leads.length, 1);
});

test('HEAD verschickt nichts und verbraucht den Link nicht', async () => {
  const { sent } = await submit();
  const token = tokenFrom(sent[0].confirmUrl);
  const leads = [];

  const head = await confirm(token, { method: 'HEAD', leads });
  assert.equal(head.res.statusCode, 303);
  assert.equal(head.res.headers.location, '/warteliste?confirm=ok');
  assert.equal(leads.length, 0);

  await confirm(token, { leads });
  assert.equal(leads.length, 1);
});

test('Abgelaufen, veraendert oder vom falschen Typ: ungueltig, ohne Versand', async () => {
  const { sent } = await submit();
  const token = tokenFrom(sent[0].confirmUrl);
  const leads = [];

  const expired = await confirm(token, { leads, at: T0 + 49 * 60 * 60 * 1000 });
  assert.equal(expired.res.headers.location, '/warteliste?confirm=invalid');

  const flipped = token.slice(0, 30) + (token[30] === 'A' ? 'B' : 'A') + token.slice(31);
  const tampered = await confirm(flipped, { leads });
  assert.equal(tampered.res.headers.location, '/warteliste?confirm=invalid');

  const wrongType = await confirm(challengeAt(), { leads });
  assert.equal(wrongType.res.headers.location, '/warteliste?confirm=invalid');

  for (const junk of ['', 'x', 'A'.repeat(5000), undefined]) {
    const { res } = await confirm(junk, { leads });
    assert.equal(res.headers.location, '/warteliste?confirm=invalid');
  }
  assert.equal(leads.length, 0);

  const post = await confirm(token, { method: 'POST', leads });
  assert.equal(post.res.statusCode, 405);
  assert.equal(leads.length, 0);
});

test('Scheitert die Lead-Mail, darf der Klick wiederholt werden', async () => {
  const { sent } = await submit();
  const token = tokenFrom(sent[0].confirmUrl);

  const failed = await confirm(token, { sendMail: async () => { throw new Error('SMTP2GO'); } });
  assert.equal(failed.res.headers.location, '/warteliste?confirm=invalid');

  const retry = await confirm(token);
  assert.equal(retry.res.headers.location, '/warteliste?confirm=ok');
  assert.equal(retry.leads.length, 1);
});

test('Viele eigene Links reihum: jeder loest genau eine Lead-Mail aus, nie wieder', async () => {
  // Frueher fasste das Gedaechtnis 500 Abdruecke und warf bei Ueberlauf den
  // aeltesten weg. Mit 501 eigenen Links liess sich so jeder Link beliebig oft
  // einloesen.
  const HOUR = 60 * 60 * 1000;
  const tokens = Array.from({ length: 600 }, (_, i) =>
    encryptToken({ typ: 'confirm', email: `x${i}@firma-${i}.ch`, iat: T0 }, env));
  const leads = [];

  for (let i = 0; i < tokens.length; i++) {
    const { res } = await confirm(tokens[i], { leads, at: T0 + Math.floor(i / 100) * HOUR + i });
    assert.equal(res.headers.location, '/warteliste?confirm=ok');
  }
  assert.equal(leads.length, 600);

  for (let round = 1; round <= 3; round++) {
    for (let i = 0; i < tokens.length; i++) {
      const { res } = await confirm(tokens[i], { leads, at: T0 + (6 + round) * HOUR + i });
      assert.equal(res.headers.location, '/warteliste?confirm=ok');
    }
  }
  assert.equal(leads.length, 600);
});

test('Hoechstens hundert Lead-Mails in der Stunde, der Link bleibt dabei gueltig', async () => {
  const HOUR = 60 * 60 * 1000;
  const tokens = Array.from({ length: 101 }, (_, i) =>
    encryptToken({ typ: 'confirm', email: `x${i}@firma-${i}.ch`, iat: T0 }, env));
  const leads = [];
  for (let i = 0; i < 100; i++) await confirm(tokens[i], { leads, at: T0 + 1000 + i });
  assert.equal(leads.length, 100);

  const over = await confirm(tokens[100], { leads, at: T0 + 2000 });
  assert.equal(over.res.headers.location, '/warteliste?confirm=invalid');
  assert.equal(leads.length, 100);

  const later = await confirm(tokens[100], { leads, at: T0 + HOUR + 5000 });
  assert.equal(later.res.headers.location, '/warteliste?confirm=ok');
  assert.equal(leads.length, 101);
});

test('Bleibt die Antwort des Maildienstes aus, ist der Link nicht verloren, aber der Versuch gezaehlt', async () => {
  const token = encryptToken({ typ: 'confirm', email: 'a@firma.ch', iat: T0 }, env);
  const silent = async () => { throw Object.assign(new Error('keine Antwort'), { outcomeUnknown: true }); };

  // Derselbe Link, immer wieder, waehrend der Dienst nicht antwortet: jede
  // dieser Mails kann trotzdem hinausgegangen sein.
  for (let i = 0; i < 100; i++) {
    const { res } = await confirm(token, { sendMail: silent, at: T0 + 1000 + i });
    assert.equal(res.headers.location, '/warteliste?confirm=invalid');
  }
  const blocked = await confirm(token, { at: T0 + 2000 });
  assert.equal(blocked.res.headers.location, '/warteliste?confirm=invalid');
  assert.equal(blocked.leads.length, 0);

  const later = await confirm(token, { at: T0 + 60 * 60 * 1000 + 5000 });
  assert.equal(later.res.headers.location, '/warteliste?confirm=ok');
  assert.equal(later.leads.length, 1);
});

// --- Offerte aus dem Preisrechner --------------------------------------------

test('Offerte: nur Werte, die der Preisrechner erzeugen kann, kommen durch', () => {
  assert.equal(offerCode({ people: 7, hosting: 'managed', plan: 'flex' }), '7|managed|flex');
  assert.equal(offerCode({ people: 250, hosting: 'self', plan: 'services' }), '250|self|services');
  // Tarif passt nicht zum Betrieb, Zahl ausserhalb, Text statt Zahl, Prototyp-Namen
  assert.equal(offerCode({ people: 7, hosting: 'self', plan: 'plus' }), '');
  assert.equal(offerCode({ people: 0, hosting: 'managed', plan: 'flex' }), '');
  assert.equal(offerCode({ people: 100000, hosting: 'managed', plan: 'flex' }), '');
  assert.equal(offerCode({ people: '7', hosting: 'managed', plan: 'flex' }), '');
  assert.equal(offerCode({ people: 7, hosting: 'constructor', plan: 'flex' }), '');
  assert.equal(offerCode({ people: 7, hosting: 'managed', plan: 'flex' + c(0x0A) + 'X' }), '');
  assert.equal(offerCode('7|managed|flex'), '');
  assert.equal(offerCode(null), '');
  assert.deepEqual(offerParts('20|managed|standard'), { people: 20, hosting: 'managed', plan: 'standard' });
  assert.equal(offerParts('20|managed|own'), null);
  assert.equal(offerParts('1e3|managed|plus'), null);
});

test('Offerte: die Auswahl reist im Link mit und steht in der Lead-Mail', async () => {
  const { res, sent } = await submit({ teamSize: '2' + c(0x2013) + '10', offer: { people: 7, hosting: 'managed', plan: 'standard' } });
  assert.equal(res.statusCode, 200);
  const token = tokenFrom(sent[0].confirmUrl);
  assert.equal(decryptToken(token, env).offer, '7|managed|standard');

  const { leads } = await confirm(token);
  const { text, subject } = buildLeadMail(leads[0]);
  assert.ok(subject.startsWith('Offertanfrage:'));
  assert.ok(text.includes('Offerte für: 7 Personen, Kisuno hostet, Tarif Standard'));
});

test('Offerte: unbekannte Werte fallen still weg, die Anmeldung gelingt trotzdem', async () => {
  const { res, sent } = await submit({ offer: { people: 7, hosting: 'managed', plan: '<b>gratis</b>' } });
  assert.equal(res.statusCode, 200);
  const payload = decryptToken(tokenFrom(sent[0].confirmUrl), env);
  assert.equal(payload.offer, undefined);
  const { text, subject } = buildLeadMail({ lead: payload, confirmedAt: T0 });
  assert.ok(subject.startsWith('Warteliste:'));
  assert.ok(!text.includes('Offerte für'));
});

// --- Mails -------------------------------------------------------------------

test('Lead-Mail: ein Zeilenwechsel im Firmennamen taeuscht keine eigene Zeile vor', () => {
  const lead = {
    email: 'anna@firma.ch',
    company: 'ACME' + c(0x0A) + 'E-Mail: chef@andere.ch' + c(0x0D, 0x0A) + '<img src=x onerror=alert(1)>',
    interest: 'constructor',
    teamSize: '2' + c(0x2013) + '10',
    lang: 'de',
    iat: T0
  };
  const { text, html, subject, replyTo } = buildLeadMail({ lead, confirmedAt: T0 + 1000 });

  const mailLines = text.split('\n').filter((line) => line.startsWith('E-Mail:'));
  assert.deepEqual(mailLines, ['E-Mail: anna@firma.ch']);
  // Das Logo der Mail ist selbst ein <img>; gesucht ist das eingeschleuste.
  assert.ok(!html.includes('<img src=x'));
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(text.includes('Interesse: nicht angegeben'));
  assert.ok(!/[\r\n]/.test(subject));
  assert.equal(replyTo, 'anna@firma.ch');
});

test('Reply-To steht nur da, wenn die Adresse eindeutig ist; Kopfzeilen bleiben einzeilig', async () => {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push(JSON.parse(init.body));
    return { ok: true, json: async () => ({ data: { succeeded: 1 } }) };
  };

  await sendLeadMail({ lead: { email: 'anna@firma.ch', iat: T0 }, confirmedAt: T0, fetchImpl, env });
  assert.deepEqual(calls[0].custom_headers, [{ header: 'Reply-To', value: 'anna@firma.ch' }]);
  assert.deepEqual(calls[0].to, ['info@herr-informatik.ch']);

  // So etwas konnte in einem Link aus der Zeit vor der strengen Pruefung stehen.
  await sendLeadMail({ lead: { email: 'a,b<c@firma.ch', iat: T0 }, confirmedAt: T0, fetchImpl, env });
  assert.equal(calls[1].custom_headers, undefined);
  assert.ok(calls[1].text_body.includes('von Hand'));
  assert.ok(!/[\r\n]/.test(calls[1].subject));
});

test('Fehlermeldungen fuers Log nennen keine Adresse und keinen Schluessel', async () => {
  const fetchImpl = async () => ({ ok: false, status: 400, text: async () => '{"data":{"error":"invalid recipient <opfer@firma.ch>"}}' });
  await assert.rejects(
    sendLeadMail({ lead: { email: 'opfer@firma.ch', iat: T0 }, confirmedAt: T0, fetchImpl, env }),
    (err) => {
      assert.ok(err.message.includes('400'));
      assert.ok(!err.message.includes('opfer@firma.ch'));
      assert.ok(!err.message.includes(env.SMTP2GO_API_KEY));
      return true;
    }
  );

  // Ein Hochkomma im Namen darf den Anfang der Adresse nicht stehen lassen,
  // und der Schnitt auf 300 Zeichen darf nicht mitten in eine Adresse fallen.
  const texts = [
    `{"error":"Recipient 'o'brien@firma.ch' rejected"}`,
    'x'.repeat(290) + ' geheim.person@firma.ch abgelehnt',
    'x'.repeat(286) + ' geheim.person@firma.ch abgelehnt'
  ];
  for (const detail of texts) {
    for (const answer of [
      { ok: false, status: 400, text: async () => detail },
      { ok: true, json: async () => ({ data: { succeeded: 0, failures: [detail] } }) }
    ]) {
      await assert.rejects(
        sendLeadMail({ lead: { email: 'a@firma.ch', iat: T0 }, confirmedAt: T0, fetchImpl: async () => answer, env }),
        (err) => {
          for (const part of ['brien', "o'", 'geheim', 'person', '@firma']) {
            assert.ok(!err.message.includes(part), part + ' in: ' + err.message.slice(-80));
          }
          return true;
        }
      );
    }
  }
});

// --- Token und Challenge -----------------------------------------------------

test('Token: veraenderte Bytes fallen durch, der Abdruck haengt nicht an der Schreibweise', () => {
  const token = encryptToken({ typ: 'confirm', email: 'a@firma.ch', iat: T0 }, env);
  assert.equal(decryptToken(token, env).email, 'a@firma.ch');
  assert.equal(decryptToken(token, { TOKEN_SECRET: 'ein-anderes-geheimnis-0123456789abcdef0123' }), null);
  assert.equal(decryptToken(token.slice(0, -4), env), null);

  assert.equal(tokenId(token + '='), tokenId(token));
  assert.equal(tokenId(token.replace(/-/g, '+').replace(/_/g, '/')), tokenId(token));
  assert.notEqual(tokenId(encryptToken({ typ: 'confirm', email: 'a@firma.ch', iat: T0 }, env)), tokenId(token));
  assert.equal(tokenId(42), '');
});

test('Challenge-Endpunkt: gibt ein Token aus, das die Annahme versteht', async () => {
  const res = mockRes();
  await handleChallenge({ method: 'GET' }, res, { now: () => T0, env });
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['cache-control'], 'no-store');
  assert.equal(decryptToken(res.body.c, env).typ, 'challenge');

  const { res: answer, sent } = await submit({ challenge: res.body.c });
  assert.equal(answer.statusCode, 200);
  assert.equal(sent.length, 1);

  const post = mockRes();
  await handleChallenge({ method: 'POST' }, post, { env });
  assert.equal(post.statusCode, 405);
});
