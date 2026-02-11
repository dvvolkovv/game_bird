// bird.js — Bird class with physics and procedural animation
class Bird {
    constructor(gameWidth, gameHeight) {
        this.gameWidth = gameWidth;
        this.gameHeight = gameHeight;

        this.radius = Math.min(gameWidth, gameHeight) * 0.028;
        this.x = gameWidth * 0.2;
        this.y = gameHeight * 0.45;

        this.velocity = 0;
        this.gravity = gameHeight * 0.0012;
        this.flapStrength = -gameHeight * 0.012;

        this.rotation = 0;
        this.wingAngle = 0;
        this.wingDir = 1;
        this.wingSpeed = 0.15;

        this.alive = true;
        this.fallSpeed = 0;
    }

    flap() {
        if (!this.alive) return;
        this.velocity = this.flapStrength;
        this.wingAngle = -0.5;
    }

    update(dt) {
        if (!this.alive) {
            this.velocity += this.gravity * 1.5;
            this.y += this.velocity;
            this.rotation = Math.PI / 2;
            return;
        }

        this.velocity += this.gravity;
        this.y += this.velocity;

        // Rotation based on velocity
        const targetRotation = Math.max(-0.5, Math.min(this.velocity / (this.gameHeight * 0.015), 1.2));
        this.rotation += (targetRotation - this.rotation) * 0.1;

        // Wing animation
        this.wingAngle += this.wingSpeed * this.wingDir;
        if (this.wingAngle > 0.4 || this.wingAngle < -0.5) {
            this.wingDir *= -1;
        }

        // Ceiling
        if (this.y - this.radius < 0) {
            this.y = this.radius;
            this.velocity = 0;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        const r = this.radius;

        // Body
        ctx.fillStyle = '#F5C842';
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.2, r, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#E8A020';
        ctx.lineWidth = r * 0.1;
        ctx.stroke();

        // Belly
        ctx.fillStyle = '#FCE38A';
        ctx.beginPath();
        ctx.ellipse(r * 0.1, r * 0.2, r * 0.7, r * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wing
        ctx.save();
        ctx.translate(-r * 0.2, 0);
        ctx.rotate(this.wingAngle);
        ctx.fillStyle = '#E8A020';
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.8, r * 0.45, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#D4901F';
        ctx.lineWidth = r * 0.08;
        ctx.stroke();
        ctx.restore();

        // Eye (white)
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(r * 0.5, -r * 0.25, r * 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Eye (pupil)
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(r * 0.6, -r * 0.25, r * 0.17, 0, Math.PI * 2);
        ctx.fill();

        // Eye (glare)
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(r * 0.65, -r * 0.35, r * 0.07, 0, Math.PI * 2);
        ctx.fill();

        // Beak
        ctx.fillStyle = '#FF6B35';
        ctx.beginPath();
        ctx.moveTo(r * 0.9, -r * 0.05);
        ctx.lineTo(r * 1.7, r * 0.1);
        ctx.lineTo(r * 0.9, r * 0.3);
        ctx.closePath();
        ctx.fill();

        // Beak line
        ctx.strokeStyle = '#D4551A';
        ctx.lineWidth = r * 0.06;
        ctx.beginPath();
        ctx.moveTo(r * 0.9, r * 0.12);
        ctx.lineTo(r * 1.6, r * 0.12);
        ctx.stroke();

        ctx.restore();
    }

    getBounds() {
        return {
            x: this.x - this.radius,
            y: this.y - this.radius,
            width: this.radius * 2.2,
            height: this.radius * 2
        };
    }

    reset() {
        this.y = this.gameHeight * 0.45;
        this.velocity = 0;
        this.rotation = 0;
        this.alive = true;
    }
}
