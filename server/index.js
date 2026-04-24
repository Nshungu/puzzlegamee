const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Schema
const scoreSchema = new mongoose.Schema({
  name: String,
  moves: Number,
  seconds: Number,
  difficulty: String,
  date: { type: Date, default: Date.now }
});

const Score = mongoose.model('Score', scoreSchema);

// GET Leaderboard
app.get('/api/scores', async (req, res) => {
  const { difficulty } = req.query;
  const scores = await Score.find({ difficulty })
    .sort({ seconds: 1, moves: 1 }) // Lower is better
    .limit(10);
  res.json(scores);
});

// POST New Score
app.post('/api/scores', async (req, res) => {
  const newScore = new Score(req.body);
  await newScore.save();
  res.status(201).send('Score saved');
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});