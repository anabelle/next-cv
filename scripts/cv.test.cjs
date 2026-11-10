const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const cv = require('../src/data/cv.json');

const root = path.resolve(__dirname, '..');

test('profile preserves professional identity and contact paths', () => {
  assert.equal(cv.profile.name, 'Anabelle Handdoek');
  assert.equal(cv.profile.email, 'ana@8manos.com');
  assert.equal(cv.profile.website, 'https://cv.heyanabelle.com');
  assert.equal(cv.profile.pdfPath, '/anabelle-handdoek-resume.pdf');
  assert.match(cv.profile.specialization, /Front-End.*Agentic/);
});

test('career history retains all six roles and explicit concurrent contracting', () => {
  assert.equal(cv.experience.length, 6);
  assert.equal(new Set(cv.experience.map((role) => role.id)).size, 6);
  for (const role of cv.experience) {
    assert.match(
      role.period,
      /^[A-Z][a-z]{2} \d{4} – (?:Present|[A-Z][a-z]{2} \d{4})$/,
    );
    assert.ok(role.company && role.role && role.bullets.length);
  }
  const collaboration = cv.experience.find(
    (role) => role.id === 'la-gente-del-comun',
  );
  assert.match(collaboration.role, /Contract/);
  assert.match(collaboration.note, /alongside running 8manos/);
});

test('current-role claims respect confirmed scope and validation', () => {
  const architect = cv.experience.find(
    (role) => role.id === 'razorfish-architect',
  );
  const text = architect.bullets.join(' ');
  assert.match(text, /knowledge-sharing/);
  assert.match(text, /interview group leaders/);
  assert.match(text, /manual accessibility review/);
  assert.match(text, /Promote front-end architecture/);
  assert.match(text, /in-house knowledge sharing/);
  assert.match(cv.profile.summary, /I promote front-end engineering practices/);
  assert.doesNotMatch(
    JSON.stringify(cv),
    /define[^.]*standards|standards[^.]*across[^.]*teams|multiple delivery teams/i,
  );
  assert.doesNotMatch(
    JSON.stringify(cv),
    /100%|global AI usage guidelines|120M\+|site used by millions/,
  );
});

test('public profile avoids street addresses and infrastructure details', () => {
  assert.equal(cv.profile.address, undefined);
  assert.doesNotMatch(
    JSON.stringify(cv),
    /streetAddress|postalCode|latitude|longitude|tailscale|192\.168\./i
  );
});

test('selected work and project evidence have valid HTTPS destinations', () => {
  assert.equal(cv.selectedWork.length, 5);
  assert.equal(cv.projects.length, 2);
  for (const item of [
    ...cv.selectedWork,
    ...cv.projects,
    ...cv.experiments,
    ...cv.links,
  ]) {
    assert.equal(new URL(item.href).protocol, 'https:');
    if (item.repo) assert.equal(new URL(item.repo).hostname, 'github.com');
  }
  for (const project of cv.projects) {
    assert.ok(
      project.description &&
        project.decision &&
        project.evidence &&
        project.tags.length,
    );
  }
});

test('web and PDF generator consume the same content source', () => {
  const web = fs.readFileSync(path.join(root, 'src/pages/index.tsx'), 'utf8');
  assert.match(web, /import cv from ['"]\.\.\/data\/cv\.json['"]/);
  assert.match(web, /createHash\('sha256'\)/);
  assert.equal((web.match(/href=\{pdfHref\}/g) || []).length, 3);
  assert.doesNotMatch(web, /href=\{profile\.pdfPath\}/);
  const generator = fs.readFileSync(
    path.join(root, 'scripts/generate-resume.cjs'),
    'utf8',
  );
  assert.match(generator, /cv\.json/);
});

test('downloadable PDF exists and is a PDF, not an HTML fallback', () => {
  const pdf = fs.readFileSync(
    path.join(root, 'public', path.basename(cv.profile.pdfPath)),
  );
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.ok(pdf.length > 5000);
});
