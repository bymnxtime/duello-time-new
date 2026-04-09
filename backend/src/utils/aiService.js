/**
 * AI Service for Duello Time
 *
 * Bu servis, uygulamanın en önemli özelliği olan yapay zeka desteğini sağlar:
 * - Soru üretimi (kullanıcı profili ve ilgi alanlarına göre)
 * - Şık önerileri
 * - Oyuncu analizi ve önerileri
 * - Zorluk seviyesi adaptasyonu
 * - İçerik moderasyonu
 */

// Not: Gerçek uygulamada OpenAI API, Claude API veya benzeri bir AI servisi kullanılmalıdır
// Bu örnekte AI mantığını simüle ediyoruz

class AIService {
    constructor() {
        this.initialized = false;
        this.categories = [
            'Genel Kültür', 'Spor', 'Müzik', 'Sinema', 'Teknoloji',
            'Bilim', 'Tarih', 'Sanat', 'Edebiyat', 'Coğrafya'
        ];
    }

    /**
     * AI servisini başlat
     */
    async initialize() {
        // Gerçek uygulamada API bağlantısı yapılır
        console.log('🤖 AI Service initializing...');
        this.initialized = true;
        console.log('✅ AI Service initialized successfully');
    }

    /**
     * Kullanıcı profili ve ilgi alanlarına göre soru üret
     * @param {Object} userProfile - Kullanıcı profili
     * @param {Object} options - Soru üretim seçenekleri
     * @returns {Promise<Object>} Üretilen soru
     */
    async generateQuestion(userProfile, options = {}) {
        const {
            category = null,
            difficulty = 'medium',
            avoidTopics = [],
            personalQuestionFor = null,
            autoGenerateOptions = true  // YENİ: Otomatik şık üret
        } = options;

        // AI prompt oluştur
        const prompt = this._buildQuestionPrompt(userProfile, options);

        // Gerçek uygulamada AI API'sine istek atılır
        // const aiResponse = await this.callAIAPI(prompt);

        // Simülasyon için örnek soru döndür
        const question = this._generateMockQuestion(category, difficulty, personalQuestionFor);

        return {
            ...question,
            aiGenerated: true,
            generatedAt: new Date().toISOString(),
            metadata: {
                userLevel: userProfile?.level || 1,
                userInterests: userProfile?.interests || [],
                difficulty: difficulty
            }
        };
    }

    /**
     * YENI: Anahtar kelimeye göre sorular üret (Düello Ring için)
     * @param {string} keyword - Anahtar kelime
     * @param {number} count - Soru sayısı
     * @param {string} difficulty - Zorluk seviyesi
     * @returns {Promise<Array>} Sorular
     */
    async generateQuestionsByKeyword(keyword, count = 10, difficulty = 'medium') {
        const questions = [];

        for (let i = 0; i < count; i++) {
            const question = await this._generateKeywordQuestion(keyword, difficulty);
            questions.push(question);
        }

        return questions;
    }

    /**
     * YENI: Kişisel anket soruları üret (Duello Date için)
     * @param {array} interests - Kullanıcı ilgi alanları
     * @param {number} count - Soru sayısı
     * @returns {Promise<Array>} Anket soruları
     */
    async generateSurveyQuestions(interests = [], count = 10) {
        const questions = [];
        const templates = this._getSurveyTemplates();

        for (let i = 0; i < count; i++) {
            const template = templates[i % templates.length];
            const question = {
                id: `survey_${i + 1}`,
                text: template.text,
                options: template.options,
                category: 'lifestyle',
                aiGenerated: true
            };
            questions.push(question);
        }

        return questions;
    }

    /**
     * YENI: Otomatik şık ve doğru cevap üret
     * @param {string} questionText - Soru metni
     * @param {number} optionCount - Şık sayısı
     * @returns {Promise<Object>} Şıklar ve doğru cevap
     */
    async autoGenerateOptionsAndAnswer(questionText, optionCount = 4) {
        // Gerçek uygulamada AI API kullanılır
        // const response = await this.callAIAPI(`Generate ${optionCount} options with correct answer for: ${questionText}`);

        // Demo için akıllı şık üretimi
        const generated = this._smartGenerateOptions(questionText, optionCount);

        return {
            options: generated.options,
            correctIndex: generated.correctIndex,
            explanation: generated.explanation,
            aiGenerated: true,
            confidence: 0.95
        };
    }

