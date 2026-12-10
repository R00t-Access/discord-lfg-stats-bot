'use strict';

const fs = require('fs');
const path = require('path');

function createEmptyStore() {
  return { posts: {} };
}

function createPost(store, {
  id,
  channelId,
  messageId,
  guildId,
  hostId,
  game,
  role,
  slots,
  members = [],
  open = true,
}) {
  const post = {
    id,
    channelId,
    messageId,
    guildId,
    hostId,
    game,
    role: role || null,
    slots,
    members: members.length ? [...members] : [hostId],
    open,
  };
  store.posts[id] = post;
  return post;
}

function joinPost(store, postId, userId) {
  const post = store.posts[postId];
  if (!post || !post.open) return { ok: false, reason: 'LFG is closed' };
  if (post.members.includes(userId)) return { ok: false, reason: 'Already joined' };
  if (post.members.length >= post.slots) return { ok: false, reason: 'Party is full' };
  post.members.push(userId);
  if (post.members.length >= post.slots) post.open = false;
  return { ok: true, post };
}

function leavePost(store, postId, userId) {
  const post = store.posts[postId];
  if (!post || !post.open) return { ok: false, reason: 'LFG is closed' };
  if (userId === post.hostId) return { ok: false, reason: 'Host cannot leave; close the LFG instead' };
  const before = post.members.length;
  post.members = post.members.filter((id) => id !== userId);
  return { ok: post.members.length < before, post };
}

function closePost(store, postId) {
  const post = store.posts[postId];
  if (!post) return null;
  post.open = false;
  return post;
}

class LfgStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.store = createEmptyStore();
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        this.store = JSON.parse(raw);
        if (!this.store.posts) this.store = createEmptyStore();
      }
    } catch {
      this.store = createEmptyStore();
    }
  }

  save() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(this.store, null, 2), 'utf8');
  }

  create(meta) {
    const post = createPost(this.store, meta);
    this.save();
    return post;
  }

  join(id, userId) {
    const result = joinPost(this.store, id, userId);
    if (result.ok) this.save();
    return result;
  }

  leave(id, userId) {
    const result = leavePost(this.store, id, userId);
    if (result.ok) this.save();
    return result;
  }

  close(id) {
    const post = closePost(this.store, id);
    if (post) this.save();
    return post;
  }

  get(id) {
    return this.store.posts[id] || null;
  }
}

module.exports = {
  LfgStore,
  createEmptyStore,
  createPost,
  joinPost,
  leavePost,
  closePost,
};
