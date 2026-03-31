import GameConfig from "./GameConfig";
import GameState from "./GameState";
import CameraController from "./CameraController";

/**
 * Joystick Input - Gun-pull style controls
 * - Touch anywhere: aim toward touch position
 * - Drag: move in opposite direction (pull-back style)
 * - Release: stop moving, auto-fire nearest zombie
 */
class JoystickInput {
    private camera: CameraController;
    private fireTimer: number = 0;
    private fireCooldown: number = 1 / GameConfig.FIRE_RATE;

    // Callbacks
    onFire: ((angle: number) => void) | null = null;
    onAim: ((angle: number) => void) | null = null;
    onMove: ((angle: number) => void) | null = null;
    onStop: (() => void) | null = null;

    constructor(camera: CameraController) {
        this.camera = camera;
        this.setupInput();
    }

    private setupInput() {
        // Use Laya.stage for touch events (works for both mouse and touch)
        Laya.stage.on(Laya.Event.MOUSE_DOWN, this, this.onDown);
        Laya.stage.on(Laya.Event.MOUSE_MOVE, this, this.onMoveEvent);
        Laya.stage.on(Laya.Event.MOUSE_UP, this, this.onUp);

        // Also handle touch events for mobile
        Laya.stage.on(Laya.Event.TOUCH_START, this, this.onDown);
        Laya.stage.on(Laya.Event.TOUCH_MOVE, this, this.onMoveEvent);
        Laya.stage.on(Laya.Event.TOUCH_END, this, this.onUp);
    }

    private getWorldCoords(screenX: number, screenY: number): { x: number, y: number } {
        return this.camera.screenToWorld(screenX, screenY);
    }

    private onDown(e: any) {
        const screenX = Laya.stage.mouseX;
        const screenY = Laya.stage.mouseY;
        const world = this.getWorldCoords(screenX, screenY);

        // Get player position from GameState (we'll pass it in)
        // For now, use center of world as fallback
        const playerX = GameConfig.WORLD_W / 2;
        const playerY = GameConfig.WORLD_H / 2;

        GameState.isHolding = true;
        GameState.touchStartX = world.x;
        GameState.touchStartY = world.y;
        GameState.touchCurrentX = world.x;
        GameState.touchCurrentY = world.y;

        // Calculate aim angle (from player to touch)
        const aimDx = world.x - playerX;
        const aimDy = world.y - playerY;
        GameState.aimAngle = Math.atan2(aimDy, aimDx);

        if (this.onAim) {
            this.onAim(GameState.aimAngle);
        }
    }

    private onMoveEvent(e: any) {
        if (!GameState.isHolding) return;

        const screenX = Laya.stage.mouseX;
        const screenY = Laya.stage.mouseY;
        const world = this.getWorldCoords(screenX, screenY);

        GameState.touchCurrentX = world.x;
        GameState.touchCurrentY = world.y;

        // Calculate movement angle (opposite of aim - "pull back the gun" style)
        // Move in the direction OPPOSITE to where you're aiming
        const playerX = GameConfig.WORLD_W / 2;
        const playerY = GameConfig.WORLD_H / 2;

        const aimDx = world.x - playerX;
        const aimDy = world.y - playerY;
        GameState.aimAngle = Math.atan2(aimDy, aimDx);

        // Move away from touch point (opposite direction)
        const moveAngle = GameState.aimAngle + Math.PI;
        GameState.moveAngle = moveAngle;

        if (this.onAim) {
            this.onAim(GameState.aimAngle);
        }

        if (this.onMove) {
            this.onMove(moveAngle);
        }
    }

    private onUp(e: any) {
        GameState.isHolding = false;

        if (this.onStop) {
            this.onStop();
        }
    }

    /**
     * Call this each frame with player position and zombies
     * Handles auto-fire when not holding
     */
    updateAutoFire(dt: number, playerX: number, playerY: number, zombies: any[]) {
        this.fireTimer -= dt;

        if (GameState.isHolding) {
            // Manual aiming - only fire when bullet is fired by game logic
            return;
        }

        // Auto-fire nearest zombie when not holding
        if (this.fireTimer <= 0 && !GameState.isReloading && GameState.bullets > 0) {
            // Find nearest zombie
            let nearestZombie: any = null;
            let nearestDist = Infinity;

            for (const zombie of zombies) {
                if (!zombie.alive) continue;
                const dx = zombie.x - playerX;
                const dy = zombie.y - playerY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < nearestDist) {
                    nearestDist = dist;
                    nearestZombie = zombie;
                }
            }

            if (nearestZombie) {
                // Aim at nearest zombie
                const fireAngle = Math.atan2(
                    nearestZombie.y - playerY,
                    nearestZombie.x - playerX
                );
                GameState.aimAngle = fireAngle;

                if (this.onFire) {
                    this.onFire(fireAngle);
                }
                this.fireTimer = this.fireCooldown;
            }
        }
    }

    destroy() {
        Laya.stage.off(Laya.Event.MOUSE_DOWN, this, this.onDown);
        Laya.stage.off(Laya.Event.MOUSE_MOVE, this, this.onMoveEvent);
        Laya.stage.off(Laya.Event.MOUSE_UP, this, this.onUp);
        Laya.stage.off(Laya.Event.TOUCH_START, this, this.onDown);
        Laya.stage.off(Laya.Event.TOUCH_MOVE, this, this.onMoveEvent);
        Laya.stage.off(Laya.Event.TOUCH_END, this, this.onUp);
    }
}

export default JoystickInput;
