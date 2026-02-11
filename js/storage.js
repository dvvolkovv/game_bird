// storage.js — Leaderboard manager (LocalStorage)
const Storage = {
    KEY: 'flappy_leaderboard',
    MAX_ENTRIES: 5,

    getScores() {
        try {
            return JSON.parse(localStorage.getItem(this.KEY)) || [];
        } catch {
            return [];
        }
    },

    addScore(score) {
        const scores = this.getScores();
        scores.push({
            score,
            date: new Date().toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
        });
        scores.sort((a, b) => b.score - a.score);
        scores.splice(this.MAX_ENTRIES);
        localStorage.setItem(this.KEY, JSON.stringify(scores));
        return scores;
    },

    getBestScore() {
        const scores = this.getScores();
        return scores.length > 0 ? scores[0].score : 0;
    },

    getMedal(score) {
        if (score >= 40) return { emoji: '💎', name: 'platinum' };
        if (score >= 30) return { emoji: '🥇', name: 'gold' };
        if (score >= 20) return { emoji: '🥈', name: 'silver' };
        if (score >= 10) return { emoji: '🥉', name: 'bronze' };
        return null;
    }
};
