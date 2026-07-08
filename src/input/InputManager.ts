import Phaser from 'phaser';

/**
 * Abstract game actions. Systems query these, never raw keys/buttons, so the
 * keyboard and gamepad can both feed the same actions.
 */
// 'demoComplete' is a TEMPORARY live-demo shortcut (O key / controller X button);
// remove it with the FEATURES.demoCompleteAllKey flag after the demo.
export type GameAction =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'interact'
  | 'attack'
  | 'pause'
  | 'demoComplete';

const ACTIONS: GameAction[] = [
  'up',
  'down',
  'left',
  'right',
  'interact',
  'attack',
  'pause',
  'demoComplete',
];
/** Left-stick deadzone before it counts as a direction. */
const DEADZONE = 0.3;

/**
 * Input-mapping layer. Translates physical input (keyboard + gamepad) into
 * abstract GameActions. Movement maps to arrows / D-pad / left-stick; the
 * interact (Z) and attack (X) actions also map to gamepad **A** and **B**.
 *
 * Edge detection (`justPressed`) is computed uniformly for keyboard and gamepad
 * from a once-per-frame snapshot — call `update()` at the top of each scene's
 * update() before reading. Construct one per scene that needs input.
 */
export class InputManager {
  private keys: Record<GameAction, Phaser.Input.Keyboard.Key>;
  private downPrev: Record<GameAction, boolean>;
  private justFlags: Record<GameAction, boolean>;

  constructor(scene: Phaser.Scene) {
    const kb = scene.input.keyboard;
    if (!kb) throw new Error('Keyboard input not available');

    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      up: kb.addKey(K.UP),
      down: kb.addKey(K.DOWN),
      left: kb.addKey(K.LEFT),
      right: kb.addKey(K.RIGHT),
      interact: kb.addKey(K.Z),
      attack: kb.addKey(K.X),
      pause: kb.addKey(K.Q),
      demoComplete: kb.addKey(K.O), // TEMPORARY demo shortcut (see FEATURES.demoCompleteAllKey)
    };

    // Seed previous-state from current so a button already held when this scene
    // starts doesn't register as a fresh press on the first frame.
    this.downPrev = {} as Record<GameAction, boolean>;
    this.justFlags = {} as Record<GameAction, boolean>;
    for (const a of ACTIONS) {
      this.downPrev[a] = this.rawDown(a);
      this.justFlags[a] = false;
    }
  }

  /** Snapshot input and compute this frame's edges. Call once per frame, first. */
  update(): void {
    for (const a of ACTIONS) {
      const now = this.rawDown(a);
      this.justFlags[a] = now && !this.downPrev[a];
      this.downPrev[a] = now;
    }
  }

  /** Re-seed edge state from the current input (e.g. after resuming from a pause)
   * so a still-held button isn't read as a fresh press on the next frame. */
  resync(): void {
    for (const a of ACTIONS) this.downPrev[a] = this.rawDown(a);
  }

  /** True while the action is held (keyboard or gamepad). */
  isDown(action: GameAction): boolean {
    return this.rawDown(action);
  }

  /** True only on the frame the action was first pressed (needs update() first). */
  justPressed(action: GameAction): boolean {
    return this.justFlags[action];
  }

  /** True when a gamepad is currently connected (drives which control hints show). */
  hasPad(): boolean {
    return this.pad() !== null;
  }

  /** Movement axis: x/y each in {-1, 0, 1}. Diagonals allowed; callers normalise. */
  axis(): { x: number; y: number } {
    const x = (this.isDown('right') ? 1 : 0) - (this.isDown('left') ? 1 : 0);
    const y = (this.isDown('down') ? 1 : 0) - (this.isDown('up') ? 1 : 0);
    return { x, y };
  }

  /**
   * The first connected gamepad, read straight from the browser rather than via
   * Phaser's per-scene gamepad plugin. Phaser only learns a pad exists from the
   * `gamepadconnected` event, which fires once — so a scene started *after* the
   * pad connected (e.g. the CombatScene launched on top of the Overworld) never
   * sees it and the controller goes dead. `navigator.getGamepads()` is global,
   * so reading it here keeps the pad live in every scene.
   */
  private pad(): Gamepad | null {
    const pads = navigator.getGamepads?.() ?? [];
    for (const p of pads) if (p && p.connected) return p;
    return null;
  }

  /** Raw held state for an action from keyboard or the first gamepad. */
  private rawDown(action: GameAction): boolean {
    if (this.keys[action].isDown) return true;
    const p = this.pad();
    if (!p) return false;
    // Standard Gamepad mapping: buttons 12–15 = D-pad up/down/left/right,
    // 0 = A (bottom), 1 = B (right); axes 0/1 = left-stick X/Y.
    const btn = (i: number): boolean => p.buttons[i]?.pressed ?? false;
    const axis = (i: number): number => p.axes[i] ?? 0;
    switch (action) {
      case 'up':
        return btn(12) || axis(1) < -DEADZONE;
      case 'down':
        return btn(13) || axis(1) > DEADZONE;
      case 'left':
        return btn(14) || axis(0) < -DEADZONE;
      case 'right':
        return btn(15) || axis(0) > DEADZONE;
      case 'interact':
        return btn(0); // A button
      case 'attack':
        return btn(1); // B button
      case 'pause':
        return btn(9); // Start button
      case 'demoComplete':
        return btn(2); // X button (Xbox X / PS square) — TEMPORARY demo shortcut
      default:
        return false;
    }
  }
}
