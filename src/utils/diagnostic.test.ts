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

test('computePath1BendPricing returns exact Core Engine active-seat rates', () => {
  const three = computePath1BendPricing('1-5');
  assert.equal(three.teamLabel, '3 Active Seats');
  assert.equal(three.sprintPrice, '$450');
  assert.equal(three.monthlyPrice, '$150/mo');

  const five = computePath1BendPricing('6-15');
  assert.equal(five.teamLabel, '5 Active Seats');
  assert.equal(five.sprintPrice, '$750');
  assert.equal(five.monthlyPrice, '$250/mo');

  const ten = computePath1BendPricing('16+');
  assert.equal(ten.teamLabel, '10 Active Seats');
  assert.equal(ten.sprintPrice, '$1,500');
  assert.equal(ten.monthlyPrice, '$500/mo');
});

test('evaluateBundleSelection calculates standalone Core Engine and Growth Multipliers accurately', () => {
  const coreOnly = evaluateBundleSelection({
    teamSize: '1-5',
    includePath1: true,
    includePath2: false,
    includeWebsite: false,
    websiteTier: 'tier-2',
    rateMode: 'standard',
  });
  assert.equal(coreOnly.setupLabel, '$450 build');
  assert.equal(coreOnly.monthlyLabel, '$150/mo');
  assert.equal(coreOnly.perkApplied, false);
  assert.equal(coreOnly.actionInterest, 'path-1');
  assert.match(coreOnly.perkNote ?? '', /\$155 build remaining/);

  const socialStandard = evaluateBundleSelection({
    teamSize: '6-15',
    includePath1: false,
    includePath2: true,
    includeWebsite: false,
    websiteTier: 'tier-2',
    rateMode: 'standard',
  });
  assert.equal(socialStandard.setupLabel, '$250 build');
  assert.equal(socialStandard.monthlyLabel, '$299/mo');
  assert.equal(socialStandard.actionInterest, 'path-2');

  const socialHigh = evaluateBundleSelection({
    teamSize: '6-15',
    includePath1: false,
    includePath2: true,
    includeWebsite: false,
    websiteTier: 'tier-3',
    rateMode: 'standard',
  });
  assert.equal(socialHigh.setupLabel, '$250 build');
  assert.equal(socialHigh.monthlyLabel, '$499/mo');
  assert.equal(socialHigh.actionInterest, 'path-2');

  const webOnly = evaluateBundleSelection({
    teamSize: '6-15',
    includePath1: false,
    includePath2: false,
    includeWebsite: true,
    websiteTier: 'tier-2',
    rateMode: 'standard',
  });
  assert.equal(webOnly.setupLabel, '$750 build');
  assert.equal(webOnly.monthlyLabel, '$149/mo');
  assert.equal(webOnly.actionInterest, 'path-2');
});

test('evaluateBundleSelection applies Founding Local Partner All-In Bundle accurately', () => {
  // 5 seats Founding All-In: $750 build ($455 after $295 pilot credit) + $593/mo (15% off $698/mo)
  const foundingFiveAllIn = evaluateBundleSelection({
    teamSize: '6-15',
    includePath1: true,
    includePath2: true,
    includeWebsite: true,
    websiteTier: 'tier-2',
    rateMode: 'founding',
  });
  assert.equal(foundingFiveAllIn.perkApplied, true);
  assert.equal(foundingFiveAllIn.setupLabel, '$750 build');
  assert.equal(foundingFiveAllIn.monthlyLabel, '$593/mo');
  assert.match(foundingFiveAllIn.perkNote ?? '', /\$1,000 setup waived/);
  assert.match(foundingFiveAllIn.perkNote ?? '', /saves \$105\/mo/);
  assert.match(foundingFiveAllIn.perkNote ?? '', /\$455 due/);

  // 5 seats Standard All-In: $750 + $750 + $250 = $1,750 build + $698/mo
  const standardFiveAllIn = evaluateBundleSelection({
    teamSize: '6-15',
    includePath1: true,
    includePath2: true,
    includeWebsite: true,
    websiteTier: 'tier-2',
    rateMode: 'standard',
  });
  assert.equal(standardFiveAllIn.perkApplied, false);
  assert.equal(standardFiveAllIn.setupLabel, '$1,750 build');
  assert.equal(standardFiveAllIn.monthlyLabel, '$698/mo');

  // Partial stack under founding mode does NOT apply All-In waiver
  const partialStack = evaluateBundleSelection({
    teamSize: '1-5',
    includePath1: true,
    includePath2: false,
    includeWebsite: true,
    websiteTier: 'tier-2',
    rateMode: 'founding',
  });
  assert.equal(partialStack.perkApplied, false);
  assert.equal(partialStack.setupLabel, '$1,200 build');
  assert.equal(partialStack.monthlyLabel, '$299/mo');
});

test('evaluateBundleSelection supports higher cadence Social & Reviews in All-In stack', () => {
  // 3 seats ($450 + $150/mo) + Web ($750 waived + $149/mo) + Social High ($250 waived + $499/mo)
  // Standard monthly = $798/mo; 15% off = Math.round(798 * 0.85) = $678/mo
  const allInHigh = evaluateBundleSelection({
    teamSize: '1-5',
    includePath1: true,
    includePath2: true,
    includeWebsite: true,
    websiteTier: 'tier-3',
    rateMode: 'founding',
  });
  assert.equal(allInHigh.perkApplied, true);
  assert.equal(allInHigh.setupLabel, '$450 build');
  assert.equal(allInHigh.monthlyLabel, '$678/mo');
  assert.match(allInHigh.perkNote ?? '', /saves \$120\/mo/);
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
  assert.equal(empty.setupLabel, '$295 Pilot');
  assert.equal(empty.monthlyLabel, '$0/mo');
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
  assert.ok(href.includes('Core-Team%20Pilot'));
});
