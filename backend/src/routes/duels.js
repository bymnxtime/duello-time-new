const express = require('express');
const router = express.Router();
const aiService = require('../utils/aiService');

router.post('/create', async (req, res) => {
    const { challenger_id, opponent_id, mode, use_ai_questions } = req.body;

    if (use_ai_questions) {
        const player1 = { id: challenger_id, level: 12, interests: ['Spor', 'Müzik'] };
        const player2 = { id: opponent_id, level: 10, interests: ['Sinema', 'Spor'] };

        const questions = await aiService.generateDuelQuestions(player1, player2, 10);

        return res.json({
            success: true,
            message: 'Düello oluşturuldu',
            data: {
                duel_id: Date.now(),
                questions,
                ai_generated: true
            }
        });
    }

    res.json({
        success: true,
        message: 'Düello oluşturuldu',
        data: { duel_id: Date.now() }
    });
});

router.get('/:id', async (req, res) => {
    res.json({
        success: true,
        data: {
            id: req.params.id,
            mode: 'duello_ring',
            status: 'active'
        }
    });
});

router.post('/:id/answer', async (req, res) => {
    const { question_id, answer, time_taken } = req.body;

    res.json({
        success: true,
        data: {
            is_correct: true,
            points_earned: 10
        }
    });
});

router.post('/:id/complete', async (req, res) => {
    const { player_score, opponent_score, answers } = req.body;

    const player = { id: 1, level: 12, interests: ['Spor'] };
    const analysis = await aiService.analyzePlayerPerformance(player, answers);

    res.json({
        success: true,
        message: 'Düello tamamlandı',
        data: {
            winner: player_score > opponent_score ? 'player' : 'opponent',
            xp_earned: player_score * 15,
            ai_analysis: analysis
        }
    });
});

module.exports = router;
