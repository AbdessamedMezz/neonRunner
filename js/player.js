class Player {
  constructor(groundY) {
    this.width = 36;
    this.height = 48;
    this.x = 100;
    this.groundY = groundY;
    this.y = groundY - this.height;
    this.velocityY = 0;
    this.gravity = 0.7;
    this.jumpForce = -14;
    this.isJumping = false;
    this.canDoubleJump = false;
    this.hasDoubleJumped = false;
    this.trail = [];
  }

  jump() {
    if (!this.isJumping) {
      this.velocityY = this.jumpForce;
      this.isJumping = true;
      this.hasDoubleJumped = false;
    } else if (this.canDoubleJump && !this.hasDoubleJumped) {
      this.velocityY = this.jumpForce * 0.85;
      this.hasDoubleJumped = true;
    }
  }

  update() {
    this.velocityY += this.gravity;
    this.y += this.velocityY;

    if (this.y >= this.groundY - this.height) {
      this.y = this.groundY - this.height;
      this.velocityY = 0;
      this.isJumping = false;
      this.hasDoubleJumped = false;
    }

    this.trail.push({ x: this.x + this.width / 2, y: this.y + this.height / 2 });
    if (this.trail.length > 8) this.trail.shift();
  }

  getBounds() {
    const padding = 4;
    return {
      x: this.x + padding,
      y: this.y + padding,
      width: this.width - padding * 2,
      height: this.height - padding * 2,
    };
  }

  draw(ctx) {
    for (let i = 0; i < this.trail.length; i++) {
      const alpha = (i / this.trail.length) * 0.3;
      const size = (i / this.trail.length) * 12;
      ctx.beginPath();
      ctx.arc(this.trail[i].x, this.trail[i].y, size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 245, 255, ${alpha})`;
      ctx.fill();
    }

    const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
    gradient.addColorStop(0, '#00f5ff');
    gradient.addColorStop(1, '#b400ff');

    ctx.fillStyle = gradient;
    ctx.shadowColor = '#00f5ff';
    ctx.shadowBlur = 15;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#fff';
    ctx.fillRect(this.x + 24, this.y + 12, 6, 6);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(this.x + 4, this.y + 4, 10, 20);
  }

  reset() {
    this.y = this.groundY - this.height;
    this.velocityY = 0;
    this.isJumping = false;
    this.hasDoubleJumped = false;
    this.canDoubleJump = false;
    this.trail = [];
  }
}
