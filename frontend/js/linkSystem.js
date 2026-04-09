/**
 * Duello Time - Link & Invite System
 * Tüm modlar için link oluşturma ve paylaşma sistemi
 */

class LinkSystem {
    constructor() {
        this.baseUrl = window.location.origin;
    }

    /**
     * Benzersiz düello ID oluştur
     */
    generateDuelId() {
        return 'duel_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Link oluştur
     * @param {string} mode - Oyun modu (beni-bil, duello-ring, zirve-yarisi, duello-date)
     * @param {object} duelData - Düello verileri
     * @returns {string} Paylaşılabilir link
     */
    createLink(mode, duelData) {
        const duelId = this.generateDuelId();

        // Düello verilerini kaydet
        this.saveDuelData(duelId, {
            mode,
            ...duelData,
            createdAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 saat
        });

        // Link oluştur - Her mod için özel sayfa
        const playPages = {
            'ben-bilirim': 'play-ben-bilirim.html',
            'duello-ringi': 'play-turn-based.html',
            'zirve-yarisi': 'play-zirve.html',
            'duello-date': 'play.html',
            'beni-bul': 'play-beni-bul.html'
        };
        const playPage = playPages[mode] || 'play.html';
        const link = `${this.baseUrl}/${playPage}?duel=${duelId}`;

        return link;
    }

    /**
     * Ben Bilirim modu link'i (Sırayla oynanır)
     * @param {object} duelData - Düello verisi (players, questions, turn info)
     * @returns {string} Link
     */
    createBenBilirimLink(duelData) {
        return this.createLink('ben-bilirim', {
            ...duelData,
            maxAttempts: 1, // Tek kişiye özel
            questionCount: duelData.questions.length,
            timePerQuestion: 10 // saniye
        });
    }

    /**
     * Düello Ringi modu link'i (Sırayla oynanır)
     * @param {string} keyword - Anahtar kelime
     * @param {array} questions - AI üretilen sorular
     * @param {string} creatorName - Oluşturan kişinin adı
     * @returns {string} Link
     */
    createDuelloRingiLink(keyword, questions, creatorName) {
        return this.createLink('duello-ringi', {
            keyword,
            questions,
            creatorName,
            maxAttempts: -1, // Sınırsız katılım
            questionCount: questions.length,
            timePerQuestion: 10,
            turnBased: true,
            currentQuestion: 0,
            players: [] // Dinamik olarak eklenir
        });
    }

    // Eski isimlerle uyumluluk
    createBeniBilLink(questions, creatorName) {
        return this.createBenBilirimLink({
            questions: questions.map(q => ({ ...q })),
            creator: creatorName,
            turnBased: true,
            currentQuestion: 0,
            currentTurn: 0,
            players: [
                { name: creatorName, score: 0, answers: [] },
                { name: 'Arkadaş', score: 0, answers: [] }
            ]
        });
    }

    createDuelloRingLink(keyword, questions, creatorName) {
        return this.createDuelloRingiLink(keyword, questions, creatorName);
    }

    /**
     * Duello Date modu link'i
     * @param {array} questions - Anket soruları
     * @param {object} creatorAnswers - Oluşturanın cevapları
     * @returns {string} Link
     */
    createDuelloDateLink(questions, creatorAnswers) {
        return this.createLink('duello-date', {
            questions,
            creatorAnswers,
            maxAttempts: -1, // Binlerce kişi katılabilir
            questionCount: questions.length,
            timePerQuestion: 10
        });
    }

    /**
     * Düello verisini kaydet (LocalStorage - gerçek uygulamada backend)
     */
    saveDuelData(duelId, data) {
        const duels = JSON.parse(localStorage.getItem('duels') || '{}');
        duels[duelId] = data;
        localStorage.setItem('duels', JSON.stringify(duels));
    }

    /**
     * Düello verisini getir
     */
    getDuelData(duelId) {
        const duels = JSON.parse(localStorage.getItem('duels') || '{}');
        const duel = duels[duelId];

        if (!duel) {
            throw new Error('Düello bulunamadı');
        }

        // 24 saat geçerliliği kontrol et
        const now = new Date();
        const expiresAt = new Date(duel.expiresAt);

        if (now > expiresAt) {
            throw new Error('Bu düello süresi dolmuş');
        }

        return duel;
    }

    /**
     * Link'i kopyala
     */
    async copyLink(link) {
        try {
            await navigator.clipboard.writeText(link);
            this.showToast('Link kopyalandı! 📋');
            return true;
        } catch (error) {
            // Fallback
            const textarea = document.createElement('textarea');
            textarea.value = link;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
            this.showToast('Link kopyalandı! 📋');
            return true;
        }
    }

    /**
     * WhatsApp'ta paylaş
     */
    shareWhatsApp(link, message) {
        const text = encodeURIComponent(`${message}\n\n${link}`);
        const whatsappUrl = `https://wa.me/?text=${text}`;
        window.open(whatsappUrl, '_blank');
    }

    /**
     * Twitter'da paylaş
     */
    shareTwitter(link, message) {
        const text = encodeURIComponent(message);
        const url = encodeURIComponent(link);
        const twitterUrl = `https://twitter.com/intent/tweet?text=${text}&url=${url}`;
        window.open(twitterUrl, '_blank');
    }

    /**
     * Instagram Story için link (kopyala)
     */
    shareInstagram(link, message) {
        this.copyLink(link);
        this.showToast('Link kopyalandı! Instagram Story\'de paylaşabilirsin 📸');
    }

    /**
     * Generic share (Web Share API)
     */
    async share(link, title, message) {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: title,
                    text: message,
                    url: link
                });
                return true;
            } catch (error) {
                // Kullanıcı iptal etti veya desteklemiyor
                return this.copyLink(link);
            }
        } else {
            return this.copyLink(link);
        }
    }

    /**
     * Toast bildirimi göster
     */
    showToast(message, duration = 3000) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    /**
     * Düello katılımını kaydet
     */
    recordParticipation(duelId, participantData) {
        const duels = JSON.parse(localStorage.getItem('duels') || '{}');
        const duel = duels[duelId];

        if (!duel) return;

        if (!duel.participants) {
            duel.participants = [];
        }

        duel.participants.push({
            ...participantData,
            completedAt: new Date().toISOString()
        });

        // Beni Bil modunda tek katılım kontrolü
        if (duel.mode === 'beni-bil' && duel.participants.length >= duel.maxAttempts && duel.maxAttempts > 0) {
            duel.expired = true;
        }

        duels[duelId] = duel;
        localStorage.setItem('duels', JSON.stringify(duels));
    }

    /**
     * Kullanıcının oluşturduğu düelloları getir
     */
    getUserDuels(userId) {
        const duels = JSON.parse(localStorage.getItem('duels') || '{}');
        const userDuels = [];

        Object.entries(duels).forEach(([id, duel]) => {
            if (duel.creatorId === userId) {
                userDuels.push({
                    id,
                    ...duel,
                    participantCount: duel.participants?.length || 0
                });
            }
        });

        return userDuels.sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    }

    /**
     * Link'ten duel ID'yi çıkar
     */
    extractDuelIdFromUrl() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('duel');
    }
}

// Global instance
const linkSystem = new LinkSystem();

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LinkSystem;
}
