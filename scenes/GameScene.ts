import GameConfig from "./GameConfig";

/**
 * GameScene - Main gameplay scene
 */
class GameScene extends Laya.Scene {
    private player: any = null;
    private zombies: any[] = [];
    private bullets: any[] = [];
    private coins: any[] = [];
    private obstacles: any[] = [];
    private particles: any[] = [];

    // Camera offset for world scrolling
    private cameraX: number = 0;
    private cameraY: number = 0;

    // Touch tracking
    private touchDown: boolean = false;
    private touchStartX: number = 0;
    private touchStartY: number = 0;

    // World boundaries
    private worldWidth: number = GameConfig.WORLD_W;
    private worldHeight: number = GameConfig.WORLD_H;

    constructor() {
        super();
        this.createGame();
    }

    private createGame(): void {
        // Set background color
        this.bgColor = "#1a0f00";

        // Generate world
        this.generateWorld();
        this.generateObstacles();

        // Create player at world center
        this.createPlayer();

        // Initialize camera at player position
        this.cameraX = this.worldWidth / 2;
        this.cameraY = this.worldHeight / 2;

        // Start first wave
        GameState.currentWave = 0;
        GameState.startWave();

        // Setup input
        this.setupInput();

        // Start game loop
        Laya.timer.frameLoop(1, this, this.update);
    }

    private generateWorld(): void {
        // Ground
        const ground = new Laya.Sprite();
        ground.graphics.drawRect(0, 0, this.worldWidth, this.worldHeight, "#8b6914");
        ground.x = 0;
        ground.y = 0;
        this.addChild(ground);

        // Road (vertical in portrait)
        const road = new Laya.Sprite();
        road.graphics.drawRect(this.worldWidth * 0.4, 0, this.worldWidth * 0.2, this.worldHeight, "#9b7924");
        road.zOrder = -1;
        this.addChild(road);

        // Road dashes
        for (let y = 0; y < this.worldHeight; y += 40) {
            const dash = new Laya.Sprite();
            dash.graphics.drawRect(this.worldWidth * 0.48, y, this.worldWidth * 0.04, 3, "#7b5910");
            dash.zOrder = -1;
            this.addChild(dash);
        }
    }

    private generateObstacles(): void {
        const positions = [
            { x: 80, y: 200 }, { x: 440, y: 200 },
            { x: 80, y: 700 }, { x: 440, y: 700 },
            { x: 200, y: 120 }, { x: 200, y: 826 },
            { x: 160, y: 420 }, { x: 350, y: 420 },
            { x: 120, y: 500 }, { x: 400, y: 500 },
            { x: 250, y: 300 }, { x: 250, y: 640 },
        ];

        for (const pos of positions) {
            const obstacle = new Laya.Sprite();
            obstacle.graphics.drawRect(pos.x, pos.y, 22, 22, "#6b3a1a");
            obstacle.graphics.drawRect(pos.x + 2, pos.y + 2, 18, 3, "#8b5a2a");
            this.addChild(obstacle);
        }
    }

    private createPlayer(): void {
        const player = new Laya.Sprite();
        player.name = "player";

        // Player body (circle)
        player.graphics.drawCircle(0, 0, GameConfig.PLAYER_RADIUS, GameConfig.COLOR_PLAYER);

        // Player head (smaller circle on top)
        player.graphics.drawCircle(0, -8, 6, "#e8c090");

        // Hat (dark circle on very top)
        player.graphics.drawCircle(0, -14, 5, GameConfig.COLOR_HAT);

        // Hat brim (line)
        player.graphics.drawLine(-7, -11, 7, -11, GameConfig.COLOR_HAT, 2);

        // Gun arm (will rotate toward aim)
        player.rotation = 0;

        // Position at world center
        player.x = this.worldWidth / 2;
        player.y = this.worldHeight / 2;

        // Size for reference
        player.size(GameConfig.PLAYER_RADIUS * 2 + 10, GameConfig.PLAYER_RADIUS * 2 + 20);

        this.addChild(player);
        this.player = player;
    }

