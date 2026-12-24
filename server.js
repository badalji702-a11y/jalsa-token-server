const express = require('express');
const cors = require('cors');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
app.use(cors());

const PORT = process.env.PORT || 3000;
const LIVEKIT_URL = process.env.LIVEKIT_URL;
const API_KEY = process.env.LIVEKIT_API_KEY;
const API_SECRET = process.env.LIVEKIT_API_SECRET;

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'jalsa-livekit-token' });
});

app.get('/token', async (req, res) => {
  try {
    const room = req.query.room;
    const identity = req.query.identity;

    if (!room || !identity) {
      return res.status(400).json({ error: 'room and identity are required' });
    }

    if (!LIVEKIT_URL || !API_KEY || !API_SECRET) {
      return res.status(500).json({ error: 'LiveKit env vars missing' });
    }

    const at = new AccessToken(API_KEY, API_SECRET, { identity });
    at.addGrant({
      roomJoin: true,
      room,
      canPublish: true,
      canSubscribe: true,
    });

    const token = await at.toJwt();
    res.json({ token, wsUrl: LIVEKIT_URL });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create token' });
  }
});

app.listen(PORT, () => {
  console.log(`Token server running on port ${PORT}`);
});
