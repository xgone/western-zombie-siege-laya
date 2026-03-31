# Western Zombie Siege — LayaAir 2.x 项目

## 快速开始

### 方式一：使用 LayaAir IDE（推荐）

1. **下载 LayaAir IDE**
   - 官网: https://layaair.com/
   - 或访问字节跳动 Lark 开发者平台

2. **导入项目**
   - 打开 LayaAir IDE
   - File → Open Project → 选择 `/work/west-zombie-game-laya` 文件夹

3. **编译运行**
   - 点击 IDE 中的 "Run" 按钮
   - 或使用菜单: Build → Compile → F8

4. **发布 TikTok 小游戏**
   - File → Publish → Lark Mini Game
   - 按提示填写 App ID 和配置

### 方式二：独立构建

如需 CI/CD 构建，可使用 Docker + LayaAir CLI：

```bash
# 安装依赖
npm install

# 编译 TypeScript（需要 layaairide-compile）
npm run build

# 输出目录: bin/
```

---

## 项目结构

```
west-zombie-game-laya/
├── src/
│   ├── GameConfig.ts      # 全局配置（与原版一致）
│   ├── GameState.ts       # 游戏状态管理
│   ├── Player.ts          # 玩家控制
│   ├── Zombie.ts          # 僵尸行为
│   ├── Bullet.ts          # 子弹系统
│   ├── WaveManager.ts     # 波次管理
│   ├── ShopManager.ts     # 商店系统
│   ├── JoystickInput.ts   # 触摸输入
│   ├── CameraController.ts # 镜头控制
│   ├── HUD.ts             # 游戏HUD
│   ├── Coin.ts            # 金币
│   ├── ParticleEffect.ts   # 粒子效果
│   └── Obstacle.ts        # 障碍物
├── scenes/
│   ├── MenuScene.ts      # 主菜单
│   ├── GameScene.ts       # 游戏中（核心）
│   ├── ShopScene.ts       # 商店
│   ├── GameOverScene.ts   # 失败
│   └── VictoryScene.ts    # 胜利
├── main.ts               # 入口
├── index.html            # HTML入口
├── GameConfig.ts         # 项目配置
└── package.json
```

---

## 游戏规格（与原版完全一致）

| 参数 | 值 |
|------|-----|
| Viewport | 270×480 (竖屏 9:16) |
| World | 540×960 |
| 玩家速度 | 80 px/s |
| 僵尸速度 | 75 px/s |
| 武器 | 左轮, 6发, 1.5s reload |
| 波次 | Wave1=5, Wave2=8, Wave3=10 |
| 波次时长 | 45秒/波 |

---

## 核心玩法

- **按住屏幕** → 瞄准方向
- **拖动** → 向瞄准反向移动（拉枪式）
- **松开** → 停止移动，auto-fire 最近僵尸
- **橙色准星** → 指示瞄准方向

---

## 开发指南

### 添加新僵尸类型

在 `src/Zombie.ts` 中添加新的类，继承基础 Zombie：

```typescript
class Runner extends Zombie {
  constructor() {
    super();
    this.speed = 120;  // 比 Walker 快
    this.hp = 15;       // 血量更低
    this.color = "#ff4444";
  }
}
```

### 添加新武器

在 `GameConfig.ts` 中添加武器配置，在 `Bullet.ts` 中实现开火逻辑。

### 发布 TikTok 小游戏

1. 在 [字节跳动开发者平台](https://open.bytes.area/) 创建应用
2. 获取 App ID
3. 在 LayaAir IDE 中配置 App ID
4. Build → Lark Mini Game
5. 在平台提交审核

---

## 后续开发任务

- [ ] Runner / Brute / Boss 僵尸类型
- [ ] 双管猎枪 / 杠杆步枪 / 爆炸弹
- [ ] Dynamite 技能
- [ ] 音效和背景音乐
- [ ] 精美精灵图（像素艺术）
- [ ] TikTok 广告 SDK 接入
- [ ] 皮肤和外观内购
