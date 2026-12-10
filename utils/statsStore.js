'use strict';

const fs = require('fs');
const path = require('path');

function createEmptyStore() {
  return { users: {} };
}

function ensureUser(store, userId) {
  if (!store.users[userId]) {
    store.users[userId] = {
      gamesPlayed: 0,
      wins: 0,
      losses: 0,
      byGame: {},
    };
  }
  return store.users[userId];
}

function recordGame(store, userId, { game, won = false }) {
  const user = ensureUser(store, userId);
  user.gamesPlayed += 1;
  if (won) user.wins += 1;
  else user.losses += 1;

  if (game) {
    if (!user.byGame[game]) user.byGame[game] = { played: 0, wins: 0 };
    user.byGame[game].played += 1;
    if (won) user.byGame[game].wins += 1;
  }
  return { ...user };
}

function getProfile(store, userId) {
  return store.users[userId] ? { ...store.users[userId], byGame: { ...store.users[userId].byGame } } : null;
}

function winRate(profile) {
  if (!profile || profile.gamesPlayed === 0) return 0;
  return Math.round((profile.wins / profile.gamesPlayed) * 1000) / 10;
}

class StatsStore {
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
        if (!this.store.users) this.store = createEmptyStore();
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

  record(userId, meta) {
    const profile = recordGame(this.store, userId, meta);
    this.save();
    return profile;
  }

  get(userId) {
    return getProfile(this.store, userId);
  }
}

module.exports = {
  StatsStore,
  createEmptyStore,
  recordGame,
  getProfile,
  winRate,
  ensureUser,
};
