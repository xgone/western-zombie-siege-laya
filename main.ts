import GameState from "./src/GameState";
import MenuScene from "./scenes/MenuScene";
import GameScene from "./scenes/GameScene";
import ShopScene from "./scenes/ShopScene";
import GameOverScene from "./scenes/GameOverScene";
import VictoryScene from "./scenes/VictoryScene";
import GameConfig from "./src/GameConfig";

declare global {
    interface Window {
        Config: any;
        GameConfig: typeof GameConfig;
    }
}

class Game {
    private currentScene: any = null;

    constructor() {
        // Initialize Laya
        Laya.init(GameConfig.WORLD_W, GameConfig.WORLD_H, Laya.WebGL);
        Laya.stage.scaleMode = Laya.Stage.SCALE_SHOWALL;
        Laya.stage.screenMode = Laya.Stage.SCREEN_VERTICAL;
        Laya.stage.alignH = Laya.Stage.ALIGN_CENTER;
        Laya.stage.alignV = Laya.Stage.ALIGN_MIDDLE;
        Laya.stage.bgColor = "#1a0f0a";

        // Reusable graphics objects for performance
        Laya.stage.cacheAs = "normal";

        // Start with menu
        this.showMenu();
    }

    showMenu() {
        this.switchScene(MenuScene);
    }

    startGame() {
        GameState.reset();
        this.switchScene(GameScene);
    }

    openShop() {
        this.switchScene(ShopScene);
    }

    showGameOver() {
        this.switchScene(GameOverScene);
    }

    showVictory() {
        this.switchScene(VictoryScene);
    }

    private switchScene(sceneClass: new () => any) {
        if (this.currentScene) {
            this.currentScene.destroy();
            this.currentScene = null;
        }
        Laya.stage.removeChildren();
        this.currentScene = new sceneClass();
        Laya.stage.addChild(this.currentScene);
    }
}

// Start game when DOM is ready
new Game();
