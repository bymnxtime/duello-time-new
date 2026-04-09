const express = require('express');
const router = express.Router();
const aiService = require('../utils/aiService');

router.get('/', async (req, res) => {
    const { category, difficulty } = req.query;

    res.json({
        success: true,
        data: {
            questions: [],
            message: 'Sorular AI tarafından üretilecek'
        }
    });
});

router.post('/', async (req, res) => {
    const { question_text, options, category, use_ai } = req.body;

    if (use_ai) {
        const aiOptions = await aiService.generateOptionsForQuestion(question_text);
        return res.json({
            success: true,
            data: { question_text, ai_generated_options: aiOptions }
        });
    }

    res.json({
        success: true,
        message: 'Soru oluşturuldu'
    });
});

router.get('/personal/:user_id', async (req, res) => {
    const user = { id: req.params.user_id, interests: ['Spor', 'Müzik'] };
    const suggestions = await aiService.suggestPersonalQuestions(user, 10);

    res.json({
        success: true,
        data: { suggestions, ai_generated: true }
    });
});

module.exports = router;
