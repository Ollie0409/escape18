#!/usr/bin/env node
/* Escape 18 relay: usage warning (PLAN v3 VE10, F6). Reads the usage TOTALS of the Cloudflare account (no class data exists there) with a
   read-only token and says whether a daily limit of the free plan has reached 50 or 80 percent, or, on Workers Paid, whether the
   estimated monthly bill is above 10 dollars. Run by .github/workflows/gebruiksmelding.yml (disabled until the secrets exist).
   The pure functions (limits, query, totals, evaluate, melding) are tested against a fixed sample answer in test/gebruiksmelding.test.mjs.
   Usage: CF_API_TOKEN=... CF_ACCOUNT_ID=... PLAN=gratis|betaald node gebruiksmelding.mjs [--voorbeeld file.json] [--uit melding.md]
   Output: one line per metric on stdout, the text of the warning in --uit, and `niveau=50|80|rekening|` in $GITHUB_OUTPUT.
   Not part of the Worker bundle (relay/src/ is). It writes nothing but its own report and never prints the token. */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export const ENDPOINT = 'https://api.cloudflare.com/client/v4/graphql';
// Free plan, per UTC day for the whole account (PLAN v3 5.1; Cloudflare pricing pages read on 11 December 2026).
export const DAILY = { doVerzoeken: 100000, duur: 13000, rijenGeschreven: 100000, rijenGelezen: 5000000, workersVerzoeken: 100000 };
export const LABEL = { doVerzoeken: 'Durable Object-verzoeken', duur: 'Duur (GB-s)', rijenGeschreven: 'Geschreven rijen', rijenGelezen: 'Gelezen rijen', workersVerzoeken: 'Workers-verzoeken' };
// Workers Paid, per month: included amount and price above it, in dollars per unit (PLAN v3 5.1). The base fee is 5 dollars.
export const PAID = {
  basis: 5,
  doVerzoeken: { inbegrepen: 1e6, per: 0.15 / 1e6 },
  duur: { inbegrepen: 4e5, per: 12.5 / 1e6 },
  rijenGeschreven: { inbegrepen: 50e6, per: 1 / 1e6 },
  workersVerzoeken: { inbegrepen: 10e6, per: 0.3 / 1e6 }
};
export const REKENING_GRENS = 10;
export const NIVEAUS = [80, 50];

export const day = (d) => d.toISOString().slice(0, 10);
export const monthStart = (d) => day(d).slice(0, 8) + '01';

