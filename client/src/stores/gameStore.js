import { defineStore } from 'pinia'

export const useGameStore = defineStore('game', {
  // 1. STATE: Think of this as 'data' or 'variables'
  state: () => ({
    playerName: '',
    difficulty: 'Easy',
    moves: 0,
    timer: 0
  }),

  // 2. ACTIONS: Think of these as 'methods' or 'functions' to change the state
  actions: {
    updatePlayer(newName) {
      this.playerName = newName;
    },
    resetGame() {
      this.moves = 0;
      this.timer = 0;
    }
  }
})