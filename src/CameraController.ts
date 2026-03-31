import GameConfig from "./GameConfig";

/**
 * Camera controller - smooth follow on player
 */
class CameraController {
    // Camera offset from player (world space center)
    offsetX: number = 0;
    offsetY: number = 0;

    // Target position
    targetX: number = GameConfig.WORLD_W / 2;
    targetY: number = GameConfig.WORLD_H / 2;

    // Current camera position (top-left of viewport in world space)
    x: number = 0;
    y: number = 0;

    // Viewport dimensions
    viewW: number = GameConfig.VIEW_W;
    viewH: number = GameConfig.VIEW_H;

    // World bounds
    worldW: number = GameConfig.WORLD_W;
    worldH: number = GameConfig.WORLD_H;

    constructor() {
        // Initialize at world center
        this.x = (this.worldW - this.viewW) / 2;
        this.y = (this.worldH - this.viewH) / 2;
    }

    /**
     * Update camera to follow target with smooth lerp
     * @param targetX Player world X
     * @param targetY Player world Y
     * @param dt Delta time in seconds
     */
    follow(targetX: number, targetY: number, dt: number) {
        // Target is to center the player in the viewport
        this.targetX = targetX - this.viewW / 2;
        this.targetY = targetY - this.viewH / 2;

        // Clamp to world bounds
        this.targetX = Math.max(0, Math.min(this.worldW - this.viewW, this.targetX));
        this.targetY = Math.max(0, Math.min(this.worldH - this.viewH, this.targetY));

        // Smooth follow using lerp
        const lerp = GameConfig.CAMERA_LERP;
        this.x = this.x + (this.targetX - this.x) * lerp;
        this.y = this.y + (this.targetY - this.y) * lerp;
    }

    /**
     * Convert world coordinates to screen coordinates
     */
    worldToScreen(worldX: number, worldY: number): { x: number, y: number } {
        return {
            x: worldX - this.x,
            y: worldY - this.y
        };
    }

    /**
     * Convert screen coordinates to world coordinates
     */
    screenToWorld(screenX: number, screenY: number): { x: number, y: number } {
        return {
            x: screenX + this.x,
            y: screenY + this.y
        };
    }

    /**
     * Check if a world object is visible on screen
     */
    isVisible(worldX: number, worldY: number, radius: number): boolean {
        const screen = this.worldToScreen(worldX, worldY);
        return screen.x + radius > 0 && screen.x - radius < this.viewW &&
               screen.y + radius > 0 && screen.y - radius < this.viewH;
    }

    /**
     * Get the camera bounds (world space)
     */
    getBounds(): { minX: number, minY: number, maxX: number, maxY: number } {
        return {
            minX: this.x,
            minY: this.y,
            maxX: this.x + this.viewW,
            maxY: this.y + this.viewH
        };
    }
}

export default CameraController;
