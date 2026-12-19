// game.js — the rules of the game. No drawing happens here, only physics.
// Keeping the rules separate from the drawing means the AI can practise
// much faster than the screen can draw.

const WORLD = {
  width: 400,
  height: 600,
  gravity: 0.45,       // how fast birds accelerate downward each frame
  flapStrength: -7.5,  // upward speed given by one flap (negative = up)
  pipeSpeed: 2.5,      // how far pipes move left each frame
  pipeWidth: 60,
  pipeGap: 150,        // height of the hole the bird flies through
  pipeSpacing: 220,    // horizontal distance between pipes
  birdX: 80,           // birds never move sideways; the pipes come to them
  birdRadius: 12,
};

class Bird {
  // brain is a Brain (see brain.js) for AI birds, or null for the human player.
  constructor(brain) {
    this.brain = brain;
    this.y = WORLD.height / 2;
    this.velocity = 0;
    this.alive = true;
    this.framesAlive = 0;
    this.fitness = 0; // how well this bird did; used by evolution.js
  }

  flap() {
    this.velocity = WORLD.flapStrength;
  }

  // The bird looks at the world and lets its brain decide whether to flap.
  think(nextPipe) {
    const inputs = [
      this.y / WORLD.height,                    // how high am I?
      this.velocity / 10,                       // how fast am I falling?
      (nextPipe.x - WORLD.birdX) / WORLD.width, // how far away is the pipe?
      (nextPipe.gapY - this.y) / WORLD.height,  // is the gap above or below me?
    ];
    if (this.brain.decide(inputs)) this.flap();
  }

  update() {
    this.velocity += WORLD.gravity;
    this.y += this.velocity;
    this.framesAlive++;
  }
}

class Pipe {
  constructor(x) {
    this.x = x;
    // gapY is the centre of the hole. Keep it away from the very top and bottom.
    const margin = 120;
    this.gapY = margin + Math.random() * (WORLD.height - margin * 2);
    this.passed = false;
  }
}

class World {
  constructor(birds) {
    this.birds = birds;
    this.pipes = [new Pipe(WORLD.width + 100)];
    this.score = 0; // number of pipes passed
  }

  // The first pipe that the birds have not flown past yet.
  nextPipe() {
    return this.pipes.find(
      (p) => p.x + WORLD.pipeWidth > WORLD.birdX - WORLD.birdRadius
    );
  }

  aliveCount() {
    return this.birds.filter((b) => b.alive).length;
  }

  allDead() {
    return this.aliveCount() === 0;
  }

  // Advance the whole game by one frame.
  step() {
    // 1. Move the pipes, add new ones, remove old ones.
    for (const pipe of this.pipes) pipe.x -= WORLD.pipeSpeed;

    const last = this.pipes[this.pipes.length - 1];
    if (last.x < WORLD.width - WORLD.pipeSpacing) {
      this.pipes.push(new Pipe(WORLD.width));
    }
    if (this.pipes[0].x + WORLD.pipeWidth < 0) this.pipes.shift();

    // 2. Count pipes that have just been passed.
    for (const pipe of this.pipes) {
      if (!pipe.passed && pipe.x + WORLD.pipeWidth < WORLD.birdX - WORLD.birdRadius) {
        pipe.passed = true;
        this.score++;
      }
    }

    // 3. Move every living bird and check whether it crashed.
    const next = this.nextPipe();
    for (const bird of this.birds) {
      if (!bird.alive) continue;
      if (bird.brain) bird.think(next);
      bird.update();

      if (this.hasCrashed(bird, next)) {
        bird.alive = false;
        // Fitness = how long it survived, minus a small penalty for dying
        // far from the gap. The penalty helps early generations, when every
        // bird dies at the first pipe, by rewarding the ones that got closest.
        bird.fitness = bird.framesAlive - Math.abs(bird.y - next.gapY) / 10;
      }
    }
  }

  hasCrashed(bird, pipe) {
    const r = WORLD.birdRadius;

    // Hit the ceiling or the floor?
    if (bird.y - r < 0 || bird.y + r > WORLD.height) return true;

    // Overlapping the pipe horizontally, but not inside the gap?
    const insidePipeX =
      WORLD.birdX + r > pipe.x && WORLD.birdX - r < pipe.x + WORLD.pipeWidth;
    const gapTop = pipe.gapY - WORLD.pipeGap / 2;
    const gapBottom = pipe.gapY + WORLD.pipeGap / 2;
    const insideGapY = bird.y - r > gapTop && bird.y + r < gapBottom;

    return insidePipeX && !insideGapY;
  }
}
