import GameConfig from "./GameConfig";
import GameState from "./GameState";
import Player from "./Player";

/**
 * Zombie Walker - green block enemy that chases player
 */
class Zombie {
    sprite: Laya.Sprite;
    graphics: Laya.Graphics;
    hpBarBg: Laya.Sprite;
    hpBarFill: Laya.Sprite;

    x: number;
    y: number;
    hp: number;
    maxHp: number;
    radius: number = GameConfig.WALKER_RADIUS;
    speed: number = GameConfig.WALKER_SPEED;
    damage: number = GameConfig.WALKER_DAMAGE;
    attackCooldown: number = 0;
    alive: boolean = true;

    constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.hp = GameConfig.WALKER_HP;
        this.maxHp = GameConfig.WALKER_HP;

        this.sprite = new Laya.Sprite();
        this.sprite.zOrder = 50;

        // Body graphics (green square)
        this.graphics = new Laya.Graphics();
        this.graphics.drawRect(-this.radius, -this.radius, this.radius * 2, this.radius * 2, GameConfig.COLOR_ZOMBIE);
        this.sprite.addChild(this.graphics);

        // HP bar
        this.hpBarBg = new Laya.Sprite();
        this.hpBarBg.graphics.drawRect(0, 0, this.radius * 2, 3, GameConfig.COLOR_HP_BG);
        this.hpBarBg.pos(-this.radius, -this.radius - 8);
        this.sprite.addChild(this.hpBarBg);

        this.hpBarFill = new Laya.Sprite();
        this.hpBarFill.graphics.drawRect(0, 0, this.radius * 2, 3, GameConfig.COLOR_HP_BAR);
        this.hpBarFill.pos(-this.radius, -this.radius - 8);
        this.sprite.addChild(this.hpBarFill);
    }

    update(dt: number, player: Player, allZombies: Zombie[]) {
        if (!this.alive) return;

        // Attack cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown -= dt;
        }

        // Move toward player
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 0) {
            const moveX = (dx / dist) * this.speed * dt;
            const moveY = (dy / dist) * this.speed * dt;
            this.x += moveX;
            this.y += moveY;
        }

        // Separation from other zombies
        for (const other of allZombies) {
            if (other === this || !other.alive) continue;
            const sepDx = this.x - other.x;
            const sepDy = this.y - other.y;
            const sepDist = Math.sqrt(sepDx * sepDx + sepDy * sepDy);
            if (sepDist < GameConfig.SEPARATION_RADIUS && sepDist > 0) {
                const pushForce = (GameConfig.SEPARATION_RADIUS - sepDist) * 0.5;
                this.x += (sepDx / sepDist) * pushForce * dt;
                this.y += (sepDy / sepDist) * pushForce * dt;
            }
        }

        // Separation from player (don't stack on top)
        const playerDx = this.x - player.x;
        const playerDy = this.y - player.y;
        const playerDist = Math.sqrt(playerDx * playerDx + playerDy * playerDy);
        if (playerDist < this.radius + player.radius + 5 && playerDist > 0) {
            const pushForce = (this.radius + player.radius + 5 - playerDist) * 0.3;
            this.x += (playerDx / playerDist) * pushForce;
            this.y += (playerDy / playerDist) * pushForce;
        }

        // Attack player when close
        if (playerDist < this.radius + player.radius && this.attackCooldown <= 0) {
            GameState.damagePlayer(this.damage);
            this.attackCooldown = GameConfig.WALKER_ATTACK_COOLDOWN;
        }

        // Update HP bar
        const hpPercent = this.hp / this.maxHp;
        this.hpBarFill.scaleX = hpPercent;
        this.hpBarFill.alpha = hpPercent < 1 ? 1 : 0;

        // World bounds
        this.x = Math.max(this.radius, Math.min(GameConfig.WORLD_W - this.radius, this.x));
        this.y = Math.max(this.radius, Math.min(GameConfig.WORLD_H - this.radius, this.y));
    }

    takeDamage(amount: number) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.alive = false;
            this.sprite.visible = false;
            GameState.addKill();
        }
    }

    get displayX(): number {
        return this.x;
    }

    get displayY(): number {
        return this.y;
    }

    destroy() {
        this.sprite.destroy();
    }
}

export default Zombie;
