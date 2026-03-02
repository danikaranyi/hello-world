// ============================================================
// PIXEL BLASTER - Retro Arcade Shooter
// ============================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const WIDTH = 480;
const HEIGHT = 640;
canvas.width = WIDTH;
canvas.height = HEIGHT;

// ============================================================
// Audio Engine
// ============================================================
class AudioEngine {
    constructor() {
        this.ctx = null;
        this.initialized = false;
    }
    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {}
    }
    play(type) {
        if (!this.initialized || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            switch (type) {
                case 'shoot':
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(880, now);
                    osc.frequency.exponentialRampToValueAtTime(220, now + 0.1);
                    gain.gain.setValueAtTime(0.12, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
                    osc.start(now); osc.stop(now + 0.1);
                    break;
                case 'explosion':
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(200, now);
                    osc.frequency.exponentialRampToValueAtTime(30, now + 0.3);
                    gain.gain.setValueAtTime(0.2, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                    osc.start(now); osc.stop(now + 0.3);
                    break;
                case 'powerup':
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(440, now);
                    osc.frequency.setValueAtTime(660, now + 0.1);
                    osc.frequency.setValueAtTime(880, now + 0.2);
                    gain.gain.setValueAtTime(0.15, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
                    osc.start(now); osc.stop(now + 0.3);
                    break;
                case 'hit':
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(150, now);
                    osc.frequency.exponentialRampToValueAtTime(50, now + 0.15);
                    gain.gain.setValueAtTime(0.2, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
                    osc.start(now); osc.stop(now + 0.15);
                    break;
                case 'gameover':
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(440, now);
                    osc.frequency.setValueAtTime(330, now + 0.2);
                    osc.frequency.setValueAtTime(220, now + 0.4);
                    osc.frequency.setValueAtTime(110, now + 0.6);
                    gain.gain.setValueAtTime(0.2, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
                    osc.start(now); osc.stop(now + 0.8);
                    break;
                case 'wave':
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(330, now);
                    osc.frequency.setValueAtTime(440, now + 0.1);
                    osc.frequency.setValueAtTime(550, now + 0.2);
                    osc.frequency.setValueAtTime(660, now + 0.3);
                    gain.gain.setValueAtTime(0.15, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
                    osc.start(now); osc.stop(now + 0.4);
                    break;
            }
        } catch (e) {}
    }
}
const audio = new AudioEngine();

// ============================================================
// Pixel Art Palettes & Sprites
// ============================================================
const COLORS = {
    player:    ['transparent','#00ff66','#00cc55','#009944','#00ff99','#ffffff','#3399ff','#0066cc'],
    enemy1:    ['transparent','#ff3333','#cc2222','#991111','#ff6666','#ffcc00'],
    enemy2:    ['transparent','#ff6600','#cc5500','#993300','#ffaa44','#ffcc00'],
    enemy3:    ['transparent','#cc00ff','#9900cc','#660099','#dd66ff','#ffcc00'],
    boss:      ['transparent','#ff0000','#cc0000','#990000','#ff4444','#ffcc00','#ffffff','#ff8800'],
};

const SPRITES = {
    player: [
        [0,0,0,0,0,1,1,0,0,0,0,0],
        [0,0,0,0,1,5,5,1,0,0,0,0],
        [0,0,0,0,1,2,2,1,0,0,0,0],
        [0,0,0,1,2,1,1,2,1,0,0,0],
        [0,0,1,2,1,4,4,1,2,1,0,0],
        [0,0,1,2,1,1,1,1,2,1,0,0],
        [0,1,2,2,2,2,2,2,2,2,1,0],
        [0,1,6,1,2,2,2,2,1,6,1,0],
        [1,7,6,1,1,2,2,1,1,6,7,1],
        [1,7,1,3,1,2,2,1,3,1,7,1],
        [0,1,1,3,1,1,1,1,3,1,1,0],
        [0,0,1,3,3,1,1,3,3,1,0,0],
        [0,0,0,1,1,0,0,1,1,0,0,0],
    ],
    enemy1: [
        [0,0,0,1,1,1,1,1,1,0,0,0],
        [0,0,1,2,2,2,2,2,2,1,0,0],
        [0,1,2,5,2,2,2,2,5,2,1,0],
        [0,1,2,5,2,1,1,2,5,2,1,0],
        [1,2,2,2,1,2,2,1,2,2,2,1],
        [1,2,1,1,2,2,2,2,1,1,2,1],
        [1,2,2,2,2,2,2,2,2,2,2,1],
        [0,1,2,2,1,2,2,1,2,2,1,0],
        [0,0,1,2,2,1,1,2,2,1,0,0],
        [0,0,0,1,4,1,1,4,1,0,0,0],
        [0,0,0,0,1,0,0,1,0,0,0,0],
    ],
    enemy2: [
        [0,0,1,0,0,0,0,0,0,1,0,0],
        [0,0,1,1,0,0,0,0,1,1,0,0],
        [0,1,2,2,1,1,1,1,2,2,1,0],
        [1,2,2,4,2,2,2,2,4,2,2,1],
        [1,2,4,5,4,2,2,4,5,4,2,1],
        [1,2,2,4,2,2,2,2,4,2,2,1],
        [1,1,2,2,2,1,1,2,2,2,1,1],
        [0,1,1,2,2,2,2,2,2,1,1,0],
        [0,0,1,1,2,2,2,2,1,1,0,0],
        [0,0,0,1,1,1,1,1,1,0,0,0],
    ],
    enemy3: [
        [0,0,0,0,1,1,1,1,0,0,0,0],
        [0,0,1,1,2,2,2,2,1,1,0,0],
        [0,1,2,4,2,2,2,2,4,2,1,0],
        [1,2,4,5,4,2,2,4,5,4,2,1],
        [1,2,2,4,2,1,1,2,4,2,2,1],
        [1,1,2,2,1,2,2,1,2,2,1,1],
        [0,1,1,2,2,2,2,2,2,1,1,0],
        [0,1,2,1,2,2,2,2,1,2,1,0],
        [1,2,1,0,1,2,2,1,0,1,2,1],
        [1,1,0,0,0,1,1,0,0,0,1,1],
    ],
    boss: [
        [0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0],
        [0,0,0,1,1,2,2,2,2,2,2,1,1,0,0,0],
        [0,0,1,2,4,2,2,2,2,2,2,4,2,1,0,0],
        [0,1,2,4,7,4,2,2,2,2,4,7,4,2,1,0],
        [0,1,2,2,4,2,5,2,2,5,2,4,2,2,1,0],
        [1,2,2,2,2,5,6,5,5,6,5,2,2,2,2,1],
        [1,2,1,2,2,2,5,2,2,5,2,2,2,1,2,1],
        [1,2,1,1,2,2,2,2,2,2,2,2,1,1,2,1],
        [1,2,2,1,1,2,1,1,1,1,2,1,1,2,2,1],
        [0,1,2,2,1,2,2,2,2,2,2,1,2,2,1,0],
        [0,1,1,2,2,1,2,2,2,2,1,2,2,1,1,0],
        [0,0,1,1,2,2,1,1,1,1,2,2,1,1,0,0],
        [0,0,0,1,1,3,3,1,1,3,3,1,1,0,0,0],
        [0,0,1,3,3,1,0,0,0,0,1,3,3,1,0,0],
        [0,0,1,1,1,0,0,0,0,0,0,1,1,1,0,0],
    ],
};

function drawSprite(sprite, palette, x, y, scale, flash) {
    for (let r = 0; r < sprite.length; r++) {
        for (let c = 0; c < sprite[r].length; c++) {
            const ci = sprite[r][c];
            if (ci === 0) continue;
            ctx.fillStyle = flash ? '#ffffff' : palette[ci];
            ctx.fillRect(Math.floor(x + c * scale), Math.floor(y + r * scale), scale, scale);
        }
    }
}

// ============================================================
// Particles
// ============================================================
const particles = [];

class Particle {
    constructor(x, y, vx, vy, color, life, size) {
        this.x = x; this.y = y; this.vx = vx; this.vy = vy;
        this.color = color; this.life = life; this.maxLife = life; this.size = size;
    }
    update() { this.x += this.vx; this.y += this.vy; this.life--; this.vy += 0.05; }
    draw() {
        const a = this.life / this.maxLife;
        ctx.globalAlpha = a;
        ctx.fillStyle = this.color;
        const s = this.size * a;
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), Math.ceil(s), Math.ceil(s));
        ctx.globalAlpha = 1;
    }
}

function spawnExplosion(x, y, colors, count = 20) {
    for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = 1 + Math.random() * 3;
        particles.push(new Particle(x, y, Math.cos(angle)*speed, Math.sin(angle)*speed,
            colors[Math.floor(Math.random()*colors.length)], 20+Math.floor(Math.random()*20), 2+Math.random()*4));
    }
}

function spawnThruster(x, y) {
    particles.push(new Particle(x+Math.random()*6-3, y, Math.random()*0.5-0.25, 1+Math.random()*2,
        ['#00ff66','#00cc55','#ffcc00','#ff8800'][Math.floor(Math.random()*4)],
        8+Math.floor(Math.random()*8), 2+Math.random()*2));
}

// ============================================================
// Star Field
// ============================================================
class Star {
    constructor() { this.reset(); this.y = Math.random() * HEIGHT; }
    reset() {
        this.x = Math.random()*WIDTH; this.y = -2;
        this.speed = 0.5+Math.random()*2; this.brightness = 0.3+Math.random()*0.7;
        this.size = this.speed > 1.5 ? 2 : 1;
    }
    update() { this.y += this.speed; if (this.y > HEIGHT) this.reset(); }
    draw() {
        ctx.globalAlpha = this.brightness;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.size, this.size);
        ctx.globalAlpha = 1;
    }
}
const stars = [];
for (let i = 0; i < 80; i++) stars.push(new Star());

// ============================================================
// Game Objects
// ============================================================
class Player {
    constructor() {
        this.width = 36; this.height = 39;
        this.x = WIDTH/2 - this.width/2; this.y = HEIGHT - 80;
        this.speed = 4; this.lives = 3;
        this.shootCooldown = 0; this.shootRate = 12;
        this.powerLevel = 0; this.invincible = 0; this.flash = false;
    }
    update() {
        if (keys['ArrowLeft']||keys['a']) this.x -= this.speed;
        if (keys['ArrowRight']||keys['d']) this.x += this.speed;
        if (keys['ArrowUp']||keys['w']) this.y -= this.speed;
        if (keys['ArrowDown']||keys['s']) this.y += this.speed;
        this.x = Math.max(0, Math.min(WIDTH-this.width, this.x));
        this.y = Math.max(HEIGHT/2, Math.min(HEIGHT-this.height-10, this.y));
        if (this.invincible > 0) { this.invincible--; this.flash = Math.floor(this.invincible/3)%2===0; }
        else this.flash = false;
        if (this.shootCooldown > 0) this.shootCooldown--;
        if ((keys[' ']||keys['z']) && this.shootCooldown <= 0) { this.shoot(); this.shootCooldown = this.shootRate; }
        spawnThruster(this.x+this.width/2, this.y+this.height);
    }
    shoot() {
        audio.play('shoot');
        const cx = this.x+this.width/2, by = this.y-4;
        bullets.push(new Bullet(cx-2, by, 0, -7));
        if (this.powerLevel >= 1) { bullets.push(new Bullet(cx-10, by+6, -0.5, -7)); bullets.push(new Bullet(cx+6, by+6, 0.5, -7)); }
        if (this.powerLevel >= 2) { bullets.push(new Bullet(cx-16, by+10, -1, -6)); bullets.push(new Bullet(cx+12, by+10, 1, -6)); }
        if (this.powerLevel >= 3) this.shootRate = 8;
    }
    draw() {
        if (this.invincible > 0 && Math.floor(this.invincible/3)%2) return;
        drawSprite(SPRITES.player, COLORS.player, this.x, this.y, 3, this.flash);
    }
    hit() {
        if (this.invincible > 0) return false;
        this.lives--; this.invincible = 90;
        this.powerLevel = Math.max(0, this.powerLevel-1);
        audio.play('hit');
        spawnExplosion(this.x+this.width/2, this.y+this.height/2, ['#00ff66','#00cc55','#ffffff'], 15);
        return this.lives <= 0;
    }
}

class Bullet {
    constructor(x,y,vx,vy) { this.x=x;this.y=y;this.vx=vx;this.vy=vy;this.width=4;this.height=8;this.alive=true; }
    update() { this.x+=this.vx;this.y+=this.vy; if(this.y<-10||this.y>HEIGHT+10||this.x<-10||this.x>WIDTH+10)this.alive=false; }
    draw() {
        ctx.fillStyle='#00ffcc'; ctx.fillRect(Math.floor(this.x),Math.floor(this.y),this.width,this.height);
        ctx.fillStyle='#ffffff'; ctx.fillRect(Math.floor(this.x)+1,Math.floor(this.y),2,this.height);
    }
}

class EnemyBullet {
    constructor(x,y,vx,vy) { this.x=x;this.y=y;this.vx=vx;this.vy=vy;this.width=4;this.height=4;this.alive=true; }
    update() { this.x+=this.vx;this.y+=this.vy; if(this.y<-10||this.y>HEIGHT+10||this.x<-10||this.x>WIDTH+10)this.alive=false; }
    draw() {
        ctx.fillStyle='#ff4444'; ctx.fillRect(Math.floor(this.x),Math.floor(this.y),this.width,this.height);
        ctx.fillStyle='#ffcc00'; ctx.fillRect(Math.floor(this.x)+1,Math.floor(this.y)+1,2,2);
    }
}

class Enemy {
    constructor(x, y, type) {
        this.type = type; this.x = x; this.y = y; this.startX = x;
        this.time = Math.random()*Math.PI*2; this.flash = 0;
        this.shootTimer = 60+Math.floor(Math.random()*120); this.alive = true;
        if (type===1) { this.width=36;this.height=33;this.hp=2;this.speed=1.2;this.score=100;this.sprite=SPRITES.enemy1;this.palette=COLORS.enemy1;this.movePattern='sine'; }
        else if (type===2) { this.width=36;this.height=30;this.hp=3;this.speed=0.8;this.score=200;this.sprite=SPRITES.enemy2;this.palette=COLORS.enemy2;this.movePattern='zigzag'; }
        else { this.width=36;this.height=30;this.hp=4;this.speed=1.5;this.score=300;this.sprite=SPRITES.enemy3;this.palette=COLORS.enemy3;this.movePattern='swoop'; }
    }
    update() {
        this.time += 0.03;
        if (this.movePattern==='sine') { this.y+=this.speed; this.x=this.startX+Math.sin(this.time*2)*40; }
        else if (this.movePattern==='zigzag') { this.y+=this.speed; this.x=this.startX+Math.sin(this.time*3)*60; }
        else { this.y+=this.speed*(1+Math.sin(this.time)); this.x=this.startX+Math.cos(this.time*1.5)*50; }
        if (this.y > HEIGHT+50) this.alive = false;
        if (this.flash > 0) this.flash--;
        this.shootTimer--;
        if (this.shootTimer <= 0 && this.y > 0 && this.y < HEIGHT*0.7) { this.shoot(); this.shootTimer = 90+Math.floor(Math.random()*90); }
    }
    shoot() {
        const cx=this.x+this.width/2, cy=this.y+this.height;
        const dx=player.x+player.width/2-cx, dy=player.y+player.height/2-cy, dist=Math.sqrt(dx*dx+dy*dy);
        if (dist>0) enemyBullets.push(new EnemyBullet(cx-2, cy, (dx/dist)*3, (dy/dist)*3));
    }
    hit() {
        this.hp--; this.flash = 4;
        if (this.hp <= 0) {
            this.alive = false; audio.play('explosion');
            spawnExplosion(this.x+this.width/2, this.y+this.height/2, ['#ff4444','#ff8800','#ffcc00','#ffffff'], 25);
            score += this.score * combo; combo = Math.min(combo+1, 8); comboTimer = 120;
            if (Math.random() < 0.12) powerups.push(new PowerUp(this.x+this.width/2, this.y+this.height/2));
        } else audio.play('hit');
    }
    draw() { drawSprite(this.sprite, this.palette, this.x, this.y, 3, this.flash>0); }
}

class Boss {
    constructor() {
        this.width=48;this.height=45;this.x=WIDTH/2-this.width/2;this.y=-60;this.targetY=60;
        this.hp=50+wave*10;this.maxHp=this.hp;this.speed=1.5;this.alive=true;this.time=0;
        this.flash=0;this.score=2000;this.phase=0;this.shootTimer=0;this.attackPattern=0;
    }
    update() {
        this.time += 0.02;
        if (this.phase===0) { this.y+=1; if(this.y>=this.targetY) this.phase=1; return; }
        this.x = WIDTH/2 - this.width/2 + Math.sin(this.time*2)*120;
        if (this.flash>0) this.flash--;
        this.shootTimer--;
        if (this.shootTimer<=0) { this.attack(); this.attackPattern=(this.attackPattern+1)%3; this.shootTimer=30; }
    }
    attack() {
        const cx=this.x+this.width/2, cy=this.y+this.height;
        if (this.attackPattern===0) {
            for (let i=-2;i<=2;i++) { const a=Math.PI/2+i*0.25; enemyBullets.push(new EnemyBullet(cx-2,cy,Math.cos(a)*3,Math.sin(a)*3)); }
        } else if (this.attackPattern===1) {
            const dx=player.x+player.width/2-cx, dy=player.y+player.height/2-cy, dist=Math.sqrt(dx*dx+dy*dy);
            if(dist>0) { enemyBullets.push(new EnemyBullet(cx-2,cy,(dx/dist)*4,(dy/dist)*4)); enemyBullets.push(new EnemyBullet(cx-2,cy,(dx/dist)*3.5,(dy/dist)*4)); enemyBullets.push(new EnemyBullet(cx-2,cy,(dx/dist)*4,(dy/dist)*3.5)); }
        } else {
            for (let i=0;i<8;i++) { const a=(Math.PI*2*i)/8+this.time; enemyBullets.push(new EnemyBullet(cx-2,cy,Math.cos(a)*2.5,Math.sin(a)*2.5)); }
        }
    }
    hit() {
        this.hp--;this.flash=3;
        if (this.hp<=0) {
            this.alive=false; audio.play('explosion');
            for (let i=0;i<5;i++) { const bx=this.x,by=this.y,bw=this.width,bh=this.height; setTimeout(()=>{spawnExplosion(bx+Math.random()*bw,by+Math.random()*bh,['#ff0000','#ff4444','#ff8800','#ffcc00','#ffffff'],30);},i*100); }
            score += this.score*wave;
        } else audio.play('hit');
    }
    draw() {
        drawSprite(SPRITES.boss, COLORS.boss, this.x, this.y, 3, this.flash>0);
        if (this.phase===1) {
            const bw=200, bx=WIDTH/2-bw/2, by=20;
            ctx.fillStyle='#333'; ctx.fillRect(bx,by,bw,8);
            ctx.fillStyle=this.hp>this.maxHp*0.3?'#ff0000':'#ff4444'; ctx.fillRect(bx,by,bw*(this.hp/this.maxHp),8);
            ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.strokeRect(bx,by,bw,8);
            ctx.fillStyle='#ffffff';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText('BOSS',WIDTH/2,by-4);
        }
    }
}

class PowerUp {
    constructor(x, y) { this.x=x-8;this.y=y;this.width=16;this.height=16;this.speed=1.5;this.alive=true;this.time=0; }
    update() { this.y+=this.speed;this.time+=0.1; if(this.y>HEIGHT+20)this.alive=false; }
    draw() {
        const glow=Math.sin(this.time)*0.3+0.7;
        ctx.globalAlpha=glow;
        ctx.fillStyle='#ffcc00'; ctx.fillRect(Math.floor(this.x),Math.floor(this.y),16,16);
        ctx.fillStyle='#ff8800'; ctx.fillRect(Math.floor(this.x)+2,Math.floor(this.y)+2,12,12);
        ctx.fillStyle='#ffffff';ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText('P',Math.floor(this.x)+8,Math.floor(this.y)+9);
        ctx.textBaseline='alphabetic'; ctx.globalAlpha=1;
    }
}

// ============================================================
// Screen Shake
// ============================================================
let shakeAmount=0, shakeX=0, shakeY=0;
function triggerShake(n) { shakeAmount=n; }
function updateShake() {
    if (shakeAmount>0) { shakeX=(Math.random()-0.5)*shakeAmount*2; shakeY=(Math.random()-0.5)*shakeAmount*2; shakeAmount*=0.9; if(shakeAmount<0.5)shakeAmount=0; }
    else { shakeX=0;shakeY=0; }
}

// ============================================================
// Game State
// ============================================================
let gameState='title', player, bullets=[], enemyBullets=[], enemies=[], powerups=[], boss=null;
let score=0, highScore=parseInt(localStorage.getItem('pixelBlasterHigh')||'0');
let wave=0, waveTimer=0, waveEnemiesLeft=0, combo=1, comboTimer=0, bossWave=false, titleTime=0;

const keys={};
document.addEventListener('keydown',(e)=>{
    keys[e.key]=true;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    if(gameState==='title'&&(e.key===' '||e.key==='Enter')) startGame();
    if(gameState==='gameover'&&(e.key===' '||e.key==='Enter')) gameState='title';
    audio.init();
});
document.addEventListener('keyup',(e)=>{ keys[e.key]=false; });

let touchX=null, touchY=null, touchShooting=false;
canvas.addEventListener('touchstart',(e)=>{
    e.preventDefault(); audio.init();
    if(gameState==='title'){startGame();return;} if(gameState==='gameover'){gameState='title';return;}
    const t=e.touches[0],r=canvas.getBoundingClientRect();
    touchX=(t.clientX-r.left)*(WIDTH/r.width); touchY=(t.clientY-r.top)*(HEIGHT/r.height); touchShooting=true;
});
canvas.addEventListener('touchmove',(e)=>{
    e.preventDefault(); const t=e.touches[0],r=canvas.getBoundingClientRect();
    touchX=(t.clientX-r.left)*(WIDTH/r.width); touchY=(t.clientY-r.top)*(HEIGHT/r.height);
});
canvas.addEventListener('touchend',(e)=>{ e.preventDefault(); touchShooting=false; touchX=null; touchY=null; });

// ============================================================
// Waves
// ============================================================
function startWave() {
    wave++; waveTimer=0; bossWave=(wave%5===0);
    if(bossWave) { waveEnemiesLeft=0; boss=new Boss(); } else { waveEnemiesLeft=5+wave*2; }
    audio.play('wave');
}

function spawnWaveEnemy() {
    if(waveEnemiesLeft<=0) return;
    const roll=Math.random();
    let type;
    if(wave<3) type=roll<0.7?1:2;
    else if(wave<6) type=roll<0.4?1:roll<0.75?2:3;
    else type=roll<0.25?1:roll<0.55?2:3;
    enemies.push(new Enemy(30+Math.random()*(WIDTH-100), -40, type));
    waveEnemiesLeft--;
}

function collides(a,b) { return a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y; }

// ============================================================
// Game Logic
// ============================================================
function startGame() {
    gameState='playing'; player=new Player();
    bullets=[];enemyBullets=[];enemies=[];powerups=[];boss=null;
    score=0;wave=0;combo=1;comboTimer=0;bossWave=false;
    startWave();
}

function updatePlaying() {
    if(touchShooting&&touchX!==null) {
        player.x+=(touchX-player.width/2-player.x)*0.15;
        player.y+=(touchY-player.height/2-40-player.y)*0.15;
        keys[' ']=true;
    }
    player.update();
    for(const b of bullets) b.update(); bullets=bullets.filter(b=>b.alive);
    for(const b of enemyBullets) b.update(); enemyBullets=enemyBullets.filter(b=>b.alive);
    for(const e of enemies) e.update(); enemies=enemies.filter(e=>e.alive);
    if(boss) { boss.update(); if(!boss.alive) { boss=null;bossWave=false;triggerShake(15); powerups.push(new PowerUp(WIDTH/2-20,100));powerups.push(new PowerUp(WIDTH/2+20,100)); } }
    for(const p of powerups) p.update(); powerups=powerups.filter(p=>p.alive);
    if(comboTimer>0) { comboTimer--; if(comboTimer<=0) combo=1; }
    waveTimer++;
    if(!bossWave&&waveEnemiesLeft>0&&waveTimer%(25-Math.min(wave*2,15))===0) spawnWaveEnemy();
    if(!bossWave&&waveEnemiesLeft<=0&&enemies.length===0) startWave();
    if(bossWave&&!boss&&enemies.length===0) startWave();

    // Collisions
    for(const b of bullets) {
        for(const e of enemies) { if(b.alive&&e.alive&&collides(b,e)){b.alive=false;e.hit();} }
        if(boss&&b.alive&&boss.phase===1&&collides(b,boss)){b.alive=false;boss.hit();}
    }
    for(const b of enemyBullets) { if(b.alive&&collides(b,player)){b.alive=false;if(player.hit()){gameOver();return;}triggerShake(8);} }
    for(const e of enemies) { if(e.alive&&collides(e,player)){e.alive=false;spawnExplosion(e.x+e.width/2,e.y+e.height/2,['#ff4444','#ff8800','#ffcc00'],20);if(player.hit()){gameOver();return;}triggerShake(10);} }
    for(const p of powerups) { if(p.alive&&collides(p,player)){p.alive=false;player.powerLevel=Math.min(player.powerLevel+1,3);audio.play('powerup');spawnExplosion(p.x+p.width/2,p.y+p.height/2,['#ffcc00','#ffff00','#ffffff'],10);} }

    for(const p of particles) p.update();
    particles.splice(0, particles.length, ...particles.filter(p=>p.life>0));
    updateShake();
    if(touchShooting) keys[' ']=true;
}

function gameOver() {
    gameState='gameover'; audio.play('gameover'); triggerShake(20);
    spawnExplosion(player.x+player.width/2, player.y+player.height/2, ['#00ff66','#00cc55','#ffffff','#ff4444'], 40);
    if(score>highScore) { highScore=score; localStorage.setItem('pixelBlasterHigh', highScore.toString()); }
}

// ============================================================
// Drawing
// ============================================================
function drawTitle() {
    titleTime+=0.03;
    ctx.fillStyle='#0a0a0a'; ctx.fillRect(0,0,WIDTH,HEIGHT);
    for(const s of stars){s.update();s.draw();}
    ctx.save(); ctx.textAlign='center';
    const glow=Math.sin(titleTime*2)*0.3+0.7;
    ctx.globalAlpha=glow*0.3; ctx.fillStyle='#00ff66'; ctx.font='bold 52px monospace'; ctx.fillText('PIXEL',WIDTH/2,180);
    ctx.fillStyle='#ff4444'; ctx.fillText('BLASTER',WIDTH/2,240);
    ctx.globalAlpha=1; ctx.fillStyle='#00ff66'; ctx.font='bold 48px monospace'; ctx.fillText('PIXEL',WIDTH/2,180);
    ctx.fillStyle='#ff4444'; ctx.fillText('BLASTER',WIDTH/2,240);
    ctx.fillStyle='#ffcc00'; ctx.font='14px monospace'; ctx.fillText('~ RETRO ARCADE SHOOTER ~',WIDTH/2,275);
    if(Math.sin(titleTime*3)>0){ctx.fillStyle='#ffffff';ctx.font='16px monospace';ctx.fillText('PRESS SPACE OR TAP TO START',WIDTH/2,380);}
    ctx.fillStyle='#888888';ctx.font='12px monospace';
    ctx.fillText('ARROW KEYS / WASD - MOVE',WIDTH/2,440);
    ctx.fillText('SPACE / Z - SHOOT',WIDTH/2,460);
    ctx.fillText('TOUCH - MOVE & AUTO-SHOOT',WIDTH/2,480);
    ctx.fillStyle='#ffcc00';ctx.font='14px monospace';ctx.fillText(`HIGH SCORE: ${highScore}`,WIDTH/2,540);
    drawSprite(SPRITES.enemy1,COLORS.enemy1,80,310+Math.sin(titleTime*2)*5,2);
    drawSprite(SPRITES.enemy2,COLORS.enemy2,WIDTH/2-12,310+Math.sin(titleTime*2+1)*5,2);
    drawSprite(SPRITES.enemy3,COLORS.enemy3,WIDTH-104,310+Math.sin(titleTime*2+2)*5,2);
    ctx.restore();
}

function drawHUD() {
    ctx.fillStyle='#ffffff';ctx.font='14px monospace';ctx.textAlign='left';ctx.fillText(`SCORE: ${score}`,10,HEIGHT-15);
    ctx.textAlign='right';ctx.fillText(`WAVE: ${wave}`,WIDTH-10,HEIGHT-15);
    ctx.textAlign='left';ctx.fillStyle='#00ff66';ctx.fillText('LIVES:',10,20);
    for(let i=0;i<player.lives;i++){ctx.fillStyle='#00ff66';ctx.fillRect(70+i*18,10,12,12);}
    ctx.fillStyle='#ffcc00';ctx.textAlign='right';
    ctx.fillText(`POWER: ${'|'.repeat(player.powerLevel)}${'\u00b7'.repeat(3-player.powerLevel)}`,WIDTH-10,20);
    if(combo>1){ctx.fillStyle='#ff8800';ctx.textAlign='center';ctx.font='bold 16px monospace';ctx.fillText(`x${combo} COMBO!`,WIDTH/2,HEIGHT-15);}
    if(waveTimer<90){
        const alpha=waveTimer<30?waveTimer/30:waveTimer>60?(90-waveTimer)/30:1;
        ctx.globalAlpha=alpha;ctx.fillStyle=bossWave?'#ff4444':'#ffffff';ctx.font='bold 28px monospace';ctx.textAlign='center';
        ctx.fillText(bossWave?'WARNING: BOSS!':`WAVE ${wave}`,WIDTH/2,HEIGHT/2-60);ctx.globalAlpha=1;
    }
}

function drawGameOver() {
    ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(0,0,WIDTH,HEIGHT);
    ctx.textAlign='center';ctx.fillStyle='#ff4444';ctx.font='bold 42px monospace';ctx.fillText('GAME OVER',WIDTH/2,HEIGHT/2-40);
    ctx.fillStyle='#ffffff';ctx.font='18px monospace';ctx.fillText(`FINAL SCORE: ${score}`,WIDTH/2,HEIGHT/2+20);
    ctx.fillStyle='#ffcc00';ctx.font='14px monospace';ctx.fillText(`HIGH SCORE: ${highScore}`,WIDTH/2,HEIGHT/2+50);
    if(score>=highScore&&score>0){ctx.fillStyle='#00ff66';ctx.font='bold 16px monospace';ctx.fillText('NEW HIGH SCORE!',WIDTH/2,HEIGHT/2+80);}
    if(Math.sin(Date.now()/300)>0){ctx.fillStyle='#888888';ctx.font='14px monospace';ctx.fillText('PRESS SPACE TO CONTINUE',WIDTH/2,HEIGHT/2+130);}
}

// ============================================================
// Main Loop
// ============================================================
function gameLoop() {
    switch(gameState) {
        case 'title': drawTitle(); break;
        case 'playing':
            updatePlaying();
            ctx.save(); ctx.translate(shakeX,shakeY);
            ctx.fillStyle='#0a0a0a'; ctx.fillRect(-10,-10,WIDTH+20,HEIGHT+20);
            for(const s of stars){s.update();s.draw();}
            for(const p of powerups) p.draw();
            for(const b of bullets) b.draw();
            for(const b of enemyBullets) b.draw();
            for(const e of enemies) e.draw();
            if(boss) boss.draw();
            player.draw();
            for(const p of particles) p.draw();
            ctx.restore(); drawHUD();
            break;
        case 'gameover':
            ctx.save();ctx.translate(shakeX,shakeY);
            ctx.fillStyle='#0a0a0a';ctx.fillRect(-10,-10,WIDTH+20,HEIGHT+20);
            for(const s of stars){s.update();s.draw();}
            for(const b of bullets) b.draw();
            for(const e of enemies) e.draw();
            for(const p of particles) p.draw();
            ctx.restore(); updateShake();
            for(const p of particles) p.update();
            particles.splice(0,particles.length,...particles.filter(p=>p.life>0));
            drawGameOver(); break;
    }
    requestAnimationFrame(gameLoop);
}

gameLoop();
