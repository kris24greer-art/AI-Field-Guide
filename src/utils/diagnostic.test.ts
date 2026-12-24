import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateDiagnostic,
  computePath1BendPricing,
  computeCostOfWaiting,
  isValidEmailOrPhone,
  validateConsultationForm,
  buildConsultationMailto,
} from './diagnostic';

test('computePath1BendPricing applies -$250 launch and $149/mo small team bundle perk', () => {
  const stdSmall = computePath1BendPricing('1-5', false);
  assert.equal(stdSmall.sprintPrice, '$750');
  assert.equal(stdSmall.monthlyPrice, '$199/mo');
  assert.equal(stdSmall.savingsBadge, null);

  const bundleSmall = computePath1BendPricing('1-5', true);
  assert.equal(bundleSmall.sprintPrice, '$500');
  assert.equal(bundleSmall.monthlyPrice, '$149/mo');
  assert.ok(bundleSmall.savingsBadge?.includes('$250 off'));

  const bundleGrowing = computePath1BendPricing('6-15', true);
  assert.equal(bundleGrowing.sprintPrice, '$1,245');
  assert.equal(bundleGrowing.monthlyPrice, '$349/mo');

  const bundleLarge = computePath1BendPricing('16+', true);
  assert.equal(bundleLarge.sprintPrice, 'From $2,245');
  assert.equal(bundleLarge.monthlyPrice, 'From $595/mo');
});

test('computeCostOfWaiting calculates annual admin hours, reclaimable range, and missed leads', () => {
  const defaults = computeCostOfWaiting(8, 5);
  assert.equal(defaults.annualAdminHours, 400);
  assert.equal(defaults.reclaimableHoursMin, 140);
  assert.equal(defaults.reclaimableHoursMax, 200);
  assert.equal(defaults.annualMissedLeads, 250);

  const clamped = computeCostOfWaiting(100, 0);
  assert.equal(clamped.adminHoursPerWeek, 30);
  assert.equal(clamped.missedLeadsPerWeek, 1);
  assert.equal(clamped.annualAdminHours, 1500);
  assert.equal(clamped.annualMissedLeads, 50);
});

test('diagnostic recommends Path 1 Small Team when admin is bottleneck and website is good', () => {
  const rec = evaluateDiagnostic({
    teamSize: '1-5',
    bottleneck: 'admin',
    websiteStatus: 'happy',
  });
  assert.equal(rec.recommendedPath, 'path-1');
  assert.equal(rec.actionInterest, 'path-1');
  assert.match(rec.setupLabel, /\$750/);
  assert.match(rec.monthlyLabel, /\$199\/mo/);
});

test('diagnostic recommends Path 2 Growth when leads are bottleneck for small/growing team', () => {
  const rec = evaluateDiagnostic({
    teamSize: '6-15',
    bottleneck: 'leads',
    websiteStatus: 'upgrade',
  });
  assert.equal(rec.recommendedPath, 'path-2');
  assert.equal(rec.actionInterest, 'path-2');
  assert.match(rec.setupLabel, /\$1,995/);
  assert.match(rec.monthlyLabel, /\$349\/mo/);
});

test('diagnostic recommends Combined Bundle with $250 off + $149/mo perk for Small Team needing both', () => {
  const rec = evaluateDiagnostic({
    teamSize: '1-5',
    bottleneck: 'both',
    websiteStatus: 'upgrade',
  });
  assert.equal(rec.recommendedPath, 'bundle');
  assert.equal(rec.actionInterest, 'both');
  assert.match(rec.monthlyLabel, /\$498\/mo/);
  assert.match(rec.perkNote ?? '', /\$250 off/);
  assert.match(rec.perkNote ?? '', /\$149\/mo/);
});

test('diagnostic recommends Combined Bundle when admin bottleneck paired with outdated website', () => {
  const rec = evaluateDiagnostic({
    teamSize: '6-15',
    bottleneck: 'admin',
    websiteStatus: 'upgrade',
  });
  assert.equal(rec.recommendedPath, 'bundle');
  assert.equal(rec.actionInterest, 'both');
});

test('isValidEmailOrPhone accepts real emails and US phone formats and rejects junk', () => {
  assert.equal(isValidEmailOrPhone('owner@applegateplumbing.com'), true);
  assert.equal(isValidEmailOrPhone('(541) 414-5546'), true);
  assert.equal(isValidEmailOrPhone('541-555-0192'), true);
  assert.equal(isValidEmailOrPhone('5415550192'), true);
  assert.equal(isValidEmailOrPhone('123'), false);
  assert.equal(isValidEmailOrPhone('not-an-email'), false);
  assert.equal(isValidEmailOrPhone(''), false);
});

test('validateConsultationForm catches missing fields and invalid contact', () => {
  const emptyErrors = validateConsultationForm({
    fullName: '',
    businessName: ' ',
    contact: '',
    interest: 'not-sure',
    note: '',
  });
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.businessName);
  assert.ok(emptyErrors.contact);

  const validErrors = validateConsultationForm({
    fullName: 'Jordan Vance',
    businessName: 'Applegate Ridge Plumbing',
    contact: '(541) 555-0148',
    interest: 'path-2',
    note: 'Looking to speed up quote responses.',
  });
  assert.deepEqual(validErrors, {});
});

test('buildConsultationMailto encodes recipient, subject, and body cleanly', () => {
  const href = buildConsultationMailto({
    fullName: 'Sam Patel',
    businessName: 'Rogue Valley Hearth & Patio',
    contact: 'sam@example.com',
    interest: 'path-1',
    note: 'Team of 4',
  });
  assert.ok(href.startsWith('mailto:Kris@kcgconsultingor.com?subject='));
  assert.ok(href.includes('Rogue%20Valley%20Hearth'));
  assert.ok(href.includes('Path%201'));
});
