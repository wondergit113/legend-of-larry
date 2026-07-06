import Phaser from 'phaser';

/**
 * Boot: minimal first scene. Sets up anything Preload needs (e.g. a loading-bar
 * texture later), then hands off to Preload. Kept tiny on purpose.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    this.scene.start('Preload');
  }
}