    private setupInput(): void {
        this.on(Laya.Event.MOUSE_DOWN, this, this.onTouchStart);
        this.on(Laya.Event.MOUSE_MOVE, this, this.onTouchMove);
        this.on(Laya.Event.MOUSE_UP, this, this.onTouchEnd);
        this.on(Laya.Event.MOUSE_OUT, this, this.onTouchEnd);

        // Also support touch events for mobile
        Laya.stage.on(Laya.Event.MOUSE_DOWN, this, this.onTouchStart);
        Laya.stage.on(Laya.Event.MOUSE_MOVE, this, this.onTouchMove);
        Laya.stage.on(Laya.Event.MOUSE_UP, this, this.onTouchEnd);
    }

    private onTouchStart(e: Laya.Event): void {
        const pos = this.getMousePosition();
        this.touchDown = true;
        this.touchStartX = pos.x;
        this.touchStartY = pos.y;
        GameState.isHolding = true;
    }

    private onTouchMove(e: Laya.Event): void {
        if (!this.touchDown) return;
        const pos = this.getMousePosition();
        this.touchStartX = pos.x;
        this.touchStartY = pos.y;
    }

    private onTouchEnd(e: Laya.Event): void {
        this.touchDown = false;
        GameState.isHolding = false;
    }

    private getMousePosition(): Laya.Point {
        return new Laya.Point(Laya.stage.mouseX, Laya.stage.mouseY);
    }

    private update(): void {
        const dt = Laya.timer.delta / 1000; // Convert to seconds

        // Update game state
        if (!GameState.gameOver && !GameState.victory) {
            this.updatePlayer(dt);
            this.updateZombies(dt);
            this.updateBullets(dt);
            this.updateCoins(dt);
            this.updateParticles(dt);
            this.updateWave(dt);
            this.updateCamera();
            this.applyCameraOffset();
            this.updateUI();
        }
    }

    private updatePlayer(dt: number): void {
        const player = this.player;
        if (!player) return;

        // Calculate aim angle from touch position
        if (GameState.isHolding) {
            // Convert screen touch to world coordinates
            const screenX = Laya.stage.mouseX;
            const screenY = Laya.stage.mouseY;
            const worldTouchX = screenX + this.cameraX - GameConfig.VIEW_W / 2;
            const worldTouchY = screenY + this.cameraY - GameConfig.VIEW_H / 2;

            // Aim angle points from player toward touch
            const aimAngle = Math.atan2(
                worldTouchY - player.y,
                worldTouchX - player.x
            );
            GameState.aimAngle = aimAngle;

            // Move in opposite direction of aim (pull-back)
            const moveAngle = aimAngle + Math.PI;
            const speed = GameConfig.PLAYER_SPEED * GameState.speedMultiplier * dt;

            const newX = player.x + Math.cos(moveAngle) * speed;
            const newY = player.y + Math.sin(moveAngle) * speed;

            // World bounds check
            player.x = Math.max(20, Math.min(this.worldWidth - 20, newX));
            player.y = Math.max(20, Math.min(this.worldHeight - 20, newY));

            // Rotate player sprite toward aim direction
            player.rotation = aimAngle * (180 / Math.PI);

            // Auto-fire
            this.fireBullet();
        } else {
            // Auto-fire at nearest zombie when not aiming
            this.autoFireNearest();
        }

        // Reload progress
        if (GameState.isReloading) {
            GameState.reloadProgress += dt;
            if (GameState.reloadProgress >= GameConfig.RELOAD_TIME) {
                GameState.bullets = GameConfig.MAGAZINE_SIZE;
                GameState.isReloading = false;
                GameState.reloadProgress = 0;
            }
        }

        // Invincibility timer
        if (GameState.invincibleTimer > 0) {
            GameState.invincibleTimer -= dt;
            // Flash effect
            player.alpha = (Math.floor(GameState.invincibleTimer * 10) % 2 === 0) ? 0.3 : 1;
        } else {
            player.alpha = 1;
        }
    }

