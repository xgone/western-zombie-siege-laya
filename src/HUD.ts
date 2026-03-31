import GameConfig from "./GameConfig";
import GameState from "./GameState";
import CameraController from "./CameraController";

/**
 * HUD - Heads Up Display showing HP, Coins, Kills, Wave info
 */
class HUD {
    container: Laya.Sprite;

    // HP bar
    private hpBarBg: Laya.Sprite;
    private hpBarFill: Laya.Sprite;
    private hpLabel: Laya.Label;

    // Ammo display
    private ammoLabel: Laya.Label;
    private reloadLabel: Laya.Label;

    // Wave info
    private waveLabel: Laya.Label;
    private timerLabel: Laya.Label;

    // Stats
    private coinsLabel: Laya.Label;
    private killsLabel: Laya.Label;

    constructor() {
        this.container = new Laya.Sprite();
        this.container.zOrder = 300;

        // HP Bar background
        this.hpBarBg = new Laya.Sprite();
        this.hpBarBg.graphics.drawRect(0, 0, 80, 10, GameConfig.COLOR_HP_BG);
        this.hpBarBg.pos(10, 10);
        this.container.addChild(this.hpBarBg);

        // HP Bar fill
        this.hpBarFill = new Laya.Sprite();
        this.hpBarFill.graphics.drawRect(0, 0, 80, 10, GameConfig.COLOR_HP_BAR);
        this.hpBarFill.pos(10, 10);
        this.container.addChild(this.hpBarFill);

        // HP Label
        this.hpLabel = new Laya.Label();
        this.hpLabel.fontSize = 12;
        this.hpLabel.color = "#ffffff";
        this.hpLabel.pos(10, 22);
        this.container.addChild(this.hpLabel);

        // Ammo Label
        this.ammoLabel = new Laya.Label();
        this.ammoLabel.fontSize = 14;
        this.ammoLabel.color = "#ffcc00";
        this.ammoLabel.pos(10, 38);
        this.container.addChild(this.ammoLabel);

        // Reload Label
        this.reloadLabel = new Laya.Label();
        this.reloadLabel.fontSize = 12;
        this.reloadLabel.color = "#ff6600";
        this.reloadLabel.pos(10, 54);
        this.reloadLabel.visible = false;
        this.container.addChild(this.reloadLabel);

        // Wave Label
        this.waveLabel = new Laya.Label();
        this.waveLabel.fontSize = 14;
        this.waveLabel.color = "#ffffff";
        this.waveLabel.pos(GameConfig.VIEW_W - 70, 10);
        this.waveLabel.align = "right";
        this.container.addChild(this.waveLabel);

        // Timer Label
        this.timerLabel = new Laya.Label();
        this.timerLabel.fontSize = 12;
        this.timerLabel.color = "#aaaaaa";
        this.timerLabel.pos(GameConfig.VIEW_W - 70, 26);
        this.timerLabel.align = "right";
        this.container.addChild(this.timerLabel);

        // Coins Label
        this.coinsLabel = new Laya.Label();
        this.coinsLabel.fontSize = 14;
        this.coinsLabel.color = GameConfig.COLOR_COIN;
        this.coinsLabel.pos(GameConfig.VIEW_W - 70, 42);
        this.coinsLabel.align = "right";
        this.container.addChild(this.coinsLabel);

        // Kills Label
        this.killsLabel = new Laya.Label();
        this.killsLabel.fontSize = 14;
        this.killsLabel.color = "#ff6666";
        this.killsLabel.pos(GameConfig.VIEW_W - 70, 58);
        this.killsLabel.align = "right";
        this.container.addChild(this.killsLabel);
    }

    update(dt: number) {
        // HP Bar
        const hpPercent = Math.max(0, GameState.hp / GameState.maxHp);
        this.hpBarFill.scaleX = hpPercent;
        this.hpLabel.text = `${Math.ceil(GameState.hp)}/${GameState.maxHp}`;

        // Ammo
        if (GameState.isReloading) {
            this.ammoLabel.visible = false;
            this.reloadLabel.visible = true;
            this.reloadLabel.text = `RELOADING ${Math.floor(GameState.reloadProgress / GameConfig.RELOAD_TIME * 100)}%`;
        } else {
            this.ammoLabel.visible = true;
            this.reloadLabel.visible = false;
            this.ammoLabel.text = `🔫 ${GameState.bullets}/${GameConfig.MAGAZINE_SIZE}`;
        }

        // Wave
        this.waveLabel.text = `WAVE ${GameState.currentWave}/${GameConfig.WAVES.length}`;

        // Timer
        if (GameState.waveActive) {
            this.timerLabel.text = `${Math.ceil(GameState.waveTimer)}s`;
        } else if (GameState.inWaveBreak) {
            this.timerLabel.text = `SHOP ${Math.ceil(GameState.waveBreakTimer)}s`;
        } else {
            this.timerLabel.text = "";
        }

        // Coins
        this.coinsLabel.text = `💰 ${GameState.coins}`;

        // Kills
        this.killsLabel.text = `💀 ${GameState.kills}`;
    }

    showMessage(text: string, color: string = "#ffffff") {
        // Flash a message on screen
        const msg = new Laya.Label();
        msg.text = text;
        msg.fontSize = 20;
        msg.color = color;
        msg.centerX = 0;
        msg.centerY = 0;
        msg.zOrder = 400;
        this.container.addChild(msg);

        // Animate and remove
        Laya.Tween.to(msg, { alpha: 0, y: msg.y - 30 }, 1500, Laya.Ease.linear, Laya.Handler.create(this, () => {
            msg.destroy();
        }), 0, true);
    }

    destroy() {
        this.container.destroy();
    }
}

export default HUD;
