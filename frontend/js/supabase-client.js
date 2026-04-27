/**
 * Duello Time - Supabase Client
 * Backend bağlantısı ve yardımcı fonksiyonlar
 */

// Supabase configuration
const SUPABASE_URL = 'https://edasmobbaxtvgsefuisk.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVkYXNtb2JiYXh0dmdzZWZ1aXNrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2NTc3NjUsImV4cCI6MjA5MTIzMzc2NX0.NKnCqQ7FVdzD_IOzfLRaCm18rdivR2bi9pfwipLOZko';

// Create Supabase client (destructure to avoid naming conflict)
const { createClient } = window.supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Make it globally available as 'supabase' for compatibility
window.supabase = supabaseClient;

/**
 * Duello Time Backend Service
 */
class DuelloBackend {
    constructor() {
        this.supabase = supabase;
        this.currentUser = null;
    }

    // ==================== AUTH ====================

    /**
     * Kullanıcı girişi (email/password)
     */
    async signIn(email, password) {
        const { data, error } = await this.supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;
        this.currentUser = data.user;
        return data;
    }

    /**
     * Kullanıcı kaydı
     */
    async signUp(email, password, username) {
        const { data, error } = await this.supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    username: username
                }
            }
        });

        if (error) throw error;

        // Create user profile
        if (data.user) {
            await this.createUserProfile(data.user.id, username, email);
        }

        return data;
    }

    /**
     * Çıkış yap
     */
    async signOut() {
        const { error } = await this.supabase.auth.signOut();
        if (error) throw error;
        this.currentUser = null;
    }

    /**
     * Mevcut kullanıcıyı al
     */
    async getCurrentUser() {
        const { data: { user } } = await this.supabase.auth.getUser();
        this.currentUser = user;
        return user;
    }

    /**
     * Misafir girişi (telefon ile)
     */
    async guestLogin(phoneOrName) {
        // Misafir için geçici kullanıcı oluştur
        const guestId = 'guest_' + Date.now();
        localStorage.setItem('guestUser', JSON.stringify({
            id: guestId,
            username: phoneOrName,
            isGuest: true
        }));
        return { id: guestId, username: phoneOrName, isGuest: true };
    }

    // ==================== USERS ====================

    /**
     * Kullanıcı profili oluştur
     */
    async createUserProfile(userId, username, email) {
        const { data, error } = await this.supabase
            .from('users')
            .insert(
                {
                    id: userId,
                    username: username,
                    email: email
                }
            )
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Kullanıcı profilini al
     */
    async getUserProfile(userId) {
        const { data, error } = await this.supabase
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Kullanıcı profilini güncelle
     */
    async updateUserProfile(userId, updates) {
        const { data, error } = await this.supabase
            .from('users')
            .update(updates)
            .eq('id', userId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // ==================== GAMES ====================

    /**
     * Oyun oluştur
     */
    async createGame(mode, creatorId, settings = {}) {
        const { data, error } = await this.supabase
            .from('games')
            .insert({
                mode: mode,
                creator_id: creatorId,
                settings: settings,
                status: 'active'
            })
            .select()
            .single();

        if (error) {
            console.error('Game creation error:', error);
            throw error;
        }

        return data.id;
    }

    /**
     * Oyunu al
     */
    async getGame(gameId) {
        const { data, error } = await this.supabase
            .from('games')
            .select(`
                *,
                players (*),
                questions (*),
                turns (*),
                clues (*)
            `)
            .eq('id', gameId)
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Kullanıcının oyunlarını al
     */
    async getUserGames(userId) {
        const { data, error } = await this.supabase
            .from('games')
            .select(`
                *,
                players!inner (*)
            `)
            .eq('players.user_id', userId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    /**
     * Aktif oyunları al
     */
    async getActiveGames() {
        const { data, error } = await this.supabase
            .from('games')
            .select(`
                *,
                players (*)
            `)
            .eq('status', 'active')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    /**
     * Oyunu güncelle
     */
    async updateGame(gameId, updates) {
        const { data, error } = await this.supabase
            .from('games')
            .update(updates)
            .eq('id', gameId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // ==================== PLAYERS ====================

    /**
     * Oyuna oyuncu ekle
     */
    async addPlayer(gameId, userId, playerName, isCreator = false) {
        const { data, error } = await this.supabase
            .from('players')
            .insert({
                game_id: gameId,
                user_id: userId,
                player_name: playerName,
                is_creator: isCreator
            })
            .select()
            .single();

        if (error) {
            console.error('Add player error:', error);
            throw error;
        }
        return data;
    }

    /**
     * Oyuncunun skorunu güncelle
     */
    async updatePlayerScore(playerId, score) {
        const { data, error } = await this.supabase
            .from('players')
            .update({ score: score })
            .eq('id', playerId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Oyunun oyuncularını al
     */
    async getPlayers(gameId) {
        const { data, error } = await this.supabase
            .from('players')
            .select('*')
            .eq('game_id', gameId);

        if (error) throw error;
        return data;
    }

    // ==================== QUESTIONS ====================

    /**
     * Soru ekle
     */
    async addQuestion(gameId, questionText, options, correctIndex, category = null) {
        const { data, error } = await this.supabase
            .from('questions')
            .insert(
                {
                    game_id: gameId,
                    question_text: questionText,
                    options: options,
                    correct_index: correctIndex,
                    category: category
                }
            )
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Oyunun sorularını al
     */
    async getQuestions(gameId) {
        const { data, error } = await this.supabase
            .from('questions')
            .select('*')
            .eq('game_id', gameId)
            .order('order_index', { ascending: true });

        if (error) throw error;
        return data;
    }

    // ==================== TURNS ====================

    /**
     * Sıra kaydet
     */
    async submitTurn(gameId, questionId, playerId, answer, isCorrect, timeTaken) {
        const { data, error } = await this.supabase
            .from('turns')
            .insert(
                {
                    game_id: gameId,
                    question_id: questionId,
                    current_player_id: playerId,
                    player_answer: answer,
                    is_correct: isCorrect,
                    time_taken: timeTaken
                }
            )
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * Oyunun sıralarını al
     */
    async getTurns(gameId) {
        const { data, error } = await this.supabase
            .from('turns')
            .select('*')
            .eq('game_id', gameId)
            .order('created_at', { ascending: true });

        if (error) throw error;
        return data;
    }

    // ==================== BENI BUL (CLUES) ====================

    /**
     * İpucu ekle
     */
    async addClue(gameId, clueText, orderIndex) {
        const { data, error } = await this.supabase
            .from('clues')
            .insert(
                {
                    game_id: gameId,
                    clue_text: clueText,
                    order_index: orderIndex
                }
            )
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    /**
     * İpuçlarını al
     */
    async getClues(gameId) {
        const { data, error } = await this.supabase
            .from('clues')
            .select('*')
            .eq('game_id', gameId)
            .order('order_index', { ascending: true });

        if (error) throw error;
        return data;
    }

    /**
     * Tahmin kaydet
     */
    async submitAttempt(gameId, userId, guess, clueIndex) {
        const { data, error } = await this.supabase
            .from('attempts')
            .insert(
                {
                    game_id: gameId,
                    user_id: userId,
                    guess: guess,
                    clue_index: clueIndex
                }
            )
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // ==================== LEADERBOARD ====================

    /**
     * Liderlik tablosunu al
     */
    async getLeaderboard(mode = null, limit = 100) {
        let query = this.supabase
            .from('leaderboard')
            .select(`
                *,
                users (username, avatar_url)
            `)
            .order('score', { ascending: false })
            .limit(limit);

        if (mode) {
            query = query.eq('mode', mode);
        }

        const { data, error } = await query;

        if (error) throw error;
        return data;
    }

    /**
     * Liderlik tablosuna skor ekle
     */
    async addToLeaderboard(userId, mode, score, gameId) {
        const { data, error } = await this.supabase
            .from('leaderboard')
            .insert(
                {
                    user_id: userId,
                    mode: mode,
                    score: score,
                    game_id: gameId
                }
            )
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    // ==================== REALTIME ====================

    /**
     * Oyun güncellemelerini dinle
     */
    subscribeToGame(gameId, callback) {
        const channel = this.supabase
            .channel(`game:${gameId}`)
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'turns',
                    filter: `game_id=eq.${gameId}`
                },
                callback
            )
            .subscribe();

        return channel;
    }

    /**
     * Dinlemeyi durdur
     */
    unsubscribe(channel) {
        this.supabase.removeChannel(channel);
    }

    // ==================== ADMIN ====================

    /**
     * Tüm oyunları al (admin)
     */
    async getAllGames() {
        const { data, error } = await this.supabase
            .from('games')
            .select(`
                *,
                players (*),
                users:creator_id (username)
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    /**
     * İstatistikleri al (admin)
     */
    async getStats() {
        // Total games
        const { count: totalGames } = await this.supabase
            .from('games')
            .select('*', { count: 'exact', head: true });

        // Active games
        const { count: activeGames } = await this.supabase
            .from('games')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'active');

        // Total users
        const { count: totalUsers } = await this.supabase
            .from('users')
            .select('*', { count: 'exact', head: true });

        return {
            totalGames,
            activeGames,
            totalUsers
        };
    }
}

// Global instance
const duelloBackend = new DuelloBackend();

// ==================== TOAST NOTIFICATION SYSTEM ====================

/**
 * Toast notification göster
 * @param {string} message - Gösterilecek mesaj
 * @param {string} type - Toast tipi: success, error, warning, info
 * @param {number} duration - Gösterim süresi (ms)
 */
function showToast(message, type = 'info', duration = 3000) {
    // Container oluştur (yoksa)
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    // Toast elementi oluştur
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '✓',
        error: '✗',
        warning: '⚠',
        info: 'ℹ'
    };

    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-message">${message}</div>
    `;

    container.appendChild(toast);

    // Otomatik kaldır
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ==================== LOADING OVERLAY ====================

/**
 * Loading overlay göster
 * @param {string} message - Gösterilecek mesaj
 */
function showLoading(message = 'Yükleniyor...') {
    let overlay = document.getElementById('loadingOverlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'loadingOverlay';
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div style="text-align: center;">
                <div class="spinner"></div>
                <p style="color: white; font-size: 1.1rem; margin-top: 1rem;">${message}</p>
            </div>
        `;
        document.body.appendChild(overlay);
    }
    overlay.classList.remove('hidden');
}

/**
 * Loading overlay gizle
 */
function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.classList.add('hidden');
}

// Global olarak kullanılabilir hale getir
window.showToast = showToast;
window.showLoading = showLoading;
window.hideLoading = hideLoading;
