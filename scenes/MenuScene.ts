import GameConfig from "../src/GameConfig";

/**
 * Menu Scene - Title screen
 */
class MenuScene extends Laya.Scene {
    private titleLabel: Laya.Label;
    private subtitleLabel: Laya.Label;
    private startButton: Laya.Button;
    private versionLabel: Laya.Label;

    constructor() {
        super();
        this.loadScene();
    }

    private loadScene() {
        this.bgColor = "#1a0f0a";

        // Title
        this.titleLabel = new Laya.Label();
        this.titleLabel.text = "WESTERN\nZOMBIE SIEGE";
        this.titleLabel.fontSize = 42;
        this.titleLabel.color = "#d4a574";
        this.titleLabel.bold = true;
        this.titleLabel.align = "center";
        this.titleLabel.valign = "middle";
        this.titleLabel.width = GameConfig.VIEW_W;
        this.titleLabel.height = 120;
        this.titleLabel.x = 0;
        this.titleLabel.y = 100;
        this.addChild(this.titleLabel);

        // Subtitle
        this.subtitleLabel = new Laya.Label();
        this.subtitleLabel.text = "Survive the undead frontier";
        this.subtitleLabel.fontSize = 16;
        this.subtitleLabel.color = "#8b7355";
        this.subtitleLabel.align = "center";
        this.subtitleLabel.width = GameConfig.VIEW_W;
        this.subtitleLabel.y = 230;
        this.addChild(this.subtitleLabel);

        // Draw decorative skulls
        const skullGfx = new Laya.Graphics();
        skullGfx.drawCircle(GameConfig.VIEW_W / 2, 300, 30, "#3a3a3a");
        skullGfx.drawCircle(GameConfig.VIEW_W / 2 - 10, 295, 5, "#1a0f0a");
        skullGfx.drawCircle(GameConfig.VIEW_W / 2 + 10, 295, 5, "#1a0f0a");
        skullGfx.drawRect(GameConfig.VIEW_W / 2 - 5, 308, 10, 5, "#1a0f0a");
        this.addChild(skullGfx);

        // Start button
        this.startButton = new Laya.Button();
        this.startButton.label = "TAP TO START";
        this.startButton.width = 180;
        this.startButton.height = 50;
        this.startButton.sizeGrid = "4,4,4,4";
        this.startButton.stateNum = 1;
        this.startButton.labelColors = "#ffffff";
        this.startButton.labelFont = "Arial";
        this.startButton.labelSize = 18;
        this.startButton.labelBold = true;
        this.startButton.bgColor = "#5c4033";
        this.startButton.x = (GameConfig.VIEW_W - 180) / 2;
        this.startButton.y = 380;
        this.addChild(this.startButton);

        // Instructions
        const instrLabel = new Laya.Label();
        instrLabel.text = "Hold to aim\nDrag to move\nRelease to auto-fire";
        instrLabel.fontSize = 14;
        instrLabel.color = "#666666";
        instrLabel.align = "center";
        instrLabel.lineSpacing = 6;
        instrLabel.width = GameConfig.VIEW_W;
        instrLabel.y = 450;
        this.addChild(instrLabel);

        // Version
        this.versionLabel = new Laya.Label();
        this.versionLabel.text = "v1.0 - LayaAir 2.x";
        this.versionLabel.fontSize = 10;
        this.versionLabel.color = "#444444";
        this.versionLabel.width = GameConfig.VIEW_W;
        this.versionLabel.align = "center";
        this.versionLabel.y = GameConfig.VIEW_H - 30;
        this.addChild(this.versionLabel);

        // Click handler
        this.startButton.on(Laya.Event.CLICK, this, this.onStartClick);
        this.on(Laya.Event.CLICK, this, this.onStageClick);
    }

    private onStartClick() {
        this.startGame();
    }

    private onStageClick() {
        // Start on any tap (if button not targeted)
    }

    private startGame() {
        // Access game through window or import
        (window as any).game && (window as any).game.startGame();
    }
}

export default MenuScene;