    /**
     * Toplu soru üret (düello için)
     * @param {Object} player1 - Birinci oyuncu
     * @param {Object} player2 - İkinci oyuncu
     * @param {Number} count - Soru sayısı
     * @param {String} difficulty - Zorluk seviyesi
     * @returns {Promise<Array>} Sorular dizisi
     */
    async generateDuelQuestions(player1, player2, count = 10, difficulty = 'medium') {
        const questions = [];

        // Her iki oyuncunun ortak ilgi alanlarını bul
        const commonInterests = this._findCommonInterests(player1.interests, player2.interests);

        // Dengeli kategori dağılımı oluştur
        const categoryDistribution = this._createCategoryDistribution(commonInterests, count);

        for (let i = 0; i < count; i++) {
            const category = categoryDistribution[i];
            const question = await this.generateQuestion(player1, {
                category,
                difficulty: this._adaptDifficulty(difficulty, i, count)
            });

            questions.push(question);
        }

        return questions;
    }

    /**
     * Kullanıcı için kişisel soru önerileri üret
     * @param {Object} user - Kullanıcı
     * @param {Number} count - Öneri sayısı
     * @returns {Promise<Array>} Soru önerileri
     */
    async suggestPersonalQuestions(user, count = 10) {
        const suggestions = [];

        const questionTemplates = [
            { text: 'En sevdiğin {category} nedir?', categories: ['renk', 'yemek', 'film', 'müzik türü', 'mevsim'] },
            { text: '{category} mi yoksa {option2} mi?', categories: ['Kahve', 'Sabah', 'Deniz', 'Kedi', 'Film'] },
            { text: 'Tatilde nereyi tercih edersin?', options: ['Deniz', 'Dağ', 'Şehir turu', 'Ev'] },
            { text: 'Hangi {category}\'yı seversin?', categories: ['spor dalı', 'müzik aleti', 'hobi', 'aktivite'] },
            { text: 'En sevdiğin {category} hangisi?', categories: ['hayvan', 'kitap türü', 'uygulama', 'oyun'] }
        ];

        for (let i = 0; i < Math.min(count, questionTemplates.length * 2); i++) {
            const template = questionTemplates[i % questionTemplates.length];

            const suggestion = {
                id: `suggestion_${i}`,
                questionText: this._fillTemplate(template.text, template),
                suggestedOptions: this._generateOptionsForTemplate(template),
                aiGenerated: true,
                relevance: 0.85 + Math.random() * 0.15,
                reason: 'Bu soru seni tanımak isteyenler için harika bir başlangıç olabilir!'
            };

            suggestions.push(suggestion);
        }

        return suggestions;
    }

    /**
     * Şıklar için AI önerileri
     * @param {String} questionText - Soru metni
     * @param {Number} optionCount - Şık sayısı
     * @returns {Promise<Array>} Şık önerileri
     */
    async generateOptionsForQuestion(questionText, optionCount = 4) {
        // AI ile mantıklı ve çekici şıklar üret
        // Gerçek uygulamada AI API kullanılır

        return this._generateSmartOptions(questionText, optionCount);
    }

    /**
     * Oyuncunun performansını analiz et
     * @param {Object} player - Oyuncu
     * @param {Array} recentDuels - Son düellolar
     * @returns {Promise<Object>} Analiz raporu
     */
    async analyzePlayerPerformance(player, recentDuels) {
        const analysis = {
            overallPerformance: this._calculateOverallPerformance(recentDuels),
            strengths: [],
            weaknesses: [],
            recommendations: [],
            trendAnalysis: {},
            aiInsights: []
        };

        // Kategori bazlı performans analizi
        const categoryPerformance = this._analyzeCategoryPerformance(recentDuels);

        // Güçlü ve zayıf yönleri belirle
        Object.entries(categoryPerformance).forEach(([category, performance]) => {
            if (performance.accuracy > 75) {
                analysis.strengths.push(category);
            } else if (performance.accuracy < 50) {
                analysis.weaknesses.push(category);
            }
        });

        // AI önerileri üret
        analysis.recommendations = this._generateRecommendations(analysis);

        // AI içgörüleri ekle
        analysis.aiInsights = [
            'Son 10 düelloda performansın %15 arttı! Harika gidiyorsun! 🚀',
            'Spor kategorisinde çok başarılısın. Bu alanı kullanarak daha fazla puan kazanabilirsin.',
            'Tarih sorularında biraz zorlanıyorsun. Pratik yapmanı öneririz.',
            `Ortalama ${this._calculateAverageResponseTime(recentDuels)} saniyede cevap veriyorsun. Hızlanırsan daha fazla puan kazanabilirsin!`
        ];

        return analysis;
    }

