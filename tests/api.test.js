const assert = require('node:assert/strict');
const { afterEach, beforeEach, test } = require('node:test');
const { createApp } = require('../app');

let server;
let baseUrl;

beforeEach(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('GET /api/activities returns the available activities', async () => {
  const response = await fetch(`${baseUrl}/api/activities`);
  const activities = await response.json();

  assert.equal(response.status, 200);
  assert.ok(activities['Chess Club']);
  assert.deepEqual(activities['Chess Club'].participants, [
    'michael@mergington.edu',
    'daniel@mergington.edu',
  ]);
});

test('POST signup adds a student to an activity', async () => {
  const response = await fetch(
    `${baseUrl}/api/activities/${encodeURIComponent('Chess Club')}/signup`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'student@mergington.edu' }),
    },
  );
  const result = await response.json();

  assert.equal(response.status, 200);
  assert.equal(result.message, 'Signed up student@mergington.edu for Chess Club');

  const activitiesResponse = await fetch(`${baseUrl}/api/activities`);
  const activities = await activitiesResponse.json();
  assert.ok(activities['Chess Club'].participants.includes('student@mergington.edu'));
});

test('POST signup accepts the original query-string email format', async () => {
  const response = await fetch(
    `${baseUrl}/api/activities/${encodeURIComponent('Gym Class')}/signup?email=student%40mergington.edu`,
    { method: 'POST' },
  );

  assert.equal(response.status, 200);
});

test('POST signup returns 404 for an unknown activity', async () => {
  const response = await fetch(`${baseUrl}/api/activities/Unknown/signup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'student@mergington.edu' }),
  });

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'Activity not found' });
});

test('POST signup validates the email', async () => {
  const response = await fetch(
    `${baseUrl}/api/activities/${encodeURIComponent('Chess Club')}/signup`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    },
  );

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'A valid email is required' });
});

test('POST signup rejects a duplicate registration', async () => {
  const response = await fetch(
    `${baseUrl}/api/activities/${encodeURIComponent('Chess Club')}/signup`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'michael@mergington.edu' }),
    },
  );

  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { error: 'Student is already signed up' });
});

test('unknown routes return a JSON 404 response', async () => {
  const response = await fetch(`${baseUrl}/missing`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'Not found' });
});
