import GameConfig from "./GameConfig";

/**
 * Bullet - golden projectile fired from player
 */
class Bullet {
    sprite: Laya.Sprite;
    graphics: Laya.Graphics;

    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number = GameConfig.BULLET_RADIUS;
    alive: boolean = true;
    damage: number;

    constructor(x: number, y: number, angle: number) {
        this.x = x;
        this.y = y;
        // Convert angle to velocity
        // BULLET_SPEED is per frame at 60fps, convert to per-second then multiply by dt
        const speedPerSecond = GameConfig.BULLET_SPEED * 60;
        this.vx = Math.cos(angle) * speedPerSecond;
        this.vy = Math.sin(angle) * speedPerSecond;

        this.sprite = new Laya.Sprite();
        this.sprite.zOrder = 80;

        this.graphics = new Laya.Graphics();
        this.graphics.drawCircle(0, 0, this.radius, GameConfig.COLOR_BULLET);
        // Draw trail
        this.graphics.drawCircle(-3, 0, this.radius * 0.6, "#ff9900");
        this.sprite.addChild(this.graphics);
    }

    update(dt: number) {
        if (!this.alive) return;

        // Move bullet
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Update sprite position
        this.sprite.pos(this.x, this.y);

        // Check world bounds
        if (this.x < 0 || this.x > GameConfig.WORLD_W ||
            this.y < 0 || this.y > GameConfig.WORLD_H) {
            this.alive = false;
            this.sprite.visible = false;
        }
    }

    setDamage(damage: number) {
        this.damage = damage;
    }

    get displayX(): number {
        return this.x;
    }

    get displayY(): number {
        return this.y;
    }

    destroy() {
        this.sprite.destroy();
    }
}

export default Bullet;
