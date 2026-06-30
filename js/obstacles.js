class ObstacleManager {
  constructor(canvasWidth, groundY) {
    this.canvasWidth = canvasWidth;
    this.groundY = groundY;
    this.obstacles = [];
    this.coins = [];
    this.particles = [];
    this.spawnTimer = 0;
    this.coinTimer = 0;
    this.minSpawnInterval = 90;
  }

  update(speed, frameCount) {
    const interval = Math.max(45, this.minSpawnInterval - Math.floor(frameCount / 600));

    this.spawnTimer++;
    if (this.spawnTimer >= interval) {
      this.spawnObstacle();
      this.spawnTimer = 0;
    }

    this.coinTimer++;
    if (this.coinTimer >= 60) {
      if (Math.random() < 0.6) this.spawnCoin();
      this.coinTimer = 0;
    }

    for (const obs of this.obstacles) obs.x -= speed;
    for (const coin of this.coins) {
      coin.x -= speed;
      coin.rotation += 0.08;
    }

    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.02;
    }

    this.obstacles = this.obstacles.filter((o) => o.x + o.width > -20);
    this.coins = this.coins.filter((c) => c.x + c.radius > -20);
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  spawnObstacle() {
    const type = Math.random();
    if (type < 0.4) {
      this.obstacles.push({
        x: this.canvasWidth + 20,
        y: this.groundY - 30,
        width: 24,
        height: 30,
        type: 'block',
      });
    } else if (type < 0.7) {
      this.obstacles.push({
        x: this.canvasWidth + 20,
        y: this.groundY - 50,
        width: 30,
        height: 50,
        type: 'tall',
      });
    } else {
      this.obstacles.push({
        x: this.canvasWidth + 20,
        y: this.groundY - 22,
        width: 40,
        height: 22,
        type: 'spike',
      });
    }
  }

  spawnCoin() {
    const heights = [60, 100, 140, 180];
    const height = heights[Math.floor(Math.random() * heights.length)];
    this.coins.push({
      x: this.canvasWidth + 20,
      y: this.groundY - height,
      radius: 12,
      rotation: 0,
      collected: false,
    });
  }

  collectCoin(coin) {
    coin.collected = true;
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12;
      this.particles.push({
        x: coin.x,
        y: coin.y,
        vx: Math.cos(angle) * 3,
        vy: Math.sin(angle) * 3,
        life: 1,
        color: '#ffe600',
      });
    }
    this.coins = this.coins.filter((c) => c !== coin);
  }

  draw(ctx) {
    for (const obs of this.obstacles) {
      if (obs.type === 'spike') {
        ctx.fillStyle = '#ff00aa';
        ctx.shadowColor = '#ff00aa';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y + obs.height);
        ctx.lineTo(obs.x + obs.width / 2, obs.y);
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
        ctx.closePath();
        ctx.fill();
      } else {
        const grad = ctx.createLinearGradient(obs.x, obs.y, obs.x, obs.y + obs.height);
        grad.addColorStop(0, '#ff00aa');
        grad.addColorStop(1, '#b400ff');
        ctx.fillStyle = grad;
        ctx.shadowColor = '#ff00aa';
        ctx.shadowBlur = 10;
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      }
      ctx.shadowBlur = 0;
    }

    for (const coin of this.coins) {
      ctx.save();
      ctx.translate(coin.x, coin.y);
      ctx.rotate(coin.rotation);
      ctx.fillStyle = '#ffe600';
      ctx.shadowColor = '#ffe600';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, coin.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff8';
      ctx.beginPath();
      ctx.arc(-3, -3, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.shadowBlur = 0;
    }

    for (const p of this.particles) {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  reset() {
    this.obstacles = [];
    this.coins = [];
    this.particles = [];
    this.spawnTimer = 0;
    this.coinTimer = 0;
  }
}
