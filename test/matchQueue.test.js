'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { createQueue, enqueue, dequeue, tryMatch, queueSize } = require('../utils/matchQueue');

describe('matchQueue', () => {
  it('enqueues and reports position', () => {
    const q = createQueue({ game: 'valorant', partySize: 5 });
    assert.equal(enqueue(q, { userId: 'u1' }).position, 1);
    assert.equal(enqueue(q, { userId: 'u1' }).ok, false);
    assert.equal(queueSize(q), 1);
  });

  it('matches when party size is reached', () => {
    const q = createQueue({ game: 'ow2', partySize: 3 });
    enqueue(q, { userId: 'a' });
    enqueue(q, { userId: 'b' });
    assert.equal(tryMatch(q), null);
    enqueue(q, { userId: 'c' });
    const match = tryMatch(q);
    assert.ok(match);
    assert.equal(match.members.length, 3);
    assert.equal(queueSize(q), 0);
  });

  it('role-aware matching waits for required roles', () => {
    const q = createQueue({ game: 'ow2', partySize: 3, rolesNeeded: ['tank', 'support'] });
    enqueue(q, { userId: 'a', role: 'dps' });
    enqueue(q, { userId: 'b', role: 'dps' });
    enqueue(q, { userId: 'c', role: 'dps' });
    assert.equal(tryMatch(q), null);
    enqueue(q, { userId: 'd', role: 'tank' });
    enqueue(q, { userId: 'e', role: 'support' });
    const match = tryMatch(q);
    assert.ok(match);
    const roles = match.members.map((m) => m.role);
    assert.ok(roles.includes('tank') && roles.includes('support'));
  });

  it('dequeue removes a user', () => {
    const q = createQueue({ game: 'x', partySize: 2 });
    enqueue(q, { userId: 'a' });
    assert.equal(dequeue(q, 'a').ok, true);
    assert.equal(queueSize(q), 0);
  });
});
