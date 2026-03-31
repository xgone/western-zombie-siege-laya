/**
 * Simple particle effect for blood/hit effects
 */
class ParticleEffect {
    private container: Laya.Sprite;
    private particles: Particle[] = [];

    constructor() {
        this.container = new Laya.Sprite();
        this.container.zOrder = 150;
    }

    /**
     * Spawn blood particles at world position
     */
    spawnBlood(x: number, y: number, count: number = 5) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 30 + Math.random() * 50;
            const particle = new Particle(
                x, y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                "#8b0000", // dark red
                3 + Math.random() * 3,
                0.3 + Math.random() * 0.3
            );
            this.particles.push(particle);
            this.container.addChild(particle.sprite);
        }
    }

    /**
     * Spawn coin collect sparkle
     */
    spawnCoinCollect(x: number, y: number) {
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const speed = 40;
            const particle = new Particle(
                x, y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                "#ffd700", // gold
                2 + Math.random() * 2,
                0.4
            );
            this.particles.push(particle);
            this.container.addChild(particle.sprite);
        }
    }

    update(dt: number) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update(dt);
            if (!p.alive) {
                p.sprite.removeSelf();
                p.sprite.destroy();
                this.particles.splice(i, 1);
            }
        }
    }

    get displayContainer(): Laya.Sprite {
        return this.container;
    }

    clear() {
        for (const p of this.particles) {
            p.sprite.removeSelf();
            p.sprite.destroy();
        }
        this.particles = [];
    }

    destroy() {
        this.clear();
        this.container.destroy();
    }
}

class Particle {
    sprite: Laya.Sprite;
    graphics: Laya.Graphics;
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: string;
    radius: number;
    lifetime: number;
    age: number = 0;
    alive: boolean = true;

    constructor(x: number, y: number, vx: number, vy: number, color: string, radius: number, lifetime: number) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.radius = radius;
        this.lifetime = lifetime;

        this.sprite = new Laya.Sprite();
        this.graphics = new Laya.Graphics();
        this.graphics.drawCircle(0, 0, radius, color);
        this.sprite.addChild(this.graphics);
        this.sprite.pos(x, y);
    }

    update(dt: number) {
        this.age += dt;
        if (this.age >= this.lifetime) {
            this.alive = false;
            return;
        }

        // Move
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Slow down
        this.vx *= 0.95;
        this.vy *= 0.95;

        // Gravity
        this.vy += 100 * dt;

        // Update position
        this.sprite.pos(this.x, this.y);

        // Fade out
        const alpha = 1 - (this.age / this.lifetime);
        this.sprite.alpha = alpha;
    }
}

export default ParticleEffect;
