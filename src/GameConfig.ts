/**
 * Global game configuration constants
 * Matches the original HTML5 Canvas implementation exactly
 */
class GameConfig {
    // World dimensions
    static readonly VIEW_W: number = 270;
    static readonly VIEW_H: number = 480;
    static readonly WORLD_W: number = 540;
    static readonly WORLD_H: number = 960;

    // Player settings
    static readonly PLAYER_SPEED: number = 80;       // px/s
    static readonly PLAYER_RADIUS: number = 12;
    static readonly PLAYER_HP: number = 100;
    static readonly INVINCIBLE_TIME: number = 0.5;  // seconds

    // Weapon settings (Revolver)
    static readonly MAGAZINE_SIZE: number = 6;
    static readonly RELOAD_TIME: number = 1.5;       // seconds
    static readonly FIRE_RATE: number = 1.5;         // shots per second (cooldown)
    static readonly BULLET_SPEED: number = 14;        // px per frame (at 60fps ~840px/s)
    static readonly BULLET_DAMAGE: number = 15;
    static readonly BULLET_RADIUS: number = 4;

    // Zombie Walker settings
    static readonly WALKER_HP: number = 30;
    static readonly WALKER_SPEED: number = 75;       // px/s
    static readonly WALKER_DAMAGE: number = 10;
    static readonly WALKER_RADIUS: number = 14;
    static readonly WALKER_ATTACK_COOLDOWN: number = 1.0; // seconds
    static readonly SEPARATION_RADIUS: number = 28;  // push apart when closer

    // Wave settings
    static readonly WAVE_DURATION: number = 45;       // seconds per wave
    static readonly WAVE_BREAK: number = 8;           // seconds between waves
    static readonly WAVES: number[] = [5, 8, 10];     // zombies per wave

    // Coin settings
    static readonly COIN_RADIUS: number = 8;
    static readonly COIN_VALUE: number = 5;

    // Camera
    static readonly CAMERA_LERP: number = 0.1;        // smooth follow factor

    // Colors
    static readonly COLOR_PLAYER: string = "#d4a574";  // tan/western skin
    static readonly COLOR_HAT: string = "#4a3728";     // dark brown hat
    static readonly COLOR_ZOMBIE: string = "#3a5a3a";  // sickly green
    static readonly COLOR_ZOMBIE_DAMAGED: string = "#2a3a2a";
    static readonly COLOR_BULLET: string = "#ffcc00";  // golden bullet
    static readonly COLOR_CROSSHAIR: string = "#ff8c00"; // orange
    static readonly COLOR_HP_BAR: string = "#ff3333";
    static readonly COLOR_HP_BG: string = "#333333";
    static readonly COLOR_COIN: string = "#ffd700";     // gold

    // Shop items
    static readonly SHOP_ITEMS: ShopItem[] = [
        { id: 'ammo', label: 'Ammo Crate', cost: 10, description: '+6 bullets' },
        { id: 'hp', label: 'HP +20', cost: 15, description: 'Restore 20 HP' },
        { id: 'dmg', label: 'Damage +10%', cost: 20, description: '+10% bullet damage' },
        { id: 'speed', label: 'Speed +15%', cost: 15, description: '+15% move speed' },
        { id: 'revive', label: 'Revive Token', cost: 30, description: 'Auto-revive once' },
    ];

    // Obstacle settings
    static readonly OBSTACLE_COLOR: string = "#5c4033"; // wooden brown
    static readonly OBSTACLE_RADIUS: number = 20;
}

interface ShopItem {
    id: string;
    label: string;
    cost: number;
    description: string;
}

export default GameConfig;
export { ShopItem };
