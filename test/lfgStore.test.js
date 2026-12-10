'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { createEmptyStore, createPost, joinPost, leavePost, closePost } = require('../utils/lfgStore');

describe('lfgStore', () => {
  it('creates a post with host as first member', () => {
    const store = createEmptyStore();
    const post = createPost(store, {
      id: 'p1',
      channelId: 'c',
      messageId: 'm',
      guildId: 'g',
      hostId: 'host',
      game: 'Apex',
      slots: 3,
    });
    assert.deepEqual(post.members, ['host']);
  });

  it('joins until full then auto-closes', () => {
    const store = createEmptyStore();
    createPost(store, {
      id: 'p1',
      channelId: 'c',
      messageId: 'm',
      guildId: 'g',
      hostId: 'host',
      game: 'Apex',
      slots: 2,
    });
    const r = joinPost(store, 'p1', 'u2');
    assert.equal(r.ok, true);
    assert.equal(r.post.open, false);
    assert.equal(joinPost(store, 'p1', 'u3').ok, false);
  });

  it('prevents host from leaving', () => {
    const store = createEmptyStore();
    createPost(store, {
      id: 'p1',
      channelId: 'c',
      messageId: 'm',
      guildId: 'g',
      hostId: 'host',
      game: 'Apex',
      slots: 4,
    });
    assert.equal(leavePost(store, 'p1', 'host').ok, false);
    closePost(store, 'p1');
    assert.equal(store.posts.p1.open, false);
  });
});
