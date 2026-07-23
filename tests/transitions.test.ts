import assert from 'node:assert/strict';
import test from 'node:test';
import { ApplicationStatus } from '@prisma/client';
import { VALID_APPLICATION_TRANSITIONS } from '../src/app/api/applications/[id]/route';

const TERMINAL: ApplicationStatus[] = [
  ApplicationStatus.HIRED,
  ApplicationStatus.NOT_SELECTED,
  ApplicationStatus.WITHDRAWN,
  ApplicationStatus.CLOSED,
];

test('every ApplicationStatus has an entry in the transition map', () => {
  for (const status of Object.values(ApplicationStatus)) {
    assert.ok(status in VALID_APPLICATION_TRANSITIONS, `Missing transition entry for ${status}`);
  }
});

test('terminal states have no outgoing transitions', () => {
  for (const status of TERMINAL) {
    assert.deepEqual(VALID_APPLICATION_TRANSITIONS[status], [], `${status} should have no outgoing transitions`);
  }
});

test('SUBMITTED can only transition to VIEWED or WITHDRAWN', () => {
  const allowed = VALID_APPLICATION_TRANSITIONS[ApplicationStatus.SUBMITTED];
  assert.deepEqual(allowed.sort(), [ApplicationStatus.VIEWED, ApplicationStatus.WITHDRAWN].sort());
});

test('SHORTLISTED can reach CONTACT_REQUESTED, INTERVIEW, NOT_SELECTED, or WITHDRAWN', () => {
  const allowed = VALID_APPLICATION_TRANSITIONS[ApplicationStatus.SHORTLISTED];
  const expected = [
    ApplicationStatus.CONTACT_REQUESTED,
    ApplicationStatus.INTERVIEW,
    ApplicationStatus.NOT_SELECTED,
    ApplicationStatus.WITHDRAWN,
  ];
  assert.deepEqual(allowed.sort(), expected.sort());
});

test('CONTACT_REQUESTED can only reach CONTACT_APPROVED or CONTACT_DECLINED', () => {
  const allowed = VALID_APPLICATION_TRANSITIONS[ApplicationStatus.CONTACT_REQUESTED];
  assert.deepEqual(allowed.sort(), [ApplicationStatus.CONTACT_APPROVED, ApplicationStatus.CONTACT_DECLINED].sort());
});

test('CONTACT_APPROVED can reach INTERVIEW, OFFERED, or NOT_SELECTED', () => {
  const allowed = VALID_APPLICATION_TRANSITIONS[ApplicationStatus.CONTACT_APPROVED];
  const expected = [ApplicationStatus.INTERVIEW, ApplicationStatus.OFFERED, ApplicationStatus.NOT_SELECTED];
  assert.deepEqual(allowed.sort(), expected.sort());
});

test('OFFERED can only reach HIRED or NOT_SELECTED', () => {
  const allowed = VALID_APPLICATION_TRANSITIONS[ApplicationStatus.OFFERED];
  assert.deepEqual(allowed.sort(), [ApplicationStatus.HIRED, ApplicationStatus.NOT_SELECTED].sort());
});

test('VIEWED can reach UNDER_REVIEW, SHORTLISTED, NOT_SELECTED, or WITHDRAWN', () => {
  const allowed = VALID_APPLICATION_TRANSITIONS[ApplicationStatus.VIEWED];
  const expected = [
    ApplicationStatus.UNDER_REVIEW,
    ApplicationStatus.SHORTLISTED,
    ApplicationStatus.NOT_SELECTED,
    ApplicationStatus.WITHDRAWN,
  ];
  assert.deepEqual(allowed.sort(), expected.sort());
});

test('UNDER_REVIEW can reach SHORTLISTED, NOT_SELECTED, or WITHDRAWN', () => {
  const allowed = VALID_APPLICATION_TRANSITIONS[ApplicationStatus.UNDER_REVIEW];
  const expected = [ApplicationStatus.SHORTLISTED, ApplicationStatus.NOT_SELECTED, ApplicationStatus.WITHDRAWN];
  assert.deepEqual(allowed.sort(), expected.sort());
});

test('contact declines can only go to NOT_SELECTED', () => {
  const allowed = VALID_APPLICATION_TRANSITIONS[ApplicationStatus.CONTACT_DECLINED];
  assert.deepEqual(allowed, [ApplicationStatus.NOT_SELECTED]);
});

test('no state allows skipping from SUBMITTED directly to HIRED', () => {
  const directToHired = VALID_APPLICATION_TRANSITIONS[ApplicationStatus.SUBMITTED].includes(ApplicationStatus.HIRED);
  assert.equal(directToHired, false, 'SUBMITTED should not allow direct HIRED transition');
});

const NO_WITHDRAWN: ApplicationStatus[] = [
  ApplicationStatus.CONTACT_REQUESTED,
  ApplicationStatus.CONTACT_APPROVED,
  ApplicationStatus.CONTACT_DECLINED,
  ApplicationStatus.INTERVIEW,
  ApplicationStatus.OFFERED,
];

test('WITHDRAWN is reachable from most non-terminal states', () => {
  const nonTerminal = Object.values(ApplicationStatus).filter((s) => !TERMINAL.includes(s));
  for (const status of nonTerminal) {
    const allowed = VALID_APPLICATION_TRANSITIONS[status];
    if (NO_WITHDRAWN.includes(status)) {
      assert.ok(!allowed.includes(ApplicationStatus.WITHDRAWN), `${status} should not allow WITHDRAWN`);
    } else {
      assert.ok(allowed.includes(ApplicationStatus.WITHDRAWN), `${status} should allow WITHDRAWN`);
    }
  }
});

test('HIRED is only reachable from OFFERED', () => {
  const canReachHired = Object.entries(VALID_APPLICATION_TRANSITIONS)
    .filter(([, targets]) => targets.includes(ApplicationStatus.HIRED))
    .map(([from]) => from);
  assert.deepEqual(canReachHired, [ApplicationStatus.OFFERED]);
});
