import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

/**
 * Automated Node.js logic/contract test for /firestore.rules (/products/{productId} create).
 * NOTE: This container does not have Java installed, so the official Firebase Emulator Suite
 * cannot run here. This suite parses the real /firestore.rules file to avoid drift and
 * mirrors Firestore Security Rules v2 evaluation semantics (including CEL Map.get(key, default)
 * behavior where a stored `null` does NOT trigger the default value).
 */

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');
const rulesText = fs.readFileSync(RULES_PATH, 'utf8');

function extractList(pattern, label) {
  const match = rulesText.match(pattern);
  assert.ok(match, `Could not parse ${label} from firestore.rules`);
  return [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

function extractMatch(pattern, label) {
  const match = rulesText.match(pattern);
  assert.ok(match, `Could not parse ${label} from firestore.rules`);
  return match;
}

const idRegexStr = extractMatch(/function isValidId\(id\)[\s\S]*?id\.matches\('([^']+)'\)/, 'isValidId regex')[1];
const idMin = Number(extractMatch(/function isValidId\(id\)[\s\S]*?id\.size\(\) >= (\d+)/, 'isValidId min')[1]);
const idMax = Number(extractMatch(/function isValidId\(id\)[\s\S]*?id\.size\(\) <= (\d+)/, 'isValidId max')[1]);
const idRegex = new RegExp(idRegexStr);

const adminEmail = extractMatch(
  /request\.auth\.token\.get\('email',\s*''\)\.lower\(\)\s*==\s*'([^']+)'/,
  'isAdmin bootstrap email'
)[1];
const isAdminGuardsEmailType = /function isAdmin\(\)[\s\S]*?get\('email',\s*''\)\s+is\s+string/.test(rulesText);
const isAdminGuardsUidPath = /function isAdmin\(\)[\s\S]*?isValidId\(request\.auth\.uid\)\s*&&\s*exists\(/.test(rulesText);
const usersCreateGuardsEmailType = /match \/users\/\{userId\}[\s\S]*?allow create:[\s\S]*?token\.get\('email',\s*''\)\s+is\s+string/.test(
  rulesText
);

const productHasAll = extractList(
  /function isValidProduct\(data,\s*productId\)[\s\S]*?data\.keys\(\)\.hasAll\(\[([\s\S]*?)\]\)/,
  'isValidProduct hasAll'
);
const productHasOnly = extractList(
  /function isValidProduct\(data,\s*productId\)[\s\S]*?data\.keys\(\)\.hasOnly\(\[([\s\S]*?)\]\)/,
  'isValidProduct hasOnly'
);
const validCategories = extractList(/data\.category in \[([\s\S]*?)\]/, 'product categories');
const validAgeGroups = extractList(/data\.defaultAgeGroup in \[([\s\S]*?)\]/, 'product defaultAgeGroup');
const validThemes = extractList(/data\.defaultTheme in \[([\s\S]*?)\]/, 'product defaultTheme');
const productChecksUpdatedAtEqualsRequestTime = /!\('updatedAt' in data\) \|\| data\.updatedAt == request\.time/.test(
  rulesText
);

// Mirror Firestore Rules v2 map.get(key, default): default applies ONLY if key is absent.
function celMapGet(map, key, fallback) {
  return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : fallback;
}

const REQUEST_TIME = Symbol('request.time');

function evalRulesError(fn) {
  try {
    return { allowed: Boolean(fn()), error: null };
  } catch (err) {
    return { allowed: false, error: err instanceof Error ? err.message : String(err) };
  }
}

function isSignedIn(auth) {
  return auth !== null && auth !== undefined;
}

function isVerifiedUser(auth) {
  return isSignedIn(auth) && celMapGet(auth.token ?? {}, 'email_verified', false) === true;
}

function isValidId(id) {
  return typeof id === 'string' && id.length >= idMin && id.length <= idMax && idRegex.test(id);
}

function isAdmin(auth, adminDocs = new Set()) {
  if (!isVerifiedUser(auth)) return false;
  const emailVal = celMapGet(auth.token ?? {}, 'email', '');
  if (isAdminGuardsEmailType) {
    if (typeof emailVal === 'string' && emailVal.toLowerCase() === adminEmail) return true;
  } else {
    // Exact current firestore.rules line 51 behavior: calls .lower() directly
    if (emailVal.toLowerCase() === adminEmail) return true;
  }
  if (isAdminGuardsUidPath) {
    if (!isValidId(auth.uid)) return false;
  } else if (!auth.uid || !isValidId(auth.uid)) {
    throw new Error('Invalid /admins/{uid} path when uid is missing or invalid');
  }
  return adminDocs.has(auth.uid);
}

function isValidProduct(data, productId) {
  const keys = Object.keys(data);
  if (!productHasAll.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => productHasOnly.includes(k))) return false;
  if (typeof data.id !== 'string' || data.id !== productId || !isValidId(data.id)) return false;
  if (typeof data.name !== 'string' || data.name.length < 1 || data.name.length > 60) return false;
  if (!validCategories.includes(data.category)) return false;
  if (
    typeof data.shortDescription !== 'string' ||
    data.shortDescription.length < 1 ||
    data.shortDescription.length > 200
  ) {
    return false;
  }
  if (
    'fullDescription' in data &&
    (typeof data.fullDescription !== 'string' || data.fullDescription.length > 450)
  ) {
    return false;
  }
  if (typeof data.ageRange !== 'string' || data.ageRange.length < 1 || data.ageRange.length > 24) {
    return false;
  }
  if (!validAgeGroups.includes(data.defaultAgeGroup)) return false;
  if (!validThemes.includes(data.defaultTheme)) return false;
  if (
    'benefits' in data &&
    !(Array.isArray(data.benefits) && data.benefits.length <= 10 && (data.benefits.length === 0 || typeof data.benefits[0] === 'string'))
  ) {
    return false;
  }
  if (
    'activityHighlights' in data &&
    !(
      Array.isArray(data.activityHighlights) &&
      data.activityHighlights.length <= 10 &&
      (data.activityHighlights.length === 0 || typeof data.activityHighlights[0] === 'string')
    )
  ) {
    return false;
  }
  if (
    'sampleThemes' in data &&
    !(
      Array.isArray(data.sampleThemes) &&
      data.sampleThemes.length <= 6 &&
      (data.sampleThemes.length === 0 || typeof data.sampleThemes[0] === 'string')
    )
  ) {
    return false;
  }
  if (productChecksUpdatedAtEqualsRequestTime && 'updatedAt' in data && data.updatedAt !== REQUEST_TIME) {
    return false;
  }
  return true;
}

