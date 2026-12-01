import * as migration_20261130_092028_initial from './20261130_092028_initial';

export const migrations = [
  {
    up: migration_20261130_092028_initial.up,
    down: migration_20261130_092028_initial.down,
    name: '20261130_092028_initial'
  },
];
