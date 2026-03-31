import GameConfig from "./GameConfig";

/**
 * Aim Indicator - orange dashed line + crosshair
 */
class AimIndicator {
    sprite: Laya.Sprite;
    lineGraphics: Laya.Graphics;
    crosshairGraphics: Laya.Graphics;

    private playerX: number = GameConfig.WORLD_W / 2;
    private playerY: number = GameConfig.WORLD_H / 2;
    private aimX: number = this.playerX;
    private aimY: number = this.playerY;
    private visible: boolean = false;

    constructor() {
        this.sprite = new Laya.Sprite();
        this.sprite.zOrder = 200; // Topmost

        // Line graphics
        this.lineGraphics = new Laya.Graphics();
        this.sprite.addChild(this.lineGraphics);

        // Crosshair graphics
        this.crosshairGraphics = new Laya.Graphics();
        this.sprite.addChild(this.crosshairGraphics);
    }

    update(playerX: number, playerY: number, aimAngle: number, isHolding: boolean) {
        this.playerX = playerX;
        this.playerY = playerY;
        this.visible = isHolding;

        if (isHolding) {
            // Calculate aim endpoint (in aim direction, 100px out)
            const lineLength = 100;
            this.aimX = playerX + Math.cos(aimAngle) * lineLength;
            this.aimY = playerY + Math.sin(aimAngle) * lineLength;

            // Draw dashed orange line
            this.lineGraphics.clear();
            this.drawDashedLine(
                this.lineGraphics,
                playerX, playerY,
                this.aimX, this.aimY,
                GameConfig.COLOR_CROSSHAIR,
                4, 8
            );

            // Draw crosshair
            this.crosshairGraphics.clear();
            const crossSize = 10;
            const crossGap = 5;
            this.crosshairGraphics.drawLine(
                this.aimX - crossSize, this.aimY,
                this.aimX - crossGap, this.aimY,
                GameConfig.COLOR_CROSSHAIR, 2
            );
            this.crosshairGraphics.drawLine(
                this.aimX + crossGap, this.aimY,
                this.aimX + crossSize, this.aimY,
                GameConfig.COLOR_CROSSHAIR, 2
            );
            this.crosshairGraphics.drawLine(
                this.aimX, this.aimY - crossSize,
                this.aimX, this.aimY - crossGap,
                GameConfig.COLOR_CROSSHAIR, 2
            );
            this.crosshairGraphics.drawLine(
                this.aimX, this.aimY + crossGap,
                this.aimX, this.aimY + crossSize,
                GameConfig.COLOR_CROSSHAIR, 2
            );

            // Center dot
            this.crosshairGraphics.drawCircle(this.aimX, this.aimY, 2, GameConfig.COLOR_CROSSHAIR);
        } else {
            this.lineGraphics.clear();
            this.crosshairGraphics.clear();
        }
    }

    private drawDashedLine(
        g: Laya.Graphics,
        x1: number, y1: number,
        x2: number, y2: number,
        color: string,
        dashLen: number, gapLen: number
    ) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const nx = dx / dist;
        const ny = dy / dist;

        let drawn = 0;
        let isDash = true;
        let px = x1, py = y1;

        while (drawn < dist) {
            const segLen = isDash ? dashLen : gapLen;
            const remaining = dist - drawn;
            const actualLen = Math.min(segLen, remaining);

            if (isDash) {
                g.drawLine(px, py, px + nx * actualLen, py + ny * actualLen, color, 2);
            }

            px += nx * actualLen;
            py += ny * actualLen;
            drawn += actualLen;
            isDash = !isDash;
        }
    }

    get displaySprite(): Laya.Sprite {
        return this.sprite;
    }

    destroy() {
        this.sprite.destroy();
    }
}

export default AimIndicator;
