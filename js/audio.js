// audio.js — Sound manager using Web Audio API (no external files)
const Audio = {
    ctx: null,
    muted: false,

    init() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    },

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    play(type) {
        if (this.muted || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;

        switch (type) {
            case 'flap':
                this._tone(880, 0.08, 'sine', 0.3, now);
                this._tone(1200, 0.06, 'sine', 0.2, now + 0.04);
                break;

            case 'score':
                this._tone(660, 0.1, 'square', 0.15, now);
                this._tone(880, 0.1, 'square', 0.15, now + 0.08);
                this._tone(1100, 0.15, 'square', 0.12, now + 0.16);
                break;

            case 'hit':
                this._noise(0.15, 0.4, now);
                this._tone(200, 0.2, 'sawtooth', 0.3, now);
                break;

            case 'die':
                this._tone(400, 0.15, 'sawtooth', 0.25, now);
                this._tone(300, 0.15, 'sawtooth', 0.2, now + 0.12);
                this._tone(200, 0.3, 'sawtooth', 0.15, now + 0.24);
                break;

            case 'swoosh':
                this._tone(300, 0.1, 'sine', 0.15, now);
                this._tone(600, 0.08, 'sine', 0.1, now + 0.05);
                break;
        }
    },

    _tone(freq, duration, type, volume, startTime) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(volume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + duration + 0.01);
    },

    _noise(duration, volume, startTime) {
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.5;
        }

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();

        source.buffer = buffer;
        gain.gain.setValueAtTime(volume, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        source.connect(gain);
        gain.connect(this.ctx.destination);

        source.start(startTime);
        source.stop(startTime + duration + 0.01);
    },

    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }
};
