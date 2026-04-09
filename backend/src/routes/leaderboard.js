const express = require('express');
const router = express.Router();

router.get('/', async (req, res) => {
    const { period = 'weekly', limit = 50 } = req.query;

    const mockLeaderboard = Array.from({ length: limit }, (_, i) => ({
        rank: i + 1,
        user_id: i + 1,
        username: `user${i + 1}`,
        points: Math.floor(Math.random() * 3000) + 100,
        level: Math.floor(Math.random() * 20) + 1,
        wins: Math.floor(Math.random() * 100) + 10
    })).sort((a, b) => b.points - a.points);

    res.json({
        success: true,
        data: {
            period,
            leaderboard: mockLeaderboard
        }
    });
});

router.get('/user/:id', async (req, res) => {
    res.json({
        success: true,
        data: {
            user_id: req.params.id,
            rank: 12,
            points: 845,
            percentile: 85
        }
    });
});

module.exports = router;
