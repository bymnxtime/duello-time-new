// Duello Time - Main Application JavaScript

// API Configuration
const API_URL = 'http://localhost:3000/api';

// Authentication helpers
const auth = {
    getToken: () => localStorage.getItem('token'),
    setToken: (token) => localStorage.setItem('token', token),
    removeToken: () => localStorage.removeItem('token'),
    isAuthenticated: () => !!localStorage.getItem('token') || !!localStorage.getItem('isLoggedIn'),
    getUser: () => JSON.parse(localStorage.getItem('user') || '{}'),
    setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
};

// API Request helper
async function apiRequest(endpoint, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (auth.getToken()) {
        defaultOptions.headers['Authorization'] = `Bearer ${auth.getToken()}`;
    }

    const config = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers,
        },
    };

    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Bir hata oluştu');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Show alert message
function showAlert(message, type = 'success') {
    const alertClass = `alert-${type}`;
    const alert = document.createElement('div');
    alert.className = `alert ${alertClass}`;
    alert.textContent = message;
    alert.style.position = 'fixed';
    alert.style.top = '20px';
    alert.style.right = '20px';
    alert.style.zIndex = '9999';
    alert.style.minWidth = '300px';

    document.body.appendChild(alert);

    setTimeout(() => {
        alert.style.opacity = '0';
        alert.style.transition = 'opacity 0.3s ease';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

// Loading spinner
function showLoading() {
    const spinner = document.createElement('div');
    spinner.className = 'spinner';
    spinner.id = 'loading-spinner';
    spinner.style.position = 'fixed';
    spinner.style.top = '50%';
    spinner.style.left = '50%';
    spinner.style.transform = 'translate(-50%, -50%)';
    spinner.style.zIndex = '9999';
    document.body.appendChild(spinner);
}

function hideLoading() {
    const spinner = document.getElementById('loading-spinner');
    if (spinner) {
        spinner.remove();
    }
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString('tr-TR', options);
}

// Format time ago
function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    const intervals = {
        yıl: 31536000,
        ay: 2592000,
        hafta: 604800,
        gün: 86400,
        saat: 3600,
        dakika: 60,
    };

    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const interval = Math.floor(seconds / secondsInUnit);
        if (interval >= 1) {
            return `${interval} ${unit} önce`;
        }
    }

    return 'Az önce';
}

// Calculate level from XP
function calculateLevel(xp) {
    return Math.floor(Math.sqrt(xp / 100)) + 1;
}

// Calculate XP needed for next level
function xpForNextLevel(currentLevel) {
    return Math.pow(currentLevel, 2) * 100;
}

// Calculate progress percentage
function calculateProgress(current, total) {
    return Math.floor((current / total) * 100);
}

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Shuffle array
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Get avatar URL
function getAvatarUrl(user) {
    if (user.avatar_url) {
        return user.avatar_url;
    }
    const name = user.full_name || user.username || 'User';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=100&background=FF6B6B&color=fff`;
}

// Timer class for duels
class DuelTimer {
    constructor(duration, onTick, onComplete) {
        this.duration = duration;
        this.remaining = duration;
        this.onTick = onTick;
        this.onComplete = onComplete;
        this.interval = null;
    }

    start() {
        this.interval = setInterval(() => {
            this.remaining--;
            if (this.onTick) {
                this.onTick(this.remaining);
            }
            if (this.remaining <= 0) {
                this.stop();
                if (this.onComplete) {
                    this.onComplete();
                }
            }
        }, 1000);
    }

    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    }

    reset() {
        this.stop();
        this.remaining = this.duration;
    }

    getRemaining() {
        return this.remaining;
    }

    formatTime() {
        const minutes = Math.floor(this.remaining / 60);
        const seconds = this.remaining % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
}

// Score calculator
const scoreCalculator = {
    calculateQuestionScore(isCorrect, timeTaken, timeLimit) {
        if (!isCorrect) return 0;

        const baseScore = 10;
        const timeBonus = Math.floor((timeLimit - timeTaken) / timeLimit * 5);
        return baseScore + timeBonus;
    },

    calculateStreakBonus(streak) {
        if (streak < 3) return 0;
        if (streak < 5) return 5;
        if (streak < 10) return 10;
        return 20;
    },

    calculateDuelScore(correctAnswers, totalQuestions, timeBonus, streak) {
        const baseScore = correctAnswers * 10;
        const accuracyBonus = Math.floor((correctAnswers / totalQuestions) * 20);
        const streakBonus = this.calculateStreakBonus(streak);
        return baseScore + accuracyBonus + timeBonus + streakBonus;
    },
};

// Notification handler
const notifications = {
    permission: null,

    async requestPermission() {
        if ('Notification' in window) {
            this.permission = await Notification.requestPermission();
            return this.permission === 'granted';
        }
        return false;
    },

    show(title, options = {}) {
        if (this.permission === 'granted') {
            new Notification(title, {
                icon: '/images/logo.png',
                badge: '/images/badge.png',
                ...options,
            });
        }
    },

    showChallenge(challenger) {
        this.show(`${challenger.username} seni düelloya davet etti!`, {
            body: 'Meydan okumayı kabul et ve galibiyetini kanıtla!',
            tag: 'challenge',
        });
    },

    showVictory(opponent) {
        this.show('Tebrikler! 🏆', {
            body: `${opponent.username}'ı yendin!`,
            tag: 'victory',
        });
    },

    showAchievement(achievement) {
        this.show('Yeni Rozet Kazandın! 🎖️', {
            body: achievement.name,
            tag: 'achievement',
        });
    },
};

// Sound effects (if needed)
const sounds = {
    correct: new Audio('/sounds/correct.mp3'),
    wrong: new Audio('/sounds/wrong.mp3'),
    victory: new Audio('/sounds/victory.mp3'),
    defeat: new Audio('/sounds/defeat.mp3'),

    play(soundName) {
        if (this[soundName]) {
            this[soundName].currentTime = 0;
            this[soundName].play().catch(err => console.log('Sound play failed:', err));
        }
    },
};

// Local storage helpers
const storage = {
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Storage set error:', error);
        }
    },

    get(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Storage get error:', error);
            return null;
        }
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    clear() {
        localStorage.clear();
    },
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        auth,
        apiRequest,
        showAlert,
        showLoading,
        hideLoading,
        formatDate,
        timeAgo,
        calculateLevel,
        xpForNextLevel,
        calculateProgress,
        debounce,
        shuffleArray,
        getAvatarUrl,
        DuelTimer,
        scoreCalculator,
        notifications,
        sounds,
        storage,
    };
}
