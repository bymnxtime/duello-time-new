const express = require('express');
const router = express.Router();

router.get('/profile/:id', async (req, res) => {
    const mockUser = {
        id: req.params.id,
        username: 'DemoUser',
        full_name: 'Demo User',
        bio: 'Duello Time oyuncusu',
        level: 12,
        xp: 14400,
        total_points: 845,
        wins: 25,
        losses: 8,
        interests: ['Müzik', 'Spor', 'Sinema']
    };

    res.json({ success: true, data: mockUser });
});

router.put('/profile/:id', async (req, res) => {
    res.json({ success: true, message: 'Profil güncellendi' });
});

router.get('/friends', async (req, res) => {
    const mockFriends = [
        { id: 1, username: 'user1', online: true },
        { id: 2, username: 'user2', online: false }
    ];

    res.json({ success: true, data: mockFriends });
});

module.exports = router;
