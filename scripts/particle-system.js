/**
 * パーティクルエフェクトシステム
 */
class ParticleSystem {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.isRunning = false;
    this.imageCache = {};
  }

  /**
   * パーティクルエフェクト開始
   */
  startEffect(effectConfig) {
    this.effectConfig = effectConfig;
    this.particles = [];
    this.isRunning = true;
    this.lastSpawnTime = Date.now();
    this.startTime = Date.now();
    this.lastUpdateTime = Date.now();

    this.animate();
  }

  /**
   * パーティクル生成
   */
  spawnParticle() {
    const config = this.effectConfig;

    const particle = {
      x: config.spawnX !== undefined ? config.spawnX : Math.random() * this.canvas.width,
      y: config.spawnY !== undefined ? config.spawnY : Math.random() * this.canvas.height,
      vx: (Math.random() - 0.5) * (config.velocityX || 2),
      vy: (Math.random() - 0.5) * (config.velocityY || 2),
      opacity: config.opacityStart || 1.0,
      scale: Math.random() * 0.5 + 0.5,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.1,
      life: 0,
      maxLife: config.lifespan || 3000
    };

    this.particles.push(particle);
  }

  /**
   * パーティクル更新
   */
  updateParticles(deltaTime) {
    const config = this.effectConfig;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      // 位置更新
      particle.x += particle.vx;
      particle.y += particle.vy;

      // 重力適用
      if (config.gravity) {
        particle.vy += config.gravity;
      }

      // 回転更新
      particle.rotation += particle.rotationSpeed;

      // 透明度更新
      particle.life += deltaTime;
      const lifeRatio = particle.life / particle.maxLife;
      particle.opacity = config.opacityStart -
        (config.opacityStart - (config.opacityEnd || 0)) * lifeRatio;

      // 寿命切れは削除
      if (particle.life >= particle.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  /**
   * パーティクル描画
   */
  drawParticles() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles.forEach(particle => {
      this.ctx.save();
      this.ctx.globalAlpha = particle.opacity;
      this.ctx.translate(particle.x, particle.y);
      this.ctx.rotate(particle.rotation);
      this.ctx.scale(particle.scale, particle.scale);

      // パーティクル画像を描画（簡易版：円で代用）
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 5, 0, Math.PI * 2);
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.fill();

      this.ctx.restore();
    });
  }

  /**
   * アニメーションループ
   */
  animate() {
    if (!this.isRunning) return;

    const now = Date.now();
    const deltaTime = now - this.lastUpdateTime;
    this.lastUpdateTime = now;

    // 新しいパーティクルを生成
    if (now - this.lastSpawnTime >= (this.effectConfig.spawnRate || 100)) {
      if (this.particles.length < (this.effectConfig.particleCount || 20)) {
        this.spawnParticle();
      }
      this.lastSpawnTime = now;
    }

    // 更新と描画
    this.updateParticles(deltaTime);
    this.drawParticles();

    // エフェクト終了判定
    if (this.effectConfig.duration &&
        now - this.startTime >= this.effectConfig.duration &&
        this.particles.length === 0) {
      this.isRunning = false;
      return;
    }

    requestAnimationFrame(() => this.animate());
  }

  /**
   * エフェクト停止
   */
  stop() {
    this.isRunning = false;
    this.particles = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }
}