function canCreateProduct({ auth, productId, data, adminDocs = new Set() }) {
  return evalRulesError(() => isValidId(productId) && isAdmin(auth, adminDocs) && isValidProduct(data, productId));
}

const VALID_TEST_ADMIN_DOC = {
  id: 'TEST_ADMIN',
  name: 'Paket Uji Admin',
  category: 'Berhitung',
  shortDescription: 'Produk uji untuk memastikan hak tulis admin.',
  ageRange: '3-8 tahun',
  defaultAgeGroup: '5-6',
  defaultTheme: 'Hewan',
};

const ADMIN_AUTH = {
  uid: 'admin-uid-123',
  token: {
    email: 'abanyak321@gmail.com',
    email_verified: true,
  },
};

test('1. Parsed firestore.rules defines exact 7 required and 12 allowed Product keys', () => {
  assert.deepEqual(productHasAll, [
    'id',
    'name',
    'category',
    'shortDescription',
    'ageRange',
    'defaultAgeGroup',
    'defaultTheme',
  ]);
  assert.equal(productHasOnly.length, 12);
  assert.equal(adminEmail, 'abanyak321@gmail.com');
  assert.equal(productChecksUpdatedAtEqualsRequestTime, true);
});

test('2. Verified bootstrap admin CAN create valid 7-field /products/TEST_ADMIN', () => {
  const res = canCreateProduct({ auth: ADMIN_AUTH, productId: 'TEST_ADMIN', data: VALID_TEST_ADMIN_DOC });
  assert.deepEqual(res, { allowed: true, error: null });
});

test('3. Mixed-case bootstrap admin email is ALLOWED when email_verified is boolean true', () => {
  const res = canCreateProduct({
    auth: { uid: 'admin-uid-123', token: { email: 'Abanyak321@GMAIL.COM', email_verified: true } },
    productId: 'TEST_ADMIN',
    data: VALID_TEST_ADMIN_DOC,
  });
  assert.deepEqual(res, { allowed: true, error: null });
});

test('4. App payload (all 12 fields + serverTimestamp) is ALLOWED for verified admin', () => {
  const appPayload = {
    ...VALID_TEST_ADMIN_DOC,
    fullDescription: 'Penjelasan lengkap produk.',
    benefits: ['Melatih berhitung'],
    activityHighlights: ['Hitung gambar'],
    sampleThemes: ['Hewan', 'Buah'],
    updatedAt: REQUEST_TIME,
  };
  const res = canCreateProduct({ auth: ADMIN_AUTH, productId: 'TEST_ADMIN', data: appPayload });
  assert.deepEqual(res, { allowed: true, error: null });
});