    private fireBullet(): void {
        // Rate limiting
        const now = Laya.Browser.now();
        if (GameState.lastShotTime && now - GameState.lastShotTime < 1000 / GameConfig.FIRE_RATE) {
            return;
        }

        if (GameState.bullets <= 0) {
            // Start reload
            if (!GameState.isReloading) {
                GameState.isReloading = true;
                GameState.reloadProgress = 0;
            }
            return;
        }

        GameState.lastShotTime = now;
        GameState.bullets--;

        const player = this.player;
        const bullet = new Laya.Sprite();
        bullet.graphics.drawCircle(0, 0, GameConfig.BULLET_RADIUS, GameConfig.COLOR_BULLET);
        bullet.x = player.x + Math.cos(GameState.aimAngle) * 15;
        bullet.y = player.y + Math.sin(GameState.aimAngle) * 15;

        // Store velocity
        bullet.userData = {
            vx: Math.cos(GameState.aimAngle) * GameConfig.BULLET_SPEED * 60,
            vy: Math.sin(GameState.aimAngle) * GameConfig.BULLET_SPEED * 60,
            damage: GameConfig.BULLET_DAMAGE * GameState.damageMultiplier,
            life: 60
        };

        this.addChild(bullet);
        this.bullets.push(bullet);
    }

    private autoFireNearest(): void {
        if (this.zombies.length === 0) return;

        // Find nearest zombie
        const player = this.player;
        let nearest: any = null;
        let nearestDist = Infinity;

        for (const z of this.zombies) {
            const d = Math.hypot(z.x - player.x, z.y - player.y);
            if (d < nearestDist) {
                nearestDist = d;
                nearest = z;
            }
        }

        if (nearest) {
            GameState.aimAngle = Math.atan2(nearest.y - player.y, nearest.x - player.x);
            player.rotation = GameState.aimAngle * (180 / Math.PI);
            this.fireBullet();
        }
    }