    /**
     * İçerik moderasyonu (AI destekli)
     * @param {String} content - Kontrol edilecek içerik
     * @returns {Promise<Object>} Moderasyon sonucu
     */
    async moderateContent(content) {
        // Gerçek uygulamada AI moderasyon API'si kullanılır

        const inappropriate = this._checkInappropriateContent(content);

        return {
            isApproved: !inappropriate.found,
            confidence: inappropriate.confidence,
            reasons: inappropriate.reasons,
            suggestions: inappropriate.found ? ['İçeriği düzenle', 'Farklı kelimeler kullan'] : [],
            aiProcessed: true
        };
    }

    /**
     * Adaptif zorluk seviyesi belirle
     * @param {Object} player - Oyuncu
     * @param {Array} recentPerformance - Son performans
     * @returns {String} Önerilen zorluk seviyesi
     */
    async adaptDifficultyLevel(player, recentPerformance) {
        const accuracy = this._calculateAccuracy(recentPerformance);
        const responseTime = this._calculateAverageResponseTime(recentPerformance);

        if (accuracy > 85 && responseTime < 8) {
            return 'hard';
        } else if (accuracy > 65 || responseTime < 12) {
            return 'medium';
        } else {
            return 'easy';
        }
    }

    // ============ Private Helper Methods ============

    _buildQuestionPrompt(userProfile, options) {
        return `
            Generate a trivia question for a user with the following profile:
            - Level: ${userProfile.level}
            - Interests: ${userProfile.interests.join(', ')}
            - Difficulty: ${options.difficulty}
            ${options.category ? `- Category: ${options.category}` : ''}
        `;
    }

    _generateMockQuestion(category, difficulty, personalQuestionFor) {
        const questions = {
            'Genel Kültür': {
                easy: { text: 'Türkiye\'nin başkenti neresidir?', options: ['İstanbul', 'Ankara', 'İzmir', 'Bursa'], correct: 1 },
                medium: { text: 'Hangi gezegen güneş sisteminin en büyüğüdür?', options: ['Mars', 'Jüpiter', 'Satürn', 'Neptün'], correct: 1 },
                hard: { text: 'Rönesans hangi ülkede başlamıştır?', options: ['Fransa', 'İspanya', 'İtalya', 'İngiltere'], correct: 2 }
            },
            'Spor': {
                easy: { text: 'Futbolda bir takımda kaç oyuncu sahada bulunur?', options: ['9', '10', '11', '12'], correct: 2 },
                medium: { text: '2018 FIFA Dünya Kupası\'nı hangi ülke kazandı?', options: ['Brezilya', 'Almanya', 'Fransa', 'Arjantin'], correct: 2 },
                hard: { text: 'Olimpiyat oyunları kaç yılda bir düzenlenir?', options: ['2', '3', '4', '5'], correct: 2 }
            },
            'Müzik': {
                easy: { text: 'Hangi müzik aleti yaylı bir alettir?', options: ['Piyano', 'Gitar', 'Keman', 'Flüt'], correct: 2 },
                medium: { text: 'Beethoven hangi ülkelidir?', options: ['Avusturya', 'Almanya', 'İtalya', 'Fransa'], correct: 1 },
                hard: { text: 'Jazz müziği hangi ülkede ortaya çıkmıştır?', options: ['Fransa', 'İngiltere', 'ABD', 'Brezilya'], correct: 2 }
            }
        };

        const selectedCategory = category || this.categories[Math.floor(Math.random() * this.categories.length)];
        const difficultyLevel = difficulty || 'medium';

        const questionData = questions[selectedCategory]?.[difficultyLevel] || questions['Genel Kültür']['medium'];

        return {
            id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            text: questionData.text,
            options: questionData.options,
            correctIndex: questionData.correct,
            category: selectedCategory,
            difficulty: difficultyLevel,
            personalQuestionFor: personalQuestionFor
        };
    }

    _findCommonInterests(interests1, interests2) {
        if (!interests1 || !interests2) return [];
        return interests1.filter(interest => interests2.includes(interest));
    }

    _createCategoryDistribution(interests, count) {
        const distribution = [];
        const availableCategories = interests.length > 0 ? interests : this.categories;

        for (let i = 0; i < count; i++) {
            distribution.push(availableCategories[i % availableCategories.length]);
        }

        return distribution;
    }

    _adaptDifficulty(baseDifficulty, questionIndex, totalQuestions) {
        // İlk sorular kolay, orta sorular orta, son sorular zor
        if (questionIndex < totalQuestions * 0.3) return 'easy';
        if (questionIndex < totalQuestions * 0.7) return 'medium';
        return 'hard';
    }

