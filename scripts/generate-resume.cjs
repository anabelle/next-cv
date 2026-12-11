#!/usr/bin/env node
'use strict';

/**
 * Offline, deterministic CV build using the same JSON as the website.
 * Usage: node scripts/generate-resume.cjs [--output path/to/resume.pdf]
 * Verification: python3 scripts/verify-resume.py [path/to/resume.pdf]
 * No network fonts, browser, service, or date-dependent content.
 */
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const React = require('react');
const { Document, Page, Text, View, Link, StyleSheet, renderToFile, Font } = require('@react-pdf/renderer');

const ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.join(ROOT, 'src/data/cv.json');
const DEFAULT_OUTPUT = path.join(ROOT, 'public/anabelle-handdoek-resume.pdf');
const h = React.createElement;

// Keep words intact, including proper names and technical identifiers.
Font.registerHyphenationCallback((word) => [word]);
const styles = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 12, lineHeight: 1.28, color: '#202020', paddingTop: 35, paddingBottom: 37, paddingHorizontal: 42 },
  name: { fontSize: 28, fontFamily: 'Helvetica-Bold', lineHeight: 1.05, marginBottom: 7, letterSpacing: -0.5 },
  headline: { fontSize: 14, fontFamily: 'Helvetica-Bold', lineHeight: 1.2, marginBottom: 9 },
  contact: { fontSize: 10.5, lineHeight: 1.35, color: '#515151', marginBottom: 2 },
  link: { color: '#303030', textDecoration: 'none' },
  intro: { fontSize: 12, lineHeight: 1.32, marginTop: 12, marginBottom: 9 },
  section: { fontSize: 10.5, fontFamily: 'Helvetica-Bold', letterSpacing: 1.3, color: '#555555', borderTopWidth: 0.65, borderTopColor: '#a5a5a5', paddingTop: 7, marginTop: 10, marginBottom: 7 },
  skill: { fontSize: 12, lineHeight: 1.28, marginBottom: 4 },
  bold: { fontFamily: 'Helvetica-Bold' },
  company: { fontSize: 12, fontFamily: 'Helvetica-Bold', marginBottom: 4 },
  role: { fontSize: 12.5, fontFamily: 'Helvetica-Bold', lineHeight: 1.2, marginBottom: 2 },
  meta: { fontSize: 10.5, lineHeight: 1.25, color: '#5a5a5a', marginBottom: 5 },
  job: { marginBottom: 8 },
  paragraph: { fontSize: 12, lineHeight: 1.28, marginBottom: 4 },
  project: { marginBottom: 7 },
  smallLink: { fontSize: 10.5, lineHeight: 1.3, marginTop: 1, color: '#515151' },
  recognition: { fontSize: 12, lineHeight: 1.28 },
  runningName: { fontSize: 10.5, color: '#686868', marginBottom: 2 },
  footer: { position: 'absolute', bottom: 19, left: 42, right: 42, fontSize: 9, color: '#757575' },
});