test('5. Unverified or string "true" email_verified causes DENY', () => {
  for (const badToken of [
    { email: 'abanyak321@gmail.com', email_verified: false },
    { email: 'abanyak321@gmail.com' },
    { email: 'abanyak321@gmail.com', email_verified: 'true' },
  ]) {
    const res = canCreateProduct({
      auth: { uid: 'admin-uid-123', token: badToken },
      productId: 'TEST_ADMIN',
      data: VALID_TEST_ADMIN_DOC,
    });
    assert.equal(res.allowed, false);
  }
});

test('6. Manual updatedAt timestamp (Rules Playground trap) causes DENY', () => {
  const res = canCreateProduct({
    auth: ADMIN_AUTH,
    productId: 'TEST_ADMIN',
    data: { ...VALID_TEST_ADMIN_DOC, updatedAt: '2026-12-22T00:00:00Z' },
  });
  assert.equal(res.allowed, false);
});

test('7. Extra field, id mismatch, missing required field, or wrong enum case cause DENY', () => {
  assert.equal(
    canCreateProduct({
      auth: ADMIN_AUTH,
      productId: 'TEST_ADMIN',
      data: { ...VALID_TEST_ADMIN_DOC, price: 29000 },
    }).allowed,
    false
  );
  assert.equal(
    canCreateProduct({
      auth: ADMIN_AUTH,
      productId: 'TEST_ADMIN',
      data: { ...VALID_TEST_ADMIN_DOC, id: 'test_admin' },
    }).allowed,
    false
  );
  const missingTheme = { ...VALID_TEST_ADMIN_DOC };
  delete missingTheme.defaultTheme;
  assert.equal(
    canCreateProduct({ auth: ADMIN_AUTH, productId: 'TEST_ADMIN', data: missingTheme }).allowed,
    false
  );
  assert.equal(
    canCreateProduct({
      auth: ADMIN_AUTH,
      productId: 'TEST_ADMIN',
      data: { ...VALID_TEST_ADMIN_DOC, category: 'berhitung' },
    }).allowed,
    false
  );
});

test('8. Non-admin is DENIED unless UID exists in /admins/{uid} with email_verified true', () => {
  const customerAuth = { uid: 'cust-1', token: { email: 'pembeli@example.com', email_verified: true } };
  assert.equal(
    canCreateProduct({ auth: customerAuth, productId: 'TEST_ADMIN', data: VALID_TEST_ADMIN_DOC }).allowed,
    false
  );
  assert.equal(
    canCreateProduct({
      auth: customerAuth,
      productId: 'TEST_ADMIN',
      data: VALID_TEST_ADMIN_DOC,
      adminDocs: new Set(['cust-1']),
    }).allowed,
    true
  );
});

test('9. String-type guard on email prevents runtime error in isAdmin() and /users create', () => {
  assert.equal(isAdminGuardsEmailType, true, 'isAdmin() must guard email with `is string` before .lower()');
  assert.equal(
    usersCreateGuardsEmailType,
    true,
    '/users create must guard email with `is string` before .lower()'
  );
  // Admin listed in /admins/{uid} still succeeds even when token email is null
  const adminWithNullEmail = canCreateProduct({
    auth: { uid: 'admin-with-doc', token: { email: null, email_verified: true } },
    productId: 'TEST_ADMIN',
    data: VALID_TEST_ADMIN_DOC,
    adminDocs: new Set(['admin-with-doc']),
  });
  assert.deepEqual(adminWithNullEmail, { allowed: true, error: null });
  // Non-admin with null email is cleanly denied without throwing
  const nonAdminWithNullEmail = canCreateProduct({
    auth: { uid: 'cust-null', token: { email: null, email_verified: true } },
    productId: 'TEST_ADMIN',
    data: VALID_TEST_ADMIN_DOC,
  });
  assert.deepEqual(nonAdminWithNullEmail, { allowed: false, error: null });
});

test('10. isValidId(request.auth.uid) guard prevents invalid exists(/admins/{uid}) path error', () => {
  assert.equal(isAdminGuardsUidPath, true, 'isAdmin() must guard exists() with isValidId(request.auth.uid)');
  const res = canCreateProduct({
    auth: { uid: '', token: { email: 'other@example.com', email_verified: true } },
    productId: 'TEST_ADMIN',
    data: VALID_TEST_ADMIN_DOC,
  });
  assert.deepEqual(res, { allowed: false, error: null });
});
