/**
 * AI Routes
 * Yapay zeka destekli özellikler için endpoint'ler
 */

const express = require('express');
const router = express.Router();
const aiService = require('../utils/aiService');

/**
 * @route   POST /api/ai/generate-question
 * @desc    AI ile soru üret
 * @access  Private
 */
router.post('/generate-question', async (req, res) => {
    try {
        const { userProfile, options } = req.body;

        const question = await aiService.generateQuestion(userProfile, options);

        res.json({
            success: true,
            data: question
        });
    } catch (error) {
        console.error('Error generating question:', error);
        res.status(500).json({
            success: false,
            message: 'Soru üretilirken hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/ai/generate-duel-questions
 * @desc    Düello için AI ile sorular üret
 * @access  Private
 */
router.post('/generate-duel-questions', async (req, res) => {
    try {
        const { player1, player2, count, difficulty } = req.body;

        const questions = await aiService.generateDuelQuestions(
            player1,
            player2,
            count || 10,
            difficulty || 'medium'
        );

        res.json({
            success: true,
            data: {
                questions,
                count: questions.length,
                aiGenerated: true
            }
        });
    } catch (error) {
        console.error('Error generating duel questions:', error);
        res.status(500).json({
            success: false,
            message: 'Düello soruları üretilirken hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/ai/suggest-personal-questions
 * @desc    Kullanıcı için kişisel soru önerileri
 * @access  Private
 */
router.post('/suggest-personal-questions', async (req, res) => {
    try {
        const { user, count } = req.body;

        const suggestions = await aiService.suggestPersonalQuestions(user, count || 10);

        res.json({
            success: true,
            data: {
                suggestions,
                count: suggestions.length
            }
        });
    } catch (error) {
        console.error('Error suggesting questions:', error);
        res.status(500).json({
            success: false,
            message: 'Soru önerileri üretilirken hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/ai/generate-options
 * @desc    Soru için şık önerileri
 * @access  Private
 */
router.post('/generate-options', async (req, res) => {
    try {
        const { questionText, optionCount } = req.body;

        if (!questionText) {
            return res.status(400).json({
                success: false,
                message: 'Soru metni gerekli'
            });
        }

        const options = await aiService.generateOptionsForQuestion(
            questionText,
            optionCount || 4
        );

        res.json({
            success: true,
            data: {
                options,
                aiGenerated: true
            }
        });
    } catch (error) {
        console.error('Error generating options:', error);
        res.status(500).json({
            success: false,
            message: 'Şıklar üretilirken hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/ai/analyze-performance
 * @desc    Oyuncu performans analizi
 * @access  Private
 */
router.post('/analyze-performance', async (req, res) => {
    try {
        const { player, recentDuels } = req.body;

        const analysis = await aiService.analyzePlayerPerformance(player, recentDuels);

        res.json({
            success: true,
            data: analysis
        });
    } catch (error) {
        console.error('Error analyzing performance:', error);
        res.status(500).json({
            success: false,
            message: 'Performans analizi yapılırken hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/ai/moderate-content
 * @desc    İçerik moderasyonu
 * @access  Private
 */
router.post('/moderate-content', async (req, res) => {
    try {
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'İçerik gerekli'
            });
        }

        const moderation = await aiService.moderateContent(content);

        res.json({
            success: true,
            data: moderation
        });
    } catch (error) {
        console.error('Error moderating content:', error);
        res.status(500).json({
            success: false,
            message: 'İçerik moderasyonu yapılırken hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/ai/adapt-difficulty
 * @desc    Adaptif zorluk seviyesi belirleme
 * @access  Private
 */
router.post('/adapt-difficulty', async (req, res) => {
    try {
        const { player, recentPerformance } = req.body;

        const difficulty = await aiService.adaptDifficultyLevel(player, recentPerformance);

        res.json({
            success: true,
            data: {
                recommendedDifficulty: difficulty,
                aiProcessed: true
            }
        });
    } catch (error) {
        console.error('Error adapting difficulty:', error);
        res.status(500).json({
            success: false,
            message: 'Zorluk seviyesi belirlenirken hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/ai/status
 * @desc    AI servis durumu
 * @access  Public
 */
router.get('/status', (req, res) => {
    res.json({
        success: true,
        data: {
            status: 'active',
            aiEnabled: true,
            features: [
                'Otomatik soru üretimi',
                'Kişiselleştirilmiş içerik',
                'Performans analizi',
                'Adaptif zorluk',
                'İçerik moderasyonu',
                'Akıllı eşleştirme',
                'Anahtar kelime bazlı sorular',
                'Otomatik şık ve cevap üretimi',
                'Anket soruları'
            ],
            version: '2.0.0'
        }
    });
});

/**
 * @route   POST /api/ai/generate-by-keyword
 * @desc    Anahtar kelimeye göre sorular üret (Düello Ring için)
 * @access  Private
 */
router.post('/generate-by-keyword', async (req, res) => {
    try {
        const { keyword, count, difficulty } = req.body;

        if (!keyword) {
            return res.status(400).json({
                success: false,
                message: 'Anahtar kelime gerekli'
            });
        }

        const questions = await aiService.generateQuestionsByKeyword(
            keyword,
            count || 10,
            difficulty || 'medium'
        );

        res.json({
            success: true,
            data: {
                keyword,
                questions,
                count: questions.length,
                aiGenerated: true
            }
        });
    } catch (error) {
        console.error('Error generating keyword questions:', error);
        res.status(500).json({
            success: false,
            message: 'Sorular üretilirken hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/ai/generate-survey
 * @desc    Anket soruları üret (Duello Date için)
 * @access  Private
 */
router.post('/generate-survey', async (req, res) => {
    try {
        const { interests, count } = req.body;

        const questions = await aiService.generateSurveyQuestions(
            interests || [],
            count || 10
        );

        res.json({
            success: true,
            data: {
                questions,
                count: questions.length,
                aiGenerated: true
            }
        });
    } catch (error) {
        console.error('Error generating survey:', error);
        res.status(500).json({
            success: false,
            message: 'Anket soruları üretilirken hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/ai/auto-options
 * @desc    Soru için otomatik şık ve cevap üret
 * @access  Private
 */
router.post('/auto-options', async (req, res) => {
    try {
        const { questionText, optionCount } = req.body;

        if (!questionText) {
            return res.status(400).json({
                success: false,
                message: 'Soru metni gerekli'
            });
        }

        const result = await aiService.autoGenerateOptionsAndAnswer(
            questionText,
            optionCount || 4
        );

        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('Error auto-generating options:', error);
        res.status(500).json({
            success: false,
            message: 'Şıklar üretilirken hata oluştu',
            error: error.message
        });
    }
});

module.exports = router;