function text(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing text: ${label}`);
  return value.trim();
}
function link(label, href) {
  if (!/^(https?:\/\/|mailto:)/.test(href)) throw new Error(`Unsupported link: ${href}`);
  return h(Link, { src: href, style: styles.link }, label);
}
function section(label) { return h(Text, { style: styles.section }, label); }
function job(entry, { company = true, note = false } = {}) {
  return h(View, { style: styles.job, wrap: false, key: entry.id },
    company && h(Text, { style: styles.company }, entry.company),
    h(Text, { style: styles.role }, entry.role),
    h(Text, { style: styles.meta }, entry.period),
    note && h(Text, { style: styles.paragraph }, entry.note),
    ...entry.bullets.map((bullet, i) => h(Text, { style: styles.paragraph, key: i }, bullet)),
  );
}
function project(entry) {
  return h(View, { style: styles.project, wrap: false, key: entry.title },
    h(Text, { style: styles.role }, link(entry.title, entry.href)),
    h(Text, { style: styles.paragraph }, entry.description),
    h(Text, { style: styles.paragraph }, entry.decision),
    h(Text, { style: styles.smallLink }, link(new URL(entry.href).host, entry.href), '  ·  ', link('Source repository', entry.repo)),
  );
}
function makeDocument(data) {
  const p = data.profile;
  ['name', 'summary', 'location', 'email', 'website', 'github', 'linkedin'].forEach((key) => text(p[key], `profile.${key}`));
  const get = (id) => {
    const result = data.experience.find((entry) => entry.id === id);
    if (!result) throw new Error(`Missing experience: ${id}`);
    return result;
  };
  if (data.projects.length !== 3) throw new Error('This two-page layout expects exactly three selected projects.');
  // A fixed metadata epoch makes builds independent of the wall clock.
  const epoch = Number(process.env.SOURCE_DATE_EPOCH || 946684800);
  if (!Number.isFinite(epoch)) throw new Error('SOURCE_DATE_EPOCH must be seconds since the Unix epoch.');
  const fixedDate = new Date(epoch * 1000);
  const footer = (n) => h(Text, { style: styles.footer, fixed: true }, `${p.name}  /  ${n} of 2`);
  const shortUrl = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const portfolio = data.links.find((entry) => entry.label === '8manos portfolio');
  const cerosetenta = data.selectedWork.find((entry) => entry.title === 'Cerosetenta');
  return h(Document, {
    title: `${p.name} — CV`, author: p.name,
    subject: 'Web/Front-End Architecture & Agentic Engineering',
    language: 'en', creator: 'Shared JSON CV generator', producer: '@react-pdf/renderer',
    creationDate: fixedDate, modificationDate: fixedDate,
  },
  h(Page, { size: 'A4', style: styles.page, wrap: true },
    h(Text, { style: styles.name }, p.name),
    h(Text, { style: styles.headline }, 'Web/Front-End Architecture & Agentic Engineering'),
    h(Text, { style: styles.contact }, p.location, '  ·  ', link(p.email, `mailto:${p.email}`), '  ·  ', link(shortUrl(p.website), p.website)),
    h(Text, { style: styles.contact }, link(shortUrl(p.github), p.github), '  ·  ', link(shortUrl(p.linkedin), p.linkedin)),
    h(Text, { style: styles.intro }, p.summary),
    section('CORE EXPERTISE'),
    ...data.skills.map((skill) => h(Text, { style: styles.skill, key: skill.label }, h(Text, { style: styles.bold }, `${skill.label}: `), skill.items.join(' · '))),
    h(Text, { style: styles.skill }, h(Text, { style: styles.bold }, 'Languages: '), p.languages.join(' · ')),
    section('EXPERIENCE'),
    h(Text, { style: styles.company }, get('razorfish-architect').company),
    job(get('razorfish-architect'), { company: false }),
    job(get('razorfish-senior-experience'), { company: false }),
    job(get('razorfish-senior-frontend'), { company: false }),
    footer(1),
  ),
  h(Page, { size: 'A4', style: styles.page, wrap: true },
    h(Text, { style: styles.runningName }, p.name),
    section('EXPERIENCE / CONTINUED'),
    job(get('8manos')),
    // Recognition sits under the studio that earned it; a separate section
    // would push the two-page layout onto a third page.
    ...data.recognition.map((entry) => h(View, { key: entry.title, wrap: false, style: styles.job },
      h(Text, { style: styles.recognition }, cerosetenta ? link(entry.title, cerosetenta.href) : entry.title),
      h(Text, { style: styles.paragraph }, entry.detail, entry.source ? ' ' : '', entry.source ? link('Project credits', entry.source) : ''),
    )),
    job(get('la-gente-del-comun'), { note: true }),
    job(get('la-capsula')),
    portfolio && h(Text, { style: styles.smallLink }, link('Selected studio work · 8manos portfolio', portfolio.href)),
    section('SELECTED AGENTIC & OPEN-SOURCE PROJECTS'),
    ...data.projects.map(project),
    footer(2),
  ));
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log('Usage: node scripts/generate-resume.cjs [--output path/to/resume.pdf]');
    return;
  }
  if (args.length && (args.length !== 2 || args[0] !== '--output' || !args[1])) throw new Error('Usage: node scripts/generate-resume.cjs [--output path/to/resume.pdf]');
  const output = args.length ? path.resolve(args[1]) : DEFAULT_OUTPUT;
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  fs.mkdirSync(path.dirname(output), { recursive: true });
  await renderToFile(makeDocument(data), output);
  // PDFKit seeds its trailer ID before React PDF applies our metadata date.
  // Canonicalize only the equal-length ID values; xref byte offsets stay valid.
  const bytes = fs.readFileSync(output).toString('latin1');
  const trailerId = /\/ID \[<[a-f\d]{32}> <[a-f\d]{32}>\](?=\s*>>\s*startxref\s*\d+\s*%%EOF\s*$)/i;
  if (!trailerId.test(bytes)) throw new Error('Unexpected PDF trailer: cannot guarantee deterministic output.');
  const canonical = bytes.replace(trailerId, `/ID [<${'0'.repeat(32)}> <${'0'.repeat(32)}>]`);
  const id = createHash('sha256').update(Buffer.from(canonical, 'latin1')).digest('hex').slice(0, 32);
  fs.writeFileSync(output, Buffer.from(bytes.replace(trailerId, `/ID [<${id}> <${id}>]`), 'latin1'));
  console.log(`Generated ${output}`);
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });
