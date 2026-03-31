import GameState from "../src/GameState";
import GameConfig from "../src/GameConfig";

class ShopScene extends Laya.Scene {
    constructor() {
        super();
        this.createShop();
    }

    private createShop(): void {
        this.bgColor = "rgba(0,0,0,0.85)";

        // Title
        const title = new Laya.Label();
        title.text = `WAVE ${GameState.currentWave + 1} COMPLETE!`;
        title.fontSize = 22;
        title.bold = true;
        title.color = "#f4a534";
        title.width = GameConfig.VIEW_W;
        title.align = "center";
        title.y = 30;
        this.addChild(title);

        // Gold display
        const goldLabel = new Laya.Label();
        goldLabel.text = `💰 Gold: ${GameState.coins}`;
        goldLabel.fontSize = 16;
        goldLabel.color = "#ffd700";
        goldLabel.width = GameConfig.VIEW_W;
        goldLabel.align = "center";
        goldLabel.y = 65;
        this.addChild(goldLabel);

        // Shop items
        const startY = 110;
        const itemHeight = 50;
        const cols = 2;
        const itemWidth = 120;
        const gap = 10;
        const totalW = cols * itemWidth + (cols - 1) * gap;
        const startX = (GameConfig.VIEW_W - totalW) / 2;

        for (let i = 0; i < GameConfig.SHOP_ITEMS.length; i++) {
            const item = GameConfig.SHOP_ITEMSEMS[i];
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = startX + col * (itemWidth + gap);
            const y = startY + row * (itemHeight + 10);

            const btn = new Laya.Button();
            btn.width = itemWidth;
            btn.height = itemHeight;
            btn.stateNum = 1;

            // Draw button background
            const canBuy = GameState.coins >= item.cost &&
                !(item.id === 'revive' && GameState.hasReviveToken);
            const bg = canBuy ? "#1a3a1a" : "#1a1a1a";
            const stroke = canBuy ? "#4a8a4a" : "#333333";

            btn.graphics.drawRect(0, 0, itemWidth, itemHeight, bg);
            btn.graphics.drawRect(0, 0, itemWidth, 2, stroke);
            btn.graphics.drawRect(0, itemHeight - 2, itemWidth, 2, stroke);
            btn.graphics.drawRect(0, 0, 2, itemHeight, stroke);
            btn.graphics.drawRect(itemWidth - 2, 0, 2, itemHeight, stroke);

            // Label
            const lbl = new Laya.Label();
            lbl.text = item.label;
            lbl.fontSize = 12;
            lbl.bold = true;
            lbl.color = canBuy ? "#ffffff" : "#555555";
            lbl.width = itemWidth - 10;
            lbl.align = "left";
            lbl.x = 8;
            lbl.y = 5;
            btn.addChild(lbl);

            // Cost
            const costLbl = new Laya.Label();
            costLbl.text = `${item.cost}G`;
            costLbl.fontSize = 12;
            costLbl.bold = true;
            costLbl.color = canBuy ? "#ffd700" : "#555555";
            costLbl.width = itemWidth - 10;
            costLbl.align = "right";
            costLbl.x = 0;
            costLbl.y = 5;
            btn.addChild(costLbl);

            // Description
            const descLbl = new Laya.Label();
            descLbl.text = item.description;
            descLbl.fontSize = 9;
            descLbl.color = canBuy ? "#aaaaaa" : "#444444";
            descLbl.width = itemWidth - 10;
            descLbl.align = "left";
            descLbl.x = 8;
            descLbl.y = 28;
            btn.addChild(descLbl);

            // Owned badge
            if (item.id === 'revive' && GameState.hasReviveToken) {
                const ownedLbl = new Laya.Label();
                ownedLbl.text = "OWNED";
                ownedLbl.fontSize = 9;
                ownedLbl.color = "#00ff88";
                ownedLbl.width = itemWidth;
                ownedLbl.align = "center";
                ownedLbl.y = itemHeight - 12;
                btn.addChild(ownedLbl);
            }

            btn.on(Laya.Event.CLICK, this, () => this.buyItem(item.id, item.cost));

            this.addChild(btn);
        }

        // Continue button
        const continueBtn = new Laya.Button();
        continueBtn.width = 150;
        continueBtn.height = 40;
        continueBtn.graphics.drawRect(0, 0, 150, 40, "#4a7c3f");
        continueBtn.graphics.drawRect(0, 0, 150, 2, "#ffffff");
        continueBtn.graphics.drawRect(0, 38, 150, 2, "#ffffff");
        continueBtn.graphics.drawRect(0, 0, 2, 40, "#ffffff");
        continueBtn.graphics.drawRect(148, 0, 2, 40, "#ffffff");

        const contLbl = new Laya.Label();
        contLbl.text = "▶ CONTINUE";
        contLbl.fontSize = 14;
        contLbl.bold = true;
        contLbl.color = "#ffffff";
        contLbl.width = 150;
        contLbl.align = "center";
        contLbl.y = 10;
        continueBtn.addChild(contLbl);

        continueBtn.x = (GameConfig.VIEW_W - 150) / 2;
        continueBtn.y = GameConfig.VIEW_H - 80;
        continueBtn.on(Laya.Event.CLICK, this, () => this.continueGame());
        this.addChild(continueBtn);

        // Auto-continue timer
        let timer = GameConfig.WAVE_BREAK;
        Laya.timer.frameLoop(1, this, () => {
            timer -= Laya.timer.delta / 1000;
            if (timer <= 0) {
                Laya.timer.clearAll(this);
                this.continueGame();
            }
        });
    }

    private buyItem(id: string, cost: number): void {
        if (GameState.coins < cost) return;
        if (id === 'revive' && GameState.hasReviveToken) return;

        GameState.coins -= cost;

        switch (id) {
            case 'ammo':
                GameState.bullets = GameConfig.MAGAZINE_SIZE;
                break;
            case 'hp':
                GameState.hp = Math.min(GameState.maxHp, GameState.hp + 20);
                break;
            case 'dmg':
                GameState.damageMultiplier += 0.1;
                break;
            case 'speed':
                GameState.speedMultiplier += 0.15;
                break;
            case 'revive':
                GameState.hasReviveToken = true;
                break;
        }

        // Refresh shop
        this.destroyChildren();
        this.createShop();
    }

    private continueGame(): void {
        Laya.timer.clearAll(this);
        if ((Laya as any).game) {
            (Laya as any).game.startGame();
        }
    }
}

export default ShopScene;
