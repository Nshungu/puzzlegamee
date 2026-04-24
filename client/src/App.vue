<template>
  <div class="game-container">
    <h1>Vue Puzzle Master</h1>

    <div class="controls">
      <button @click="changeDifficulty(3, 'Easy')">Easy</button>
      <button @click="changeDifficulty(4, 'Medium')">Medium</button>
      <button @click="changeDifficulty(5, 'Hard')">Hard</button>
    </div>

    <div class="grid" :style="{ '--grid-size': size }">
      <div 
        v-for="(tile, index) in tiles" 
        :key="tile"
        :class="['tile', { 'empty': tile === 0 }]"
        @click="moveTile(index)"
      >
        {{ tile !== 0 ? tile : '' }}
      </div>
    </div>

    <div class="stats">
      <span>Moves: <strong>{{ moves }}</strong></span>
      <span>Time: <strong>{{ timer }}s</strong></span>
    </div>

    <div v-if="gameWon" class="modal">
      <div class="modal-content">
        <h2>🎉 You Won!</h2>
        <p>Time: {{ timer }}s | Moves: {{ moves }}</p>
        <input v-model="playerName" placeholder="Enter your name" />
        <button @click="submitScore" :disabled="!playerName">Submit Score</button>
      </div>
    </div>

    <hr />

    <div class="leaderboard">
      <h2>🏆 Global Leaderboard ({{ store.difficulty }})</h2>
      <button @click="fetchLeaderboard" class="refresh-btn">🔄 Refresh</button>
      <table>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Name</th>
            <th>Moves</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(entry, index) in leaderboard" :key="entry._id">
            <td>{{ index + 1 }}</td>
            <td>{{ entry.name }}</td>
            <td>{{ entry.moves }}</td>
            <td>{{ entry.seconds }}s</td>
          </tr>
          <tr v-if="leaderboard.length === 0">
            <td colspan="4">No scores yet. Be the first!</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useGameStore } from './stores/gameStore';
import axios from 'axios';

const store = useGameStore();
const size = ref(3);
const tiles = ref([]);
const moves = ref(0);
const timer = ref(0);
const gameWon = ref(false);
const playerName = ref('');
const leaderboard = ref([]);
let interval = null;

// Replace with your actual Render/Vercel backend URL later
const API_URL = 'http://localhost:5000/api/scores';

const fetchLeaderboard = async () => {
  try {
    const response = await axios.get(`${API_URL}/${store.difficulty}`);
    leaderboard.value = response.data;
  } catch (err) {
    console.error("Error fetching scores:", err);
  }
};

const changeDifficulty = (newSize, label) => {
  size.value = newSize;
  store.difficulty = label;
  resetGame();
  fetchLeaderboard();
};

const resetGame = () => {
  moves.value = 0;
  timer.value = 0;
  gameWon.value = false;
  const total = size.value * size.value;
  // Initialize solved state
  tiles.value = Array.from({ length: total }, (_, i) => (i === total - 1 ? 0 : i + 1));
  shuffle();
  
  if (interval) clearInterval(interval);
  interval = setInterval(() => {
    if (!gameWon.value) timer.value++;
  }, 1000);
};

const shuffle = () => {
  tiles.value.sort(() => Math.random() - 0.5);
};

const moveTile = (index) => {
  if (gameWon.value) return;
  const emptyIndex = tiles.value.indexOf(0);
  if (isAdjacent(index, emptyIndex)) {
    [tiles.value[index], tiles.value[emptyIndex]] = [tiles.value[emptyIndex], tiles.value[index]];
    moves.value++;
    checkWin();
  }
};

const isAdjacent = (idx1, idx2) => {
  const r1 = Math.floor(idx1 / size.value), c1 = idx1 % size.value;
  const r2 = Math.floor(idx2 / size.value), c2 = idx2 % size.value;
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
};

const checkWin = () => {
  const winState = Array.from({ length: size.value ** 2 }, (_, i) => (i === size.value ** 2 - 1 ? 0 : i + 1));
  if (tiles.value.every((val, i) => val === winState[i])) {
    gameWon.value = true;
    clearInterval(interval);
  }
};

const submitScore = async () => {
  try {
    await axios.post(API_URL, {
      name: playerName.value,
      moves: moves.value,
      seconds: timer.value,
      difficulty: store.difficulty
    });
    playerName.value = '';
    gameWon.value = false;
    fetchLeaderboard(); // Refresh list
  } catch (err) {
    alert("Error saving score!");
  }
};

onMounted(() => {
  resetGame();
  fetchLeaderboard();
});
</script>

<style scoped>
.game-container { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; display: flex; flex-direction: column; align-items: center; padding: 20px; color: #333; }
.grid { display: grid; grid-template-columns: repeat(var(--grid-size), 70px); gap: 8px; background: #35495e; padding: 10px; border-radius: 8px; margin: 20px 0; }
.tile { width: 70px; height: 70px; background: #42b883; color: white; display: flex; justify-content: center; align-items: center; font-size: 1.2rem; font-weight: bold; border-radius: 4px; cursor: pointer; transition: 0.2s; }
.tile.empty { background: transparent; cursor: default; }
.stats { margin-bottom: 20px; font-size: 1.1rem; }
.stats span { margin: 0 15px; }

/* Leaderboard Styles */
.leaderboard { width: 100%; max-width: 500px; margin-top: 30px; }
table { width: 100%; border-collapse: collapse; margin-top: 10px; }
th, td { border-bottom: 1px solid #ddd; padding: 10px; text-align: center; }
th { background: #f4f4f4; }
.refresh-btn { font-size: 0.8rem; padding: 5px 10px; margin-bottom: 10px; }

/* Modal Styles */
.modal { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); display: flex; justify-content: center; align-items: center; }
.modal-content { background: white; padding: 30px; border-radius: 12px; text-align: center; }
input { padding: 10px; margin: 10px 0; width: 80%; border: 1px solid #ddd; border-radius: 4px; }
button { background: #42b883; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; font-weight: bold; }
button:disabled { background: #ccc; }
</style>