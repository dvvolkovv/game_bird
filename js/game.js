// game.js — Main game logic, loop, rendering, and controls
(function () {
    'use strict';

    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');

    // UI elements
    const uiOverlay = document.getElementById('ui-overlay');
    const startScreen = document.getElementById('start-screen');
    const gameoverScreen = document.getElementById('gameover-screen');
    const finalScoreEl = document.getElementById('final-score');
    const bestScoreEl = document.getElementById('best-score');
    const medalContainer = document.getElementById('medal-container');
    const leaderboardList = document.getElementById('leaderboard-list');
    const retryBtn = document.getElementById('retry-btn');
    const muteBtn = document.getElementById('mute-btn');
    const muteIcon = document.getElementById('mute-icon');

    // Game state
    const STATE = { MENU: 0, PLAYING: 1, DYING: 2, GAMEOVER: 3 };
    let state = STATE.MENU;
    let score = 0;

    // Dimensions
    let W, H, dpr;
    let groundY;

    // Game objects
    let bird, pipes;

    // Background
    let isNight;
    let clouds = [];
    let groundOffset = 0;
    let particles = [];

    // Score popup
    let scorePopups = [];

    // ---- Resize ----
    function resize() {
        dpr = window.devicePixelRatio || 1;
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = W * dpr;
        canvas.height = H * dpr;
        canvas.style.width = W + 'px';
        canvas.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        groundY = H * 0.85;

        if (bird) {
            bird.gameWidth = W;
            bird.gameHeight = H;
            bird.radius = Math.min(W, H) * 0.028;
            bird.x = W * 0.2;
            bird.gravity = H * 0.0012;
            bird.flapStrength = -H * 0.012;
        }

        generateClouds();
    }

    // ---- Background ----
    function generateClouds() {
        clouds = [];
        const count = Math.floor(W / 150) + 3;
        for (let i = 0; i < count; i++) {
            clouds.push({
                x: Math.random() * W * 1.5,
                y: Math.random() * groundY * 0.5,
                w: 40 + Math.random() * 80,
                h: 20 + Math.random() * 30,
                speed: 0.2 + Math.random() * 0.3,
                opacity: 0.3 + Math.random() * 0.4
            });
        }
    }

    function drawBackground() {
        // Sky gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
        if (isNight) {
            skyGrad.addColorStop(0, '#1a1a3e');
            skyGrad.addColorStop(0.5, '#2d2d6b');
            skyGrad.addColorStop(1, '#4a3f6b');
        } else {
            skyGrad.addColorStop(0, '#4EC0CA');
            skyGrad.addColorStop(0.5, '#78D6E0');
            skyGrad.addColorStop(1, '#AEE8F0');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, groundY);

        // Stars (night only)
        if (isNight) {
            ctx.fillStyle = '#fff';
            for (let i = 0; i < 40; i++) {
                const sx = (i * 137.5 + 50) % W;
                const sy = (i * 97.3 + 20) % (groundY * 0.6);
                const sr = 0.5 + (i % 3) * 0.5;
                ctx.globalAlpha = 0.4 + Math.sin(Date.now() * 0.002 + i) * 0.3;
                ctx.beginPath();
                ctx.arc(sx, sy, sr, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
        }

        // Clouds
        for (const c of clouds) {
            ctx.fillStyle = isNight
                ? `rgba(100, 100, 150, ${c.opacity * 0.5})`
                : `rgba(255, 255, 255, ${c.opacity})`;
            ctx.beginPath();
            ctx.ellipse(c.x, c.y, c.w, c.h, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(c.x - c.w * 0.4, c.y + c.h * 0.2, c.w * 0.6, c.h * 0.7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(c.x + c.w * 0.35, c.y + c.h * 0.15, c.w * 0.5, c.h * 0.6, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function drawGround() {
        // Ground
        const gH = H - groundY;

        const groundGrad = ctx.createLinearGradient(0, groundY, 0, H);
        groundGrad.addColorStop(0, '#DED895');
        groundGrad.addColorStop(0.15, '#D2C87A');
        groundGrad.addColorStop(1, '#A09050');
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, groundY, W, gH);

        // Ground top line
        ctx.fillStyle = '#6B8E23';
        ctx.fillRect(0, groundY, W, 4);

        // Ground texture (repeating pattern)
        ctx.fillStyle = 'rgba(0,0,0,0.05)';
        const patternW = 24;
        const offset = groundOffset % patternW;
        for (let x = -patternW + offset; x < W + patternW; x += patternW) {
            ctx.beginPath();
            ctx.moveTo(x, groundY + 6);
            ctx.lineTo(x + patternW / 2, groundY + 14);
            ctx.lineTo(x + patternW, groundY + 6);
            ctx.fill();
        }
    }

    function updateBackground() {
        const speed = pipes ? pipes.speed : W * 0.003;

        // Move clouds
        for (const c of clouds) {
            c.x -= c.speed;
            if (c.x + c.w < 0) {
                c.x = W + c.w + Math.random() * 100;
                c.y = Math.random() * groundY * 0.5;
            }
        }

        // Move ground
        if (state === STATE.PLAYING) {
            groundOffset -= speed;
        }
    }

    // ---- Particles ----
    function spawnParticles(x, y) {
        for (let i = 0; i < 12; i++) {
            particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                life: 1,
                decay: 0.02 + Math.random() * 0.03,
                size: 2 + Math.random() * 4,
                color: ['#F5C842', '#FF6B35', '#E8A020', '#fff'][Math.floor(Math.random() * 4)]
            });
        }
    }

    function updateParticles() {
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.15;
            p.life -= p.decay;
            if (p.life <= 0) particles.splice(i, 1);
        }
    }

    function drawParticles() {
        for (const p of particles) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    // ---- Score Popups ----
    function addScorePopup(x, y) {
        scorePopups.push({ x, y, life: 1, text: '+1' });
    }

    function updateScorePopups() {
        for (let i = scorePopups.length - 1; i >= 0; i--) {
            const p = scorePopups[i];
            p.y -= 1.5;
            p.life -= 0.025;
            if (p.life <= 0) scorePopups.splice(i, 1);
        }
    }

    function drawScorePopups() {
        for (const p of scorePopups) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = '#fff';
            ctx.font = `bold ${Math.min(W, H) * 0.05}px system-ui`;
            ctx.textAlign = 'center';
            ctx.fillText(p.text, p.x, p.y);
        }
        ctx.globalAlpha = 1;
    }

    // ---- HUD ----
    function drawScore() {
        const size = Math.min(W, H) * 0.1;
        ctx.font = `bold ${size}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#543847';
        ctx.lineWidth = size * 0.12;
        ctx.lineJoin = 'round';
        ctx.strokeText(score, W / 2, size * 1.3);
        ctx.fillText(score, W / 2, size * 1.3);
    }

    // ---- Game Over UI ----
    function showGameOver() {
        const scores = Storage.addScore(score);
        const best = Storage.getBestScore();

        finalScoreEl.textContent = score;
        bestScoreEl.textContent = best;

        // Medal
        const medal = Storage.getMedal(score);
        medalContainer.textContent = medal ? medal.emoji : '';

        // Leaderboard
        leaderboardList.innerHTML = '';
        for (const entry of scores) {
            const li = document.createElement('li');
            li.innerHTML = `<span>${entry.date}</span><span class="lb-score">${entry.score}</span>`;
            leaderboardList.appendChild(li);
        }

        startScreen.classList.remove('active');
        gameoverScreen.classList.add('active');
    }

    function hideScreens() {
        startScreen.classList.remove('active');
        gameoverScreen.classList.remove('active');
    }

    // ---- Game Init ----
    function init() {
        resize();
        isNight = Math.random() > 0.7;
        bird = new Bird(W, H);
        pipes = new PipeManager(W, H, groundY);
        score = 0;
        particles = [];
        scorePopups = [];

        Audio.init();
        startScreen.classList.add('active');
        gameoverScreen.classList.remove('active');

        loop();
    }

    function startGame() {
        hideScreens();
        state = STATE.PLAYING;
        bird.reset();
        pipes.reset();
        score = 0;
        particles = [];
        scorePopups = [];
        isNight = Math.random() > 0.7;
        bird.flap();
        Audio.play('swoosh');
    }

    function die() {
        if (state !== STATE.PLAYING) return;
        state = STATE.DYING;
        bird.alive = false;
        Audio.play('hit');
        spawnParticles(bird.x, bird.y);

        if (navigator.vibrate) {
            navigator.vibrate(100);
        }

        setTimeout(() => {
            Audio.play('die');
        }, 200);

        setTimeout(() => {
            state = STATE.GAMEOVER;
            showGameOver();
        }, 1000);
    }

    // ---- Input ----
    function handleFlap(e) {
        if (e) e.preventDefault();

        Audio.resume();

        if (state === STATE.MENU) {
            startGame();
            return;
        }

        if (state === STATE.PLAYING) {
            bird.flap();
            Audio.play('flap');
        }
    }

    canvas.addEventListener('touchstart', handleFlap, { passive: false });
    canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0) handleFlap(e);
    });

    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
            handleFlap(e);
        }
    });

    retryBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        Audio.play('swoosh');
        startGame();
    });

    muteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const muted = Audio.toggleMute();
        muteIcon.textContent = muted ? '🔇' : '🔊';
    });

    window.addEventListener('resize', resize);

    // Prevent scrolling/bouncing
    document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

    // ---- Game Loop ----
    let lastTime = 0;

    function loop(timestamp) {
        requestAnimationFrame(loop);

        const dt = timestamp ? (timestamp - lastTime) / 16.67 : 1;
        lastTime = timestamp || 0;

        // Clamp dt to avoid huge jumps when tab is inactive
        const clampedDt = Math.min(dt, 3);

        update(clampedDt);
        render();
    }

    function update(dt) {
        updateBackground();
        updateParticles();
        updateScorePopups();

        if (state === STATE.MENU) {
            // Gentle hover on menu
            bird.y = H * 0.45 + Math.sin(Date.now() * 0.003) * H * 0.02;
            bird.wingAngle = Math.sin(Date.now() * 0.008) * 0.4;
            bird.rotation = 0;
            return;
        }

        if (state === STATE.PLAYING) {
            bird.update(dt);

            const scored = pipes.update(bird.x);
            if (scored) {
                score = pipes.score;
                Audio.play('score');
                addScorePopup(bird.x, bird.y - bird.radius * 2);
            }

            // Check ground collision
            if (bird.y + bird.radius >= groundY) {
                bird.y = groundY - bird.radius;
                die();
                return;
            }

            // Check pipe collision
            if (pipes.checkCollision(bird.getBounds())) {
                die();
            }
        }

        if (state === STATE.DYING) {
            bird.update(dt);
            if (bird.y + bird.radius >= groundY) {
                bird.y = groundY - bird.radius;
                bird.velocity = 0;
            }
        }
    }

    function render() {
        ctx.clearRect(0, 0, W, H);

        drawBackground();

        if (state !== STATE.MENU) {
            pipes.draw(ctx);
        }

        bird.draw(ctx);
        drawParticles();

        drawGround();

        if (state === STATE.PLAYING) {
            drawScore();
            drawScorePopups();
        }
    }

    // ---- PWA Registration ----
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').catch(() => {});
        });
    }

    // Start
    init();
})();
