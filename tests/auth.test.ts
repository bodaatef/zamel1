import assert from 'node:assert/strict';
import test from 'node:test';
import { generateTokenPair, hashToken, verifyJWT } from '../src/lib/auth/jwt';
import { Permission, hasPermission, validateEgyptianPhone, validatePassword } from '../src/lib/auth/security';

process.env.JWT_SECRET = 'test-secret-that-is-longer-than-thirty-two-characters';

test('access and refresh tokens are separated and signed', () => {
  const pair = generateTokenPair('user-1', 'user@example.com', 'LAW_STUDENT');
  assert.equal(verifyJWT(pair.accessToken, 'access')?.sub, 'user-1');
  assert.equal(verifyJWT(pair.refreshToken, 'refresh')?.sub, 'user-1');
  assert.equal(verifyJWT(pair.accessToken, 'refresh'), null);
  assert.equal(verifyJWT(pair.refreshToken, 'access'), null);
  assert.notEqual(hashToken(pair.accessToken), pair.accessToken);
});

test('tampered token is rejected', () => {
  const pair = generateTokenPair('user-1', 'user@example.com', 'LAW_STUDENT');
  assert.equal(verifyJWT(`${pair.accessToken.slice(0, -1)}x`, 'access'), null);
});

test('role permissions do not grant office publishing to lawyers', () => {
  assert.equal(hasPermission('LAW_STUDENT', Permission.APPLICATION_SUBMIT), true);
  assert.equal(hasPermission('LAW_STUDENT', Permission.OPPORTUNITY_CREATE), false);
  assert.equal(hasPermission('OFFICE_OWNER', Permission.OPPORTUNITY_CREATE), true);
});

test('password and Egyptian phone validation', () => {
  assert.equal(validatePassword('StrongPass!123').isValid, true);
  assert.equal(validatePassword('password').isValid, false);
  assert.equal(validatePassword(`Strong!1${'ع'.repeat(40)}`).isValid, false);
  assert.equal(validateEgyptianPhone('01012345678'), true);
  assert.equal(validateEgyptianPhone('01912345678'), false);
});
