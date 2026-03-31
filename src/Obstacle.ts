import GameConfig from "./GameConfig";

/**
 * Obstacle - wooden barrel/obstacle in the world
 */
class Obstacle {
    sprite: Laya.Sprite;
    graphics: Laya.Graphics;

    x: number;
    y: number;
    radius: number;
    hp: number;
    maxHp: number;

    constructor(x: number, y: number, radius: number = GameConfig.OBSTACLE_RADIUS) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.hp = 50;
        this.maxHp = 50;

        this.sprite = new Laya.Sprite();
        this.sprite.zOrder = 40;

        this.graphics = new Laya.Graphics();
        // Draw wooden barrel shape
        this.graphics.drawCircle(0, 0, this.radius, GameConfig.OBSTACLE_COLOR);
        // Add darker ring
        this.graphics.drawCircle(0, 0, this.radius * 0.7, "#4a3525");
        this.graphics.drawCircle(0, 0, this.radius * 0.3, "#3a2515");

        this.sprite.addChild(this.graphics);
    }

    update(dt: number) {
        // Obstacles are static for now
    }

    takeDamage(amount: number) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.sprite.visible = false;
        }
    }

    isAlive(): boolean {
        return this.hp > 0;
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

export default Obstacle;
