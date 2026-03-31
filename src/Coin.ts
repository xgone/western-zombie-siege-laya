import GameConfig from "./GameConfig";
import GameState from "./GameState";

/**
 * Coin - collectible dropped by zombies
 */
class Coin {
    sprite: Laya.Sprite;
    graphics: Laya.Graphics;

    x: number;
    y: number;
    radius: number = GameConfig.COIN_RADIUS;
    alive: boolean = true;
    bobPhase: number = 0;
    bobOffset: number = 0;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.bobPhase = Math.random() * Math.PI * 2;

        this.sprite = new Laya.Sprite();
        this.sprite.zOrder = 30;

        this.graphics = new Laya.Graphics();
        this.graphics.drawCircle(0, 0, this.radius, GameConfig.COLOR_COIN);
        this.graphics.drawCircle(0, 0, this.radius * 0.6, "#ffee88");
        this.sprite.addChild(this.graphics);
    }

    update(dt: number, playerX: number, playerY: number, playerRadius: number) {
        if (!this.alive) return;

        // Bob animation
        this.bobPhase += dt * 4;
        this.bobOffset = Math.sin(this.bobPhase) * 2;

        // Check collection by player
        const dx = this.x - playerX;
        const dy = this.y - playerY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.radius + playerRadius) {
            this.collect();
        }
    }

    collect() {
        this.alive = false;
        this.sprite.visible = false;
        GameState.addCoins(GameConfig.COIN_VALUE);
    }

    get displayX(): number {
        return this.x;
    }

    get displayY(): number {
        return this.y + this.bobOffset;
    }

    destroy() {
        this.sprite.destroy();
    }
}

export default Coin;