    _fillTemplate(template, data) {
        if (data.categories) {
            const category = data.categories[Math.floor(Math.random() * data.categories.length)];
            return template.replace('{category}', category);
        }
        return template;
    }

    _generateOptionsForTemplate(template) {
        const optionSets = {
            'renk': ['Mavi', 'Kırmızı', 'Yeşil', 'Sarı'],
            'yemek': ['Pizza', 'Makarna', 'Burger', 'Sushi'],
            'film': ['Aksiyon', 'Komedi', 'Drama', 'Bilim Kurgu'],
            'default': ['Seçenek 1', 'Seçenek 2', 'Seçenek 3', 'Seçenek 4']
        };

        return template.options || optionSets['default'];
    }

    _generateSmartOptions(questionText, count) {
        // Basit implementasyon - gerçek AI burada devreye girer
        const options = [];
        for (let i = 0; i < count; i++) {
            options.push({
                text: `Seçenek ${i + 1}`,
                isPlausible: true,
                aiGenerated: true
            });
        }
        return options;
    }

    _calculateOverallPerformance(duels) {
        if (!duels || duels.length === 0) return 0;
        const totalCorrect = duels.reduce((sum, duel) => sum + duel.correctAnswers, 0);
        const totalQuestions = duels.reduce((sum, duel) => sum + duel.totalQuestions, 0);
        return (totalCorrect / totalQuestions) * 100;
    }

    _analyzeCategoryPerformance(duels) {
        const performance = {};

        duels.forEach(duel => {
            if (duel.category) {
                if (!performance[duel.category]) {
                    performance[duel.category] = { correct: 0, total: 0 };
                }
                performance[duel.category].correct += duel.isCorrect ? 1 : 0;
                performance[duel.category].total += 1;
            }
        });

        Object.keys(performance).forEach(category => {
            const data = performance[category];
            data.accuracy = (data.correct / data.total) * 100;
        });

        return performance;
    }

    _generateRecommendations(analysis) {
        const recommendations = [];

        if (analysis.weaknesses.length > 0) {
            recommendations.push(`${analysis.weaknesses[0]} kategorisinde pratik yap`);
        }

        if (analysis.strengths.length > 0) {
            recommendations.push(`${analysis.strengths[0]} kategorisinde uzmanlaş`);
        }

        recommendations.push('Her gün en az 3 düello oyna');
        recommendations.push('Farklı zorluk seviyelerini dene');

        return recommendations;
    }

    _calculateAccuracy(performance) {
        if (!performance || performance.length === 0) return 0;
        const correct = performance.filter(p => p.isCorrect).length;
        return (correct / performance.length) * 100;
    }

    _calculateAverageResponseTime(duels) {
        if (!duels || duels.length === 0) return 0;
        const totalTime = duels.reduce((sum, duel) => sum + (duel.responseTime || 10), 0);
        return Math.round(totalTime / duels.length);
    }

    _checkInappropriateContent(content) {
        // Basit kelime kontrolü - gerçek uygulamada AI moderasyon kullanılır
        const inappropriateWords = ['küfür', 'hakaret', 'spam'];
        const lowerContent = content.toLowerCase();

        const found = inappropriateWords.some(word => lowerContent.includes(word));

        return {
            found,
            confidence: found ? 0.95 : 0.05,
            reasons: found ? ['Uygunsuz içerik tespit edildi'] : []
        };
    }

    // ============ YENI Helper Methods ============

