import GameState from "../src/GameState";
import GameConfig from "../src/GameConfig";

class VictoryScene extends Laya.Scene {
    constructor() {
        super();
        this.createUI();
    }

    private createUI(): void {
        this.bgColor = "rgba(0,0,0,0.88)";

        // Title
        const title = new Laya.Label();
        title.text = "TOWN SAVED!";
        title.fontSize = 32;
        title.bold = true;
        title.color = "#f4a534";
        title.width = GameConfig.VIEW_W;
        title.align = "center";
        title.y = GameConfig.VIEW_H / 2 - 70;
        this.addChild(title);

        // Stats
        const statsY = GameConfig.VIEW_H / 2 - 10;
        const stats = [
            `Total Kills: ${GameState.kills}`,
            `Gold Earned: ${GameState.totalCoins}`
        ];

        for (let i = 0; i < stats.length; i++) {
            const lbl = new Laya.Label();
            lbl.text = stats[i];
            lbl.fontSize = 14;
            lbl.color = "#aaaaaa";
            lbl.width = GameConfig.VIEW_W;
            lbl.align = "center";
            lbl.y = statsY + i * 22;
            this.addChild(lbl);
        }

        // Play Again button
        const btn = new Laya.Button();
        btn.width = 160;
        btn.height = 40;
        btn.graphics.drawRect(0, 0, 160, 40, "#4a7c3f");
        btn.graphics.drawRect(0, 0, 160, 2, "#ffffff");
        btn.graphics.drawRect(0, 38, 160, 2, "#ffffff");
        btn.graphics.drawRect(0, 0, 2, 40, "#ffffff");
        btn.graphics.drawRect(158, 0, 2, 40, "#ffffff");

        const lbl = new Laya.Label();
        lbl.text = "▶ PLAY AGAIN";
        lbl.fontSize = 14;
        lbl.bold = true;
        lbl.color = "#ffffff";
        lbl.width = 160;
        lbl.align = "center";
        lbl.y = 11;
        btn.addChild(lbl);

        btn.x = (GameConfig.VIEW_W - 160) / 2;
        btn.y = GameConfig.VIEW_H / 2 + 60;
        btn.on(Laya.Event.CLICK, this, () => {
            if ((Laya as any).game) (Laya as any).game.startGame();
        });
        this.addChild(btn);
    }
}

export default VictoryScene;
