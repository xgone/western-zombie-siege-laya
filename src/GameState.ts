import GameConfig from "./GameConfig";

/**
 * Central game state management
 */
class GameState {
    // Player state
    static hp: number = GameConfig.PLAYER_HP;
    static maxHp: number = GameConfig.PLAYER_HP;
    static coins: number = 0;
    static kills: number = 0;
    static bullets: number = GameConfig.MAGAZINE_SIZE;
    static isReloading: boolean = false;
    static reloadProgress: number = 0;

    // Wave state
    static currentWave: number = 0;     // 0-indexed
    static waveTimer: number = 0;
    static zombiesRemaining: number = 0;
    static waveActive: boolean = false;
    static waveBreakTimer: number = 0;
    static inWaveBreak: boolean = false;

    // Player modifiers (from shop)
    static damageMultiplier: number = 1.0;
    static speedMultiplier: number = 1.0;
    static hasReviveToken: boolean = false;
    static usedRevive: boolean = false;

    // Game flow
    static gameOver: boolean = false;
    static victory: boolean = false;
    static paused: boolean = false;

    // Input state
    static isHolding: boolean = false;
    static touchStartX: number = 0;
    static touchStartY: number = 0;
    static touchCurrentX: number = 0;
    static touchCurrentY: number = 0;
    static aimAngle: number = 0;
    static moveAngle: number = 0;

    // Invincibility
    static invincibleTimer: number = 0;

    // Timing
    static lastShotTime: number = 0;
    static totalCoins: number = 0;

    static startWave() {
        this.waveTimer = GameConfig.WAVE_DURATION;
        this.waveActive = true;
        this.zombiesRemaining = 0;
    }

    static getTargetZombies(): number {
        return GameConfig.WAVES[Math.min(this.currentWave, GameConfig.WAVES.length - 1)];
    }

    static openShop() {
        this.inWaveBreak = true;
        this.waveBreakTimer = GameConfig.WAVE_BREAK;
    }

    static reset() {
        this.hp = GameConfig.PLAYER_HP;
        this.maxHp = GameConfig.PLAYER_HP;
        this.coins = 0;
        this.kills = 0;
        this.bullets = GameConfig.MAGAZINE_SIZE;
        this.isReloading = false;
        this.reloadProgress = 0;
        this.currentWave = 0;
        this.waveTimer = 0;
        this.zombiesRemaining = 0;
        this.waveActive = false;
        this.waveBreakTimer = 0;
        this.inWaveBreak = false;
        this.damageMultiplier = 1.0;
        this.speedMultiplier = 1.0;
        this.hasReviveToken = false;
        this.usedRevive = false;
        this.gameOver = false;
        this.victory = false;
        this.paused = false;
        this.isHolding = false;
        this.invincibleTimer = 0;
        this.lastShotTime = 0;
        this.totalCoins = this.coins; // save for stats
    }

    static addCoins(amount: number) {
        this.coins += amount;
        this.totalCoins += amount;
    }

    static spendCoins(amount: number): boolean {
        if (this.coins >= amount) {
            this.coins -= amount;
            return true;
        }
        return false;
    }

    static addKill() {
        this.kills++;
    }

    static damagePlayer(amount: number) {
        if (this.invincibleTimer > 0) return;

        this.hp -= amount;
        this.invincibleTimer = GameConfig.INVINCIBLE_TIME;

        if (this.hp <= 0) {
            if (this.hasReviveToken && !this.usedRevive) {
                this.hp = this.maxHp * 0.5;
                this.usedRevive = true;
            } else {
                this.hp = 0;
                this.gameOver = true;
            }
        }
    }

    static fireBullet(): boolean {
        if (this.isReloading) return false;
        if (this.bullets <= 0) {
            this.startReload();
            return false;
        }
        this.bullets--;
        return true;
    }

    static startReload() {
        if (this.isReloading) return;
        this.isReloading = true;
        this.reloadProgress = 0;
    }

    static updateReload(dt: number) {
        if (!this.isReloading) return;
        this.reloadProgress += dt;
        if (this.reloadProgress >= GameConfig.RELOAD_TIME) {
            this.bullets = GameConfig.MAGAZINE_SIZE;
            this.isReloading = false;
            this.reloadProgress = 0;
        }
    }

    static update(dt: number) {
        if (this.invincibleTimer > 0) {
            this.invincibleTimer -= dt;
        }
        this.updateReload(dt);
    }
}

export default GameState;