    /**
     * Anahtar kelimeye göre soru üret
     */
    _generateKeywordQuestion(keyword, difficulty) {
        const questionBank = {
            'fenerbahçe': [
                { text: 'Fenerbahçe kaç kez Süper Lig şampiyonu oldu?', options: ['19', '20', '28', '15'], correct: 2 },
                { text: 'Fenerbahçe\'nin kurucusu kimdir?', options: ['Ziya Songülen', 'Nuuri Bosut', 'Ali Sami Yen', 'Mustafa Kemal'], correct: 0 }
            ],
            'tarih': [
                { text: 'Osmanlı İmparatorluğu hangi yılda kuruldu?', options: ['1299', '1453', '1071', '1326'], correct: 0 },
                { text: 'İstanbul\'un fethi hangi yılda gerçekleşti?', options: ['1453', '1402', '1444', '1481'], correct: 0 }
            ],
            'siyaset': [
                { text: 'Türkiye Cumhuriyeti\'nin ilk cumhurbaşkanı kimdir?', options: ['Mustafa Kemal Atatürk', 'İsmet İnönü', 'Celal Bayar', 'Cemal Gürsel'], correct: 0 }
            ],
            'default': [
                { text: `${keyword} hakkında ne biliyorsun?`, options: ['Çok', 'Az', 'Orta', 'Hiç'], correct: 0 }
            ]
        };

        const questions = questionBank[keyword.toLowerCase()] || questionBank['default'];
        const selected = questions[Math.floor(Math.random() * questions.length)];

        return {
            id: `keyword_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            text: selected.text,
            options: selected.options,
            correctIndex: selected.correct,
            keyword: keyword,
            difficulty: difficulty,
            aiGenerated: true
        };
    }

    /**
     * Anket şablonları
     */
    _getSurveyTemplates() {
        return [
            {
                text: 'Hafta sonu nasıl geçirmeyi seversin?',
                options: ['Evde dinlenmek', 'Dışarıda eğlenmek', 'Spor yapmak', 'Arkadaşlarla buluşmak']
            },
            {
                text: 'İdeal tatil nasıl olmalı?',
                options: ['Deniz-kum-güneş', 'Kültür turu', 'Macera dolu', 'Sakin ve huzurlu']
            },
            {
                text: 'Müzik zevkin?',
                options: ['Pop', 'Rock', 'Rap/Hip-hop', 'Klasik']
            },
            {
                text: 'Yemek tercihin?',
                options: ['Türk mutfağı', 'Fast food', 'Dünya mutfağı', 'Ev yemekleri']
            },
            {
                text: 'Film türü tercihin?',
                options: ['Aksiyon', 'Komedi', 'Drama', 'Bilim kurgu']
            },
            {
                text: 'Sosyal medya kullanımın?',
                options: ['Çok aktifim', 'Orta düzey', 'Nadiren', 'Kullanmam']
            },
            {
                text: 'Spor yapar mısın?',
                options: ['Düzenli yaparım', 'Ara sıra', 'Nadiren', 'Hiç']
            },
            {
                text: 'Sabah mı akşam mı insanısın?',
                options: ['Sabah insanıyım', 'Akşam insanıyım', 'İkisi de değil', 'Duruma göre']
            },
            {
                text: 'Okumayı sever misin?',
                options: ['Çok severim', 'Bazen', 'Pek sevmem', 'Hiç']
            },
            {
                text: 'İdeal akşam yemeği?',
                options: ['Romantik restoran', 'Ev yemeği', 'Fast food', 'Dışarıda piknik']
            }
        ];
    }

    /**
     * Akıllı şık üretimi
     */
    _smartGenerateOptions(questionText, count) {
        // Soru tipini tespit et
        const lowerQ = questionText.toLowerCase();

        // Sayısal soru mu?
        if (lowerQ.includes('kaç') || lowerQ.includes('hangi yıl')) {
            return this._generateNumericOptions(count);
        }

        // İsim sorusu mu?
        if (lowerQ.includes('kim') || lowerQ.includes('kimdir')) {
            return this._generateNameOptions(count);
        }

        // Yer sorusu mu?
        if (lowerQ.includes('nerede') || lowerQ.includes('neresi')) {
            return this._generateLocationOptions(count);
        }

        // Genel şıklar
        return {
            options: ['Seçenek A', 'Seçenek B', 'Seçenek C', 'Seçenek D'].slice(0, count),
            correctIndex: 0,
            explanation: 'AI tarafından otomatik üretildi. Lütfen düzenleyin.'
        };
    }

    _generateNumericOptions(count) {
        const baseNumber = Math.floor(Math.random() * 100) + 1;
        const options = [
            baseNumber,
            baseNumber + Math.floor(Math.random() * 10) + 1,
            baseNumber - Math.floor(Math.random() * 10) + 1,
            baseNumber + Math.floor(Math.random() * 20) + 5
        ];

        return {
            options: options.slice(0, count).map(n => n.toString()),
            correctIndex: 0,
            explanation: 'Sayısal seçenekler AI tarafından üretildi.'
        };
    }

    _generateNameOptions(count) {
        const names = ['Mustafa Kemal Atatürk', 'Mehmet Ali', 'Ayşe Yılmaz', 'Can Demir', 'Zeynep Kaya'];
        return {
            options: names.slice(0, count),
            correctIndex: 0,
            explanation: 'İsim seçenekleri AI tarafından üretildi.'
        };
    }

    _generateLocationOptions(count) {
        const locations = ['İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Bursa'];
        return {
            options: locations.slice(0, count),
            correctIndex: 0,
            explanation: 'Yer seçenekleri AI tarafından üretildi.'
        };
    }
}

// Singleton instance
const aiService = new AIService();
aiService.initialize();

module.exports = aiService;
