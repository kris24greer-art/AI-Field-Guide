import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateBundleSelection,
  computePath1BendPricing,
  computeCostOfWaiting,
  isValidEmailOrPhone,
  validateConsultationForm,
  buildConsultationMailto,
} from './diagnostic';

test('computePath1BendPricing returns exact flat rates by team size', () => {
  const small = computePath1BendPricing('1-5');
  assert.equal(small.sprintPrice, '$750');
  assert.equal(small.monthlyPrice, '$199/mo');

  const growing = computePath1BendPricing('6-15');
  assert.equal(growing.sprintPrice, '$1,495');
  assert.equal(growing.monthlyPrice, '$349/mo');

  const large = computePath1BendPricing('16+');
  assert.equal(large.sprintPrice, 'From $2,495');
  assert.equal(large.monthlyPrice, 'From $595/mo');
});

test('evaluateBundleSelection calculates standalone Path 1 and Path 2 accurately', () => {
  const p1Only = evaluateBundleSelection({
    teamSize: '1-5',
    includePath1: true,
    includePath2: false,
    includeWebsite: false,
    websiteTier: 'tier-2',
    rateMode: 'founding',
  });
  assert.equal(p1Only.setupLabel, '$750 setup');
  assert.equal(p1Only.monthlyLabel, '$199/mo');
  assert.equal(p1Only.perkApplied, false);
  assert.equal(p1Only.actionInterest, 'path-1');

  const p2Only = evaluateBundleSelection({
    teamSize: '6-15',
    includePath1: false,
    includePath2: true,
    includeWebsite: false,
    websiteTier: 'tier-2',
    rateMode: 'standard',
  });
  assert.equal(p2Only.setupLabel, '$500 setup');
  assert.equal(p2Only.monthlyLabel, '$149/mo');
  assert.equal(p2Only.actionInterest, 'path-2');
});

test('evaluateBundleSelection automatically applies Tier 2/3 Active-Client Bundle Perk', () => {
  // Tier 2 Founding ($995 + $349/mo) + Small Team Path 1 ($750-$250=$500 + $149/mo) = $1,495 setup + $498/mo
  const foundingSmallBundle = evaluateBundleSelection({
    teamSize: '1-5',
    includePath1: true,
    includePath2: false,
    includeWebsite: true,
    websiteTier: 'tier-2',
    rateMode: 'founding',
  });
  assert.equal(foundingSmallBundle.perkApplied, true);
  assert.equal(foundingSmallBundle.setupLabel, '$1,495 setup');
  assert.equal(foundingSmallBundle.monthlyLabel, '$498/mo');
  assert.match(foundingSmallBundle.perkNote ?? '', /\$250 off/);
  assert.match(foundingSmallBundle.perkNote ?? '', /\$149\/mo/);

  // Tier 2 Standard ($1,995 + $349/mo) + Growing Path 1 ($1,495-$250=$1,245 + $349/mo) + Path 2 ($500 + $149/mo)
  const fullStackStandard = evaluateBundleSelection({
    teamSize: '6-15',
    includePath1: true,
    includePath2: true,
    includeWebsite: true,
    websiteTier: 'tier-2',
    rateMode: 'standard',
  });
  assert.equal(fullStackStandard.perkApplied, true);
  assert.equal(fullStackStandard.setupLabel, '$3,740 setup');
  assert.equal(fullStackStandard.monthlyLabel, '$847/mo');

  // Tier 1 does NOT unlock the Tier 2/3 Bundle Perk
  const tier1Pair = evaluateBundleSelection({
    teamSize: '1-5',
    includePath1: true,
    includePath2: false,
    includeWebsite: true,
    websiteTier: 'tier-1',
    rateMode: 'founding',
  });
  assert.equal(tier1Pair.perkApplied, false);
  assert.equal(tier1Pair.setupLabel, '$1,245 setup');
  assert.equal(tier1Pair.monthlyLabel, '$348/mo');
});

