// pipes.js — Pipe generation and management
class PipeManager {
    constructor(gameWidth, gameHeight, groundY) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;
        this.groundY = groundY;

        this.pipeWidth = gameWidth * 0.13;
        this.gap = gameHeight * 0.28;
        this.minGap = gameHeight * 0.2;
        this.speed = gameWidth * 0.003;
        this.spawnInterval = gameWidth * 0.55;
        this.minTop = gameHeight * 0.1;
        this.maxTop = this.groundY - this.gap - gameHeight * 0.1;

        this.pipes = [];
        this.spawnTimer = this.spawnInterval;
        this.score = 0;
        this.pipesCleared = 0;
    }

    update(birdX) {
        this.spawnTimer += this.speed;

        if (this.spawnTimer >= this.spawnInterval) {
            this.spawn();
            this.spawnTimer = 0;
        }

        let scored = false;

        for (let i = this.pipes.length - 1; i >= 0; i--) {
            const pipe = this.pipes[i];
            pipe.x -= this.speed;

            // Score when bird passes pipe
            if (!pipe.scored && pipe.x + this.pipeWidth < birdX) {
                pipe.scored = true;
                this.score++;
                this.pipesCleared++;
                scored = true;
            }

            // Remove off-screen pipes
            if (pipe.x + this.pipeWidth < -10) {
                this.pipes.splice(i, 1);
            }
        }

        // Gradual difficulty increase
        if (this.pipesCleared > 0 && this.pipesCleared % 5 === 0) {
            this.speed = Math.min(this.gameWidth * 0.006, this.speed + this.gameWidth * 0.00005);
            this.gap = Math.max(this.minGap, this.gap - 0.5);
        }

        return scored;
    }

    spawn() {
        const topHeight = this.minTop + Math.random() * (this.maxTop - this.minTop);
        this.pipes.push({
            x: this.gameWidth + 10,
            topHeight: topHeight,
            scored: false
        });
    }

    draw(ctx) {
        for (const pipe of this.pipes) {
            this._drawPipe(ctx, pipe);
        }
    }

    _drawPipe(ctx, pipe) {
        const w = this.pipeWidth;
        const capH = w * 0.2;
        const capOverhang = w * 0.08;

        // Top pipe body
        const topGrad = ctx.createLinearGradient(pipe.x, 0, pipe.x + w, 0);
        topGrad.addColorStop(0, '#5CB85C');
        topGrad.addColorStop(0.3, '#7ED67E');
        topGrad.addColorStop(0.7, '#5CB85C');
        topGrad.addColorStop(1, '#3D8B3D');

        ctx.fillStyle = topGrad;
        ctx.fillRect(pipe.x, 0, w, pipe.topHeight);

        // Top pipe cap
        ctx.fillStyle = topGrad;
        ctx.fillRect(pipe.x - capOverhang, pipe.topHeight - capH, w + capOverhang * 2, capH);
        ctx.strokeStyle = '#2D6B2D';
        ctx.lineWidth = 2;
        ctx.strokeRect(pipe.x - capOverhang, pipe.topHeight - capH, w + capOverhang * 2, capH);

        // Top pipe border
        ctx.strokeStyle = '#2D6B2D';
        ctx.lineWidth = 2;
        ctx.strokeRect(pipe.x, 0, w, pipe.topHeight);

        // Top pipe highlight
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(pipe.x + w * 0.15, 0, w * 0.12, pipe.topHeight - capH);

        // Bottom pipe
        const bottomY = pipe.topHeight + this.gap;
        const bottomH = this.groundY - bottomY;

        const botGrad = ctx.createLinearGradient(pipe.x, 0, pipe.x + w, 0);
        botGrad.addColorStop(0, '#5CB85C');
        botGrad.addColorStop(0.3, '#7ED67E');
        botGrad.addColorStop(0.7, '#5CB85C');
        botGrad.addColorStop(1, '#3D8B3D');

        ctx.fillStyle = botGrad;
        ctx.fillRect(pipe.x, bottomY, w, bottomH);

        // Bottom pipe cap
        ctx.fillRect(pipe.x - capOverhang, bottomY, w + capOverhang * 2, capH);
        ctx.strokeStyle = '#2D6B2D';
        ctx.lineWidth = 2;
        ctx.strokeRect(pipe.x - capOverhang, bottomY, w + capOverhang * 2, capH);

        // Bottom pipe border
        ctx.strokeRect(pipe.x, bottomY, w, bottomH);

        // Bottom pipe highlight
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(pipe.x + w * 0.15, bottomY + capH, w * 0.12, bottomH - capH);
    }

    checkCollision(birdBounds) {
        for (const pipe of this.pipes) {
            const topRect = {
                x: pipe.x,
                y: 0,
                width: this.pipeWidth,
                height: pipe.topHeight
            };
            const bottomRect = {
                x: pipe.x,
                y: pipe.topHeight + this.gap,
                width: this.pipeWidth,
                height: this.groundY - (pipe.topHeight + this.gap)
            };

            if (this._aabb(birdBounds, topRect) || this._aabb(birdBounds, bottomRect)) {
                return true;
            }
        }
        return false;
    }

    _aabb(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    reset() {
        this.pipes = [];
        this.spawnTimer = this.spawnInterval;
        this.score = 0;
        this.pipesCleared = 0;
        this.speed = this.gameWidth * 0.003;
        this.gap = this.gameHeight * 0.28;
    }
}
