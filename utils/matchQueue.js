'use strict';

/**
 * Simple FIFO matchmaking queue with role slots.
 * Pure logic — unit-testable without Discord.
 */

function createQueue({ game, rolesNeeded, partySize }) {
  if (!game) throw new Error('game is required');
  if (!Number.isInteger(partySize) || partySize < 2) {
    throw new RangeError('partySize must be an integer >= 2');
  }
  return {
    game,
    rolesNeeded: rolesNeeded ? [...rolesNeeded] : [],
    partySize,
    waiting: [], // { userId, role? }
  };
}

function enqueue(queue, { userId, role = null }) {
  if (!userId) throw new Error('userId is required');
  if (queue.waiting.some((e) => e.userId === userId)) {
    return { ok: false, reason: 'Already in queue' };
  }
  queue.waiting.push({ userId, role });
  return { ok: true, position: queue.waiting.length };
}

function dequeue(queue, userId) {
  const before = queue.waiting.length;
  queue.waiting = queue.waiting.filter((e) => e.userId !== userId);
  return { ok: queue.waiting.length < before, remaining: queue.waiting.length };
}

/**
 * Try to form a party. If rolesNeeded is non-empty, prefer filling distinct roles.
 * Returns a match { members: [...] } or null.
 */
function tryMatch(queue) {
  if (queue.waiting.length < queue.partySize) return null;

  if (queue.rolesNeeded.length === 0) {
    const members = queue.waiting.splice(0, queue.partySize);
    return { members, game: queue.game };
  }

  // Role-aware: greedily pick one of each needed role, then fill remaining slots.
  const selected = [];
  const used = new Set();
  for (const needed of queue.rolesNeeded) {
    const idx = queue.waiting.findIndex((e, i) => !used.has(i) && e.role === needed);
    if (idx === -1) return null; // cannot fill role yet
    used.add(idx);
    selected.push(queue.waiting[idx]);
  }

  // Fill remaining slots with anyone not yet picked
  for (let i = 0; i < queue.waiting.length && selected.length < queue.partySize; i++) {
    if (used.has(i)) continue;
    used.add(i);
    selected.push(queue.waiting[i]);
  }

  if (selected.length < queue.partySize) return null;

  // Remove selected from waiting (highest index first)
  const indices = [...used].sort((a, b) => b - a);
  for (const i of indices) queue.waiting.splice(i, 1);

  return { members: selected, game: queue.game };
}

function queueSize(queue) {
  return queue.waiting.length;
}

module.exports = {
  createQueue,
  enqueue,
  dequeue,
  tryMatch,
  queueSize,
};