    private updateBullets(dt: number): void {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            const ud = b.userData;

            b.x += ud.vx * dt;
            b.y += ud.vy * dt;
            ud.life--;

            // Remove if out of bounds or expired
            if (b.x < -20 || b.x > this.worldWidth + 20 ||
                b.y < -20 || b.y > this.worldHeight + 20 ||
                ud.life <= 0) {
                b.removeSelf();
                this.bullets.splice(i, 1);
                continue;
            }

            // Check collision with zombies
            for (let j = this.zombies.length - 1; j >= 0; j--) {
                const z = this.zombies[j];
                const dist = Math.hypot(b.x - z.x, b.y - z.y);

                if (dist < GameConfig.WALKER_RADIUS + GameConfig.BULLET_RADIUS) {
                    z.userData.hp -= ud.damage;

                    // Hit effect
                    this.spawnParticles(b.x, b.y, "#ffaa00", 4);

                    b.removeSelf();
                    this.bullets.splice(i, 1);

                    if (z.userData.hp <= 0) {
                        this.spawnCoins(z.x, z.y, 3);
                        this.spawnParticles(z.x, z.y, z.userData.color, 10);
                        z.removeSelf();
                        this.zombies.splice(j, 1);
                        GameState.kills++;
                        GameState.zombiesRemaining--;
                    }
                    break;
                }
            }
        }
    }

    private updateZombies(dt: number): void {
        const player = this.player;

        for (const z of this.zombies) {
            const ud = z.userData;

            // Move toward player
            const angle = Math.atan2(player.y - z.y, player.x - z.x);
            let newX = z.x + Math.cos(angle) * ud.speed * dt;
            let newY = z.y + Math.sin(angle) * ud.speed * dt;

            // World bounds
            newX = Math.max(-20, Math.min(this.worldWidth + 20, newX));
            newY = Math.max(-20, Math.min(this.worldHeight + 20, newY));

            // Separation from player (don't overlap)
            const distToPlayer = Math.hypot(newX - player.x, newY - player.y);
            const minDist = GameConfig.WALKER_RADIUS + GameConfig.PLAYER_RADIUS + 4;
            if (distToPlayer < minDist && distToPlayer > 0) {
                const pushAngle = Math.atan2(newY - player.y, newX - player.x);
                newX = player.x + Math.cos(pushAngle) * minDist;
                newY = player.y + Math.sin(pushAngle) * minDist;
            }

            z.x = newX;
            z.y = newY;

            // Attack player
            if (distToPlayer < GameConfig.WALKER_RADIUS + GameConfig.PLAYER_RADIUS &&
                ud.attackCooldown <= 0 &&
                GameState.invincibleTimer <= 0) {

                GameState.hp -= ud.damage;
                GameState.invincibleTimer = GameConfig.INVINCIBLE_TIME;
                ud.attackCooldown = GameConfig.WALKER_ATTACK_COOLDOWN;

                this.spawnParticles(player.x, player.y, "#ff0000", 6);

                if (GameState.hp <= 0) {
                    if (GameState.hasReviveToken && !GameState.usedRevive) {
                        GameState.hp = GameState.maxHp;
                        GameState.usedRevive = true;
                        this.spawnParticles(player.x, player.y, "#00ff88", 12);
                    } else {
                        GameState.gameOver = true;
                        this.onGameOver();
                    }
                }
            }

            // Update attack cooldown
            if (ud.attackCooldown > 0) {
                ud.attackCooldown -= dt;
            }
        }

        // Zombie-zombie separation
        for (let i = 0; i < this.zombies.length; i++) {
            for (let j = i + 1; j < this.zombies.length; j++) {
                const za = this.zombies[i];
                const zb = this.zombies[j];
                const dist = Math.hypot(za.x - zb.x, za.y - zb.y);
                const minZDist = GameConfig.WALKER_RADIUS * 2 + 4;
                if (dist < minZDist && dist > 0) {
                    const pushAngle = Math.atan2(za.y - zb.y, za.x - zb.x);
                    const pushDist = (minZDist - dist) / 2;
                    za.x += Math.cos(pushAngle) * pushDist;
                    za.y += Math.sin(pushAngle) * pushDist;
                    zb.x -= Math.cos(pushAngle) * pushDist;
                    zb.y -= Math.sin(pushAngle) * pushDist;
                }
            }
        }
    }

    private updateCoins(dt: number): void {
        const player = this.player;
        for (let i = this.coins.length - 1; i >= 0; i--) {
            const c = this.coins[i];
            const ud = c.userData;

            // Gravity
            ud.vy += 200 * dt;
            c.y += ud.vy * dt;
            ud.life--;

            if (ud.life <= 0) {
                c.removeSelf();
                this.coins.splice(i, 1);
                continue;
            }

            // Pickup
            const dist = Math.hypot(c.x - player.x, c.y - player.y);
            if (dist < 20) {
                GameState.coins += ud.value;
                c.removeSelf();
                this.coins.splice(i, 1);
            }
        }
    }

    private updateParticles(dt: number): void {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            const ud = p.userData;
            p.x += ud.vx * dt;
            p.y += ud.vy * dt;
            ud.vy += 50 * dt;
            ud.life--;

            if (ud.life <= 0) {
                p.removeSelf();
                this.particles.splice(i, 1);
            }
        }
    }

    private updateWave(dt: number): void {
        if (GameState.inWaveBreak) {
            GameState.waveBreakTimer -= dt;
            if (GameState.waveBreakTimer <= 0) {
                GameState.inWaveBreak = false;
                GameState.startWave();
            }
            return;
        }

        GameState.waveTimer -= dt;

        // Spawn zombies
        if (GameState.zombiesRemaining < GameState.getTargetZombies() &&
            Math.random() < dt * 0.8) {
            this.spawnZombie();
        }

        // Wave complete
        if (GameState.waveTimer <= 0) {
            if (GameState.currentWave >= 2) {
                GameState.victory = true;
                this.onVictory();
            } else {
                GameState.currentWave++;
                GameState.inWaveBreak = true;
                GameState.waveBreakTimer = GameConfig.WAVE_BREAK;
                // Open shop
                GameState.openShop();
            }
        }
    }

    private spawnZombie(): void {
        const side = Math.floor(Math.random() * 4);
        let x, y;

        switch (side) {
            case 0: x = Math.random() * this.worldWidth; y = -20; break;
            case 1: x = this.worldWidth + 20; y = Math.random() * this.worldHeight; break;
            case 2: x = Math.random() * this.worldWidth; y = this.worldHeight + 20; break;
            case 3: x = -20; y = Math.random() * this.worldHeight; break;
        }

        const zombie = new Laya.Sprite();
        zombie.graphics.drawRect(
            -GameConfig.WALKER_RADIUS, -GameConfig.WALKER_RADIUS,
            GameConfig.WALKER_RADIUS * 2, GameConfig.WALKER_RADIUS * 2,
            GameConfig.COLOR_ZOMBIE
        );
        // Eyes
        zombie.graphics.drawRect(-4, -GameConfig.WALKER_RADIUS + 2, 3, 3, "#ff0000");
        zombie.graphics.drawRect(1, -GameConfig.WALKER_RADIUS + 2, 3, 3, "#ff0000");

        zombie.x = x;
        zombie.y = y;

        const waveScale = 1 + GameState.currentWave * 0.05;
        zombie.userData = {
            hp: GameConfig.WALKER_HP * waveScale,
            maxHp: GameConfig.WALKER_HP * waveScale,
            speed: GameConfig.WALKER_SPEED * (1 + GameState.currentWave * 0.01),
            damage: GameConfig.WALKER_DAMAGE,
            attackCooldown: 0,
            color: GameConfig.COLOR_ZOMBIE
        };

        this.addChild(zombie);
        this.zombies.push(zombie);
        GameState.zombiesRemaining++;
    }

    private spawnCoins(x: number, y: number, count: number): void {
        for (let i = 0; i < count; i++) {
            const coin = new Laya.Sprite();
            coin.graphics.drawCircle(0, 0, 4, GameConfig.COLOR_COIN);
            coin.x = x + (Math.random() - 0.5) * 10;
            coin.y = y + (Math.random() - 0.5) * 10;
            coin.userData = { vx: (Math.random() - 0.5) * 100, vy: -100 - Math.random() * 50, life: 200, value: 1 };
            this.addChild(coin);
            this.coins.push(coin);
        }
    }

    private spawnParticles(x: number, y: number, color: string, count: number): void {
        for (let i = 0; i < count; i++) {
            const p = new Laya.Sprite();
            p.graphics.drawRect(-2, -2, 4, 4, color);
            p.x = x;
            p.y = y;
            p.userData = {
                vx: (Math.random() - 0.5) * 200,
                vy: (Math.random() - 0.5) * 200,
                life: 15 + Math.random() * 15
            };
            this.addChild(p);
            this.particles.push(p);
        }
    }

    private updateCamera(): void {
        const player = this.player;
        // Smooth follow
        this.cameraX += (player.x - this.cameraX) * GameConfig.CAMERA_LERP;
        this.cameraY += (player.y - this.cameraY) * GameConfig.CAMERA_LERP;

        // Clamp camera to world bounds
        this.cameraX = Math.max(GameConfig.VIEW_W / 2, Math.min(this.worldWidth - GameConfig.VIEW_W / 2, this.cameraX);
        this.cameraY = Math.max(GameConfig.VIEW_H / 2, Math.min(this.worldHeight - GameConfig.VIEW_H / 2, this.cameraY));
    }

    private applyCameraOffset(): void {
        const offsetX = this.cameraX - GameConfig.VIEW_W / 2;
        const offsetY = this.cameraY - GameConfig.VIEW_H / 2;

        for (const obj of [...this.zombies, ...this.bullets, ...this.coins, ...this.particles]) {
            if (obj && obj.graphics) {
                obj.x -= offsetX;
                obj.y -= offsetY;
            }
        }

        if (this.player) {
            this.player.x -= offsetX;
            this.player.y -= offsetY;
        }
    }

    private updateUI(): void {
        // Update HUD labels if they exist
        const waveLabel = this.getChildByName("waveLabel") as Laya.Label;
        const hpLabel = this.getChildByName("hpLabel") as Laya.Label;
        const coinLabel = this.getChildByName("coinLabel") as Laya.Label;
        const timerLabel = this.getChildByName("timerLabel") as Laya.Label;

        if (waveLabel) waveLabel.text = `WAVE ${GameState.currentWave + 1}`;
        if (hpLabel) hpLabel.text = `❤️ ${Math.max(0, GameState.hp)}`;
        if (coinLabel) coinLabel.text = `💰 ${GameState.coins}`;
        if (timerLabel) timerLabel.text = this.formatTime(GameState.waveTimer);
    }

    private formatTime(seconds: number): string {
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    }

    private onGameOver(): void {
        // Notify parent to switch scene
        if (this.parent) {
            (Laya as any).game && (Laya as any).game.showGameOver();
        }
    }

    private onVictory(): void {
        if (this.parent) {
            (Laya as any).game && (Laya as any).game.showVictory();
        }
    }
}

export default GameScene;
