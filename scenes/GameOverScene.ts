import GameState from "../src/GameState";
import GameConfig from "../src/GameConfig";

class GameOverScene extends Laya.Scene {
    constructor() {
        super();
        this.createUI();
    }

    private createUI(): void {
        this.bgColor = "rgba(0,0,0,0.88)";

        // Title
        const title = new Laya.Label();
        title.text = "YOU DIED";
        title.fontSize = 36;
        title.bold = true;
        title.color = "#cc2222";
        title.width = GameConfig.VIEW_W;
        title.align = "center";
        title.y = GameConfig.VIEW_H / 2 - 80;
        this.addChild(title);

        // Stats
        const statsY = GameConfig.VIEW_H / 2 - 20;
        const stats = [
            `Wave Reached: ${GameState.currentWave + 1}`,
            `Zombies Killed: ${GameState.kills}`,
            `Gold Earned: ${GameState.coins}`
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
        this.createButton("▶ PLAY AGAIN", "#4a7c3f", () => {
            if ((Laya as any).game) (Laya as any).game.startGame();
        }, GameConfig.VIEW_H / 2 + 80);

        // Menu button
        this.createButton("☰ MENU", "#444444", () => {
            if ((Laya as any).game) (Laya as any).game.showMenu();
        }, GameConfig.VIEW_H / 2 + 130);
    }

    private createButton(text: string, color: string, onClick: () => void, y: number): void {
        const btn = new Laya.Button();
        btn.width = 150;
        btn.height = 36;
        btn.graphics.drawRect(0, 0, 150, 36, color);
        btn.graphics.drawRect(0, 0, 150, 2, "#ffffff");
        btn.graphics.drawRect(0, 34, 150, 2, "#ffffff");
        btn.graphics.drawRect(0, 0, 2, 36, "#ffffff");
        btn.graphics.drawRect(148, 0, 2, 36, "#ffffff");

        const lbl = new Laya.Label();
        lbl.text = text;
        lbl.fontSize = 13;
        lbl.bold = true;
        lbl.color = "#ffffff";
        lbl.width = 150;
        lbl.align = "center";
        lbl.y = 9;
        btn.addChild(lbl);

        btn.x = (GameConfig.VIEW_W - 150) / 2;
        btn.y = y;
        btn.on(Laya.Event.CLICK, this, onClick);
        this.addChild(btn);
    }
}

export default GameOverScene;
