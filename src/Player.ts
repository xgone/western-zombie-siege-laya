import GameConfig from "./GameConfig";
import GameState from "./GameState";

/**
 * Player class - circular body with hat indicating direction
 * Top-down view western shooter style
 */
class Player {
    sprite: Laya.Sprite;
    bodyGraphics: Laya.Graphics;
    hatGraphics: Laya.Graphics;
    hpBarBg: Laya.Sprite;
    hpBarFill: Laya.Sprite;
    reloadBarBg: Laya.Sprite;
    reloadBarFill: Laya.Sprite;

    x: number = GameConfig.WORLD_W / 2;
    y: number = GameConfig.WORLD_H / 2;
    radius: number = GameConfig.PLAYER_RADIUS;
    angle: number = 0;  // facing direction (for hat)
    flashTimer: number = 0;

    constructor() {
        this.sprite = new Laya.Sprite();
        this.sprite.zOrder = 100;

        // Body graphics (circle)
        this.bodyGraphics = new Laya.Graphics();
        this.bodyGraphics.drawCircle(0, 0, this.radius, GameConfig.COLOR_PLAYER);
        this.sprite.addChild(this.bodyGraphics);

        // Hat graphics (small circle at bottom - indicates direction)
        this.hatGraphics = new Laya.Graphics();
        this.sprite.addChild(this.hatGraphics);

        // HP bar
        this.hpBarBg = new Laya.Sprite();
        this.hpBarBg.graphics.drawRect(0, 0, 30, 4, GameConfig.COLOR_HP_BG);
        this.hpBarBg.pos(-15, -this.radius - 10);
        this.sprite.addChild(this.hpBarBg);

        this.hpBarFill = new Laya.Sprite();
        this.hpBarFill.graphics.drawRect(0, 0, 30, 4, GameConfig.COLOR_HP_BAR);
        this.hpBarFill.pos(-15, -this.radius - 10);
        this.sprite.addChild(this.hpBarFill);

        // Reload bar (hidden by default)
        this.reloadBarBg = new Laya.Sprite();
        this.reloadBarBg.graphics.drawRect(0, 0, 30, 4, "#666666");
        this.reloadBarBg.pos(-15, -this.radius - 16);
        this.reloadBarBg.visible = false;
        this.sprite.addChild(this.reloadBarBg);

        this.reloadBarFill = new Laya.Sprite();
        this.reloadBarFill.graphics.drawRect(0, 0, 30, 4, "#ffcc00");
        this.reloadBarFill.pos(-15, -this.radius - 16);
        this.reloadBarFill.visible = false;
        this.sprite.addChild(this.reloadBarFill);

        this.sprite.size(this.radius * 2 + 30, this.radius * 2 + 30);
    }

    update(dt: number) {
        // Update flash timer
        if (this.flashTimer > 0) {
            this.flashTimer -= dt;
            if (this.flashTimer <= 0) {
                this.bodyGraphics.clear();
                this.bodyGraphics.drawCircle(0, 0, this.radius, GameConfig.COLOR_PLAYER);
            }
        }

        // Update HP bar
        const hpPercent = Math.max(0, GameState.hp / GameState.maxHp);
        this.hpBarFill.scaleX = hpPercent;

        // Update reload bar
        if (GameState.isReloading) {
            this.reloadBarBg.visible = true;
            this.reloadBarFill.visible = true;
            const reloadPercent = GameState.reloadProgress / GameConfig.RELOAD_TIME;
            this.reloadBarFill.scaleX = reloadPercent;
        } else {
            this.reloadBarBg.visible = false;
            this.reloadBarFill.visible = false;
        }

        // Update angle based on aim
        this.angle = GameState.aimAngle;

        // Redraw hat based on direction
        this.redrawHat();
    }

    redrawHat() {
        this.hatGraphics.clear();
        // Hat is a small darker circle at the "bottom" of the player (opposite of aim direction)
        // Since player aims away from touch, hat points toward movement/aim direction
        const hatOffsetX = Math.cos(this.angle) * (this.radius * 0.5);
        const hatOffsetY = Math.sin(this.angle) * (this.radius * 0.5);
        this.hatGraphics.drawCircle(hatOffsetX, hatOffsetY, 5, GameConfig.COLOR_HAT);
    }

    flash() {
        this.flashTimer = 0.1;
        this.bodyGraphics.clear();
        this.bodyGraphics.drawCircle(0, 0, this.radius, "#ffffff");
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

export default Player;
