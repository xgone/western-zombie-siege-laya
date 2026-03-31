import GameConfig, { ShopItem } from "./GameConfig";
import GameState from "./GameState";

/**
 * Shop Manager - handles player purchases between waves
 */
class ShopManager {
    private currentSelection: number = -1;

    constructor() {
        this.currentSelection = -1;
    }

    /**
     * Attempt to purchase an item
     * @returns true if purchase successful
     */
    purchase(item: ShopItem): boolean {
        if (!GameState.spendCoins(item.cost)) {
            return false; // Not enough coins
        }

        switch (item.id) {
            case 'ammo':
                // Already reloaded - just give bullets
                GameState.bullets = GameConfig.MAGAZINE_SIZE;
                GameState.isReloading = false;
                break;

            case 'hp':
                GameState.hp = Math.min(GameState.maxHp, GameState.hp + 20);
                break;

            case 'dmg':
                GameState.damageMultiplier *= 1.1; // +10%
                break;

            case 'speed':
                GameState.speedMultiplier *= 1.15; // +15%
                break;

            case 'revive':
                GameState.hasReviveToken = true;
                break;
        }

        return true;
    }

    /**
     * Get shop items with affordability info
     */
    getShopItems(): (ShopItem & { affordable: boolean })[] {
        return GameConfig.SHOP_ITEMS.map(item => ({
            ...item,
            affordable: GameState.coins >= item.cost
        }));
    }

    /**
     * Select an item by index
     */
    selectItem(index: number) {
        this.currentSelection = index;
    }

    /**
     * Get currently selected item
     */
    getSelectedItem(): ShopItem | null {
        if (this.currentSelection < 0 || this.currentSelection >= GameConfig.SHOP_ITEMS.length) {
            return null;
        }
        return GameConfig.SHOP_ITEMS[this.currentSelection];
    }

    /**
     * Attempt to purchase selected item
     */
    purchaseSelected(): boolean {
        const item = this.getSelectedItem();
        if (!item) return false;
        return this.purchase(item);
    }
}

export default ShopManager;
