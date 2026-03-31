import GameConfig from "./GameConfig";
import GameState from "./GameState";
import Zombie from "./Zombie";

/**
 * Wave Manager - handles zombie spawning and wave progression
 */
class WaveManager {
    private wave: number = 0;
    private waveTimer: number = 0;
    private spawnTimer: number = 0;
    private zombiesToSpawn: number = 0;
    private spawnInterval: number = 2.0; // seconds between spawns
    private active: boolean = false;

    // Callback when wave starts
    onWaveStart: ((waveNum: number, zombieCount: number) => void) | null = null;
    // Callback when wave ends
    onWaveEnd: (() => void) | null = null;
    // Callback to spawn zombie at position
    onSpawnZombie: ((x: number, y: number) => Zombie) | null = null;

    constructor() {
        this.reset();
    }

    reset() {
        this.wave = 0;
        this.waveTimer = 0;
        this.spawnTimer = 0;
        this.zombiesToSpawn = 0;
        this.active = false;
    }

    startWave(waveNum: number) {
        this.wave = waveNum;
        this.active = true;
        this.waveTimer = GameConfig.WAVE_DURATION;
        this.spawnTimer = 0;

        // Get zombie count for this wave
        const waveIndex = waveNum - 1; // 0-indexed
        this.zombiesToSpawn = GameConfig.WAVES[waveIndex] || GameConfig.WAVES[GameConfig.WAVES.length - 1];

        GameState.currentWave = waveNum;
        GameState.waveActive = true;
        GameState.zombiesRemaining = this.zombiesToSpawn;

        if (this.onWaveStart) {
            this.onWaveStart(waveNum, this.zombiesToSpawn);
        }
    }

    startWaveBreak() {
        this.active = false;
        GameState.inWaveBreak = true;
        GameState.waveBreakTimer = GameConfig.WAVE_BREAK;
    }

    update(dt: number): boolean {
        if (!this.active) return false;

        // Wave timer countdown
        this.waveTimer -= dt;

        // Spawn zombies
        if (this.zombiesToSpawn > 0) {
            this.spawnTimer -= dt;
            if (this.spawnTimer <= 0) {
                this.spawnZombie();
                this.spawnTimer = this.spawnInterval;
            }
        }

        // Check if wave should end
        if (this.waveTimer <= 0 && this.zombiesToSpawn <= 0) {
            this.endWave();
            return true; // Wave ended
        }

        return false;
    }

    private spawnZombie() {
        if (this.zombiesToSpawn <= 0) return;

        // Spawn at edge of world
        const edge = Math.floor(Math.random() * 4);
        let x: number, y: number;

        switch (edge) {
            case 0: // Top
                x = Math.random() * GameConfig.WORLD_W;
                y = -GameConfig.WALKER_RADIUS;
                break;
            case 1: // Right
                x = GameConfig.WORLD_W + GameConfig.WALKER_RADIUS;
                y = Math.random() * GameConfig.WORLD_H;
                break;
            case 2: // Bottom
                x = Math.random() * GameConfig.WORLD_W;
                y = GameConfig.WORLD_H + GameConfig.WALKER_RADIUS;
                break;
            default: // Left
                x = -GameConfig.WALKER_RADIUS;
                y = Math.random() * GameConfig.WORLD_H;
                break;
        }

        if (this.onSpawnZombie) {
            this.onSpawnZombie(x, y);
        }

        this.zombiesToSpawn--;
        GameState.zombiesRemaining = this.zombiesToSpawn;
    }

    private endWave() {
        this.active = false;
        GameState.waveActive = false;

        if (this.onWaveEnd) {
            this.onWaveEnd();
        }
    }

    isWaveActive(): boolean {
        return this.active;
    }

    getCurrentWave(): number {
        return this.wave;
    }

    getWaveTimer(): number {
        return Math.max(0, this.waveTimer);
    }

    getTotalWaves(): number {
        return GameConfig.WAVES.length;
    }

    getZombiesRemaining(): number {
        return this.zombiesToSpawn;
    }
}

export default WaveManager;