// One GraphQL request for the account: DO requests, DO duration and rows, Workers requests, for the date range. Field names follow the
// documented datasets durableObjectsInvocationsAdaptiveGroups, durableObjectsPeriodicGroups and workersInvocationsAdaptive; the first
// run on the real account must confirm them (an unknown field comes back as a GraphQL error, which the script reports).
export function query(accountId, from, to) {
  const f = `{ date_geq: "${from}", date_leq: "${to}" }`;
  const t = `{ datetime_geq: "${from}T00:00:00Z", datetime_leq: "${to}T23:59:59Z" }`;
  return {
    query: `query Gebruik { viewer { accounts(filter: { accountTag: "${accountId}" }) {
      doVerzoeken: durableObjectsInvocationsAdaptiveGroups(limit: 1, filter: ${f}) { sum { requests } }
      doPeriodiek: durableObjectsPeriodicGroups(limit: 1, filter: ${f}) { sum { duration rowsRead rowsWritten } }
      workers: workersInvocationsAdaptive(limit: 1, filter: ${t}) { sum { requests } }
    } } }`
  };
}
// The answer of one such request to plain totals. Missing groups count as 0 (a quiet day has no rows).
export function totals(answer) {
  if (answer && Array.isArray(answer.errors) && answer.errors.length) throw new Error('GraphQL: ' + answer.errors.map((e) => e.message).join('; '));
  const acc = answer && answer.data && answer.data.viewer && answer.data.viewer.accounts && answer.data.viewer.accounts[0];
  if (!acc) throw new Error('geen account in het antwoord (token of account-id fout?)');
  const s = (g) => (g && g[0] && g[0].sum) || {};
  const n = (v) => (typeof v === 'number' && isFinite(v) && v >= 0 ? v : 0);
  return {
    doVerzoeken: n(s(acc.doVerzoeken).requests), duur: n(s(acc.doPeriodiek).duration), rijenGeschreven: n(s(acc.doPeriodiek).rowsWritten),
    rijenGelezen: n(s(acc.doPeriodiek).rowsRead), workersVerzoeken: n(s(acc.workers).requests)
  };
}
// Free plan: per metric the percentage of the daily limit; the level is the highest of 80 and 50 reached by any metric.
export function evaluateDag(dagTotalen) {
  const rows = Object.keys(DAILY).map((k) => ({ sleutel: k, naam: LABEL[k], waarde: dagTotalen[k] || 0, limiet: DAILY[k], procent: Math.round(((dagTotalen[k] || 0) / DAILY[k]) * 1000) / 10 }));
  const hoogste = rows.reduce((m, r) => Math.max(m, r.procent), 0);
  const niveau = NIVEAUS.find((l) => hoogste >= l) || null;
  return { rows, hoogste, niveau };
}
// Workers Paid: the estimated bill for the month so far, scaled to a whole month by the day of the month (a linear estimate, on purpose pessimistic early in the month).
export function rekening(maandTotalen, dagVanDeMaand, dagenInMaand) {
  const schaal = dagenInMaand / Math.max(1, dagVanDeMaand);
  let totaal = PAID.basis;
  const delen = [];
  for (const k of Object.keys(PAID)) {
    if (k === 'basis') continue;
    const verwacht = (maandTotalen[k] || 0) * schaal;
    const boven = Math.max(0, verwacht - PAID[k].inbegrepen);
    const kosten = boven * PAID[k].per;
    totaal += kosten;
    delen.push({ sleutel: k, naam: LABEL[k], verwacht: Math.round(verwacht), kosten: Math.round(kosten * 100) / 100 });
  }
  totaal = Math.round(totaal * 100) / 100;
  return { totaal, delen, niveau: totaal > REKENING_GRENS ? 'rekening' : null };
}
// The text of the warning (Dutch, for the team). No class data exists in these totals.
export function melding(plan, datum, res) {
  if (!res.niveau) return '';
  const regels = [];
  if (plan === 'betaald') {
    regels.push('Geschatte rekening van Workers Paid voor deze maand: ongeveer ' + res.totaal + ' dollar (grens ' + REKENING_GRENS + ' dollar).', '');
    res.delen.forEach((d) => regels.push('- ' + d.naam + ': verwacht ' + d.verwacht.toLocaleString('nl-NL') + ' deze maand, kosten boven het inbegrepen deel ' + d.kosten + ' dollar'));
    regels.push('', 'Wat te doen: kijk in het Cloudflare-dashboard bij Workers en Durable Objects welke teller stijgt; zet zo nodig de noodknop voor nieuwe klassen om (draaiboek in relay/README.md).');
  } else {
    regels.push('Een daglimiet van het gratis plan van Cloudflare is voor ' + res.niveau + ' procent gebruikt (UTC-dag ' + datum + ', hoogste teller ' + res.hoogste + ' procent).', '');
    res.rows.forEach((r) => regels.push('- ' + r.naam + ': ' + Math.round(r.waarde).toLocaleString('nl-NL') + ' van ' + r.limiet.toLocaleString('nl-NL') + ' (' + r.procent + ' procent)'));
    regels.push('', 'Wat te doen: bij 50 procent kijken, bij 80 procent de noodknop voor nieuwe klassen overwegen (de live-modus is dan vol; docenten spelen gewoon of gebruiken de bordroute). Twee meldingen van 50 procent in één schoolweek zijn een reden om Workers Paid voor te leggen (PLAN v3 5.4).');
  }
  regels.push('', 'Dit zijn totalen van het account; er zit geen klas- of leerlinggegeven in.');
  return regels.join('\n');
}

async function post(token, body) {
  const r = await fetch(ENDPOINT, { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('Cloudflare gaf status ' + r.status);
  return r.json();
}

export async function run(env, args, now) {
  const plan = env.PLAN === 'betaald' ? 'betaald' : 'gratis';
  const d = now || new Date();
  let dagA, maandA;
  if (args.voorbeeld) { const v = JSON.parse(fs.readFileSync(args.voorbeeld, 'utf8')); dagA = v.dag; maandA = v.maand; }
  else {
    if (!env.CF_API_TOKEN || !env.CF_ACCOUNT_ID) { console.log('Geen CF_API_TOKEN of CF_ACCOUNT_ID: er is niets te bewaken. Klaar.'); return { stap: 'geen-geheim', niveau: null }; }
    dagA = await post(env.CF_API_TOKEN, query(env.CF_ACCOUNT_ID, day(d), day(d)));
    if (plan === 'betaald') maandA = await post(env.CF_API_TOKEN, query(env.CF_ACCOUNT_ID, monthStart(d), day(d)));
  }
  let res, tekst;
  if (plan === 'betaald') {
    const dagenInMaand = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    res = rekening(totals(maandA), d.getUTCDate(), dagenInMaand);
    console.log('plan betaald: geschatte rekening ' + res.totaal + ' dollar');
  } else {
    res = evaluateDag(totals(dagA));
    res.rows.forEach((r) => console.log(r.naam + ': ' + r.waarde + ' van ' + r.limiet + ' (' + r.procent + '%)'));
  }
  tekst = melding(plan, day(d), res);
  if (args.uit && tekst) fs.writeFileSync(args.uit, tekst + '\n');
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, 'niveau=' + (res.niveau || '') + '\ndatum=' + day(d) + '\n');
  console.log(res.niveau ? 'MELDING: niveau ' + res.niveau : 'Geen melding.');
  return { stap: 'klaar', niveau: res.niveau, res, tekst };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), args = {};
  for (let i = 0; i < a.length; i++) { if (a[i] === '--voorbeeld') args.voorbeeld = a[++i]; else if (a[i] === '--uit') args.uit = a[++i]; }
  run(process.env, args).catch((e) => { console.error('Fout: ' + String(e && e.message).replace(/Bearer\s+\S+/g, 'Bearer ***')); process.exit(1); });
}
