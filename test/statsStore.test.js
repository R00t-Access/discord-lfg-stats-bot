'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { createEmptyStore, recordGame, getProfile, winRate } = require('../utils/statsStore');

describe('statsStore', () => {
  it('records wins and losses', () => {
    const store = createEmptyStore();
    recordGame(store, 'u1', { game: 'valorant', won: true });
    recordGame(store, 'u1', { game: 'valorant', won: false });
    const profile = getProfile(store, 'u1');
    assert.equal(profile.gamesPlayed, 2);
    assert.equal(profile.wins, 1);
    assert.equal(profile.byGame.valorant.played, 2);
    assert.equal(winRate(profile), 50);
  });

  it('returns null for unknown users', () => {
    assert.equal(getProfile(createEmptyStore(), 'nope'), null);
  });
});