test('evaluateBundleSelection does not double-charge Operations Autopilot when Tier 3 is selected', () => {
  // Tier 3 Founding (From $2,995 + From $895/mo) + Path 2 ($0 extra)
  const tier3WithAutopilot = evaluateBundleSelection({
    teamSize: '1-5',
    includePath1: false,
    includePath2: true,
    includeWebsite: true,
    websiteTier: 'tier-3',
    rateMode: 'founding',
  });
  assert.equal(tier3WithAutopilot.setupLabel, 'From $2,995 setup');
  assert.equal(tier3WithAutopilot.monthlyLabel, 'From $895/mo');
  assert.ok(
    tier3WithAutopilot.includedItems.includes(
      'Path 2 · Operations Autopilot (Included with Tier 3 — $0 extra)'
    )
  );

  // Tier 3 Standard (From $3,995 + From $895/mo) + Small Team Path 1 ($500 + $149/mo w/ perk) + Path 2 ($0 extra)
  const tier3FullStack = evaluateBundleSelection({
    teamSize: '1-5',
    includePath1: true,
    includePath2: true,
    includeWebsite: true,
    websiteTier: 'tier-3',
    rateMode: 'standard',
  });
  assert.equal(tier3FullStack.perkApplied, true);
  assert.equal(tier3FullStack.setupLabel, 'From $4,495 setup');
  assert.equal(tier3FullStack.monthlyLabel, 'From $1,044/mo');
  assert.ok(
    tier3FullStack.includedItems.includes(
      'Path 2 · Operations Autopilot (Included with Tier 3 — $0 extra)'
    )
  );
});

test('evaluateBundleSelection handles empty selection cleanly', () => {
  const empty = evaluateBundleSelection({
    teamSize: '1-5',
    includePath1: false,
    includePath2: false,
    includeWebsite: false,
    websiteTier: 'tier-2',
    rateMode: 'founding',
  });
  assert.equal(empty.actionInterest, 'not-sure');
  assert.equal(empty.setupLabel, '$0 selected');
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

test('isValidEmailOrPhone accepts real emails and US phone formats and rejects junk', () => {
  assert.equal(isValidEmailOrPhone('owner@applegateplumbing.com'), true);
  assert.equal(isValidEmailOrPhone('(541) 414-5546'), true);
  assert.equal(isValidEmailOrPhone('541-555-0192'), true);
  assert.equal(isValidEmailOrPhone('5415550192'), true);
  assert.equal(isValidEmailOrPhone('123'), false);
  assert.equal(isValidEmailOrPhone('not-an-email'), false);
  assert.equal(isValidEmailOrPhone(''), false);
});

test('validateConsultationForm catches missing fields, invalid contact, and unchecked consent', () => {
  const emptyErrors = validateConsultationForm({
    fullName: '',
    businessName: ' ',
    contact: '',
    interest: 'not-sure',
    note: '',
    consentAccepted: false,
  });
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.businessName);
  assert.ok(emptyErrors.contact);
  assert.ok(emptyErrors.consentAccepted);

  const missingConsentErrors = validateConsultationForm({
    fullName: 'Jordan Vance',
    businessName: 'Applegate Ridge Plumbing',
    contact: '(541) 555-0148',
    interest: 'path-2',
    note: 'Looking to speed up quote responses.',
    consentAccepted: false,
  });
  assert.equal(Object.keys(missingConsentErrors).length, 1);
  assert.ok(missingConsentErrors.consentAccepted);

  const validErrors = validateConsultationForm({
    fullName: 'Jordan Vance',
    businessName: 'Applegate Ridge Plumbing',
    contact: '(541) 555-0148',
    interest: 'path-2',
    note: 'Looking to speed up quote responses.',
    consentAccepted: true,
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
    consentAccepted: true,
  });
  assert.ok(href.startsWith('mailto:Kris@kcgconsultingor.com?subject='));
  assert.ok(href.includes('Rogue%20Valley%20Hearth'));
  assert.ok(href.includes('Path%201'));
});
