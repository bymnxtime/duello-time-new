const express = require('express');
const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Kullanıcı kaydı
 * @access  Public
 */
router.post('/register', async (req, res) => {
    try {
        const { username, email, password, full_name } = req.body;

        // Validation
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Tüm alanlar gereklidir'
            });
        }

        // Mock response - gerçek uygulamada DB'ye kayıt yapılır
        const user = {
            id: Date.now(),
            username,
            email,
            full_name,
            level: 1,
            xp: 0,
            total_points: 0,
            created_at: new Date().toISOString()
        };

        const token = 'mock_jwt_token_' + Date.now();

        res.status(201).json({
            success: true,
            message: 'Kayıt başarılı',
            data: {
                user,
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Kayıt sırasında hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/auth/login
 * @desc    Kullanıcı girişi
 * @access  Public
 */
router.post('/login', async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email/kullanıcı adı ve şifre gereklidir'
            });
        }

        // Mock response
        const user = {
            id: 1,
            username: 'DemoUser',
            email: 'demo@duellotime.com',
            full_name: 'Demo User',
            level: 12,
            xp: 14400,
            total_points: 845,
            wins: 25,
            losses: 8
        };

        const token = 'mock_jwt_token_' + Date.now();

        res.json({
            success: true,
            message: 'Giriş başarılı',
            data: {
                user,
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Giriş sırasında hata oluştu',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Kullanıcı çıkışı
 * @access  Private
 */
router.post('/logout', async (req, res) => {
    res.json({
        success: true,
        message: 'Çıkış başarılı'
    });
});

/**
 * @route   GET /api/auth/verify
 * @desc    Token doğrulama
 * @access  Private
 */
router.get('/verify', async (req, res) => {
    res.json({
        success: true,
        message: 'Token geçerli'
    });
});

module.exports = router;
