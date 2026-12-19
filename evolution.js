// evolution.js — how the birds learn.
//
// This technique is called "neuroevolution":
//   1. Start with a crowd of birds with random brains.
//   2. Let them all play until every one has crashed.
//   3. Keep the brains of the birds that survived longest.
//   4. Fill the next crowd with slightly mutated copies of those brains.
//   5. Repeat. Each generation tends to be a little better than the last.

const EVOLUTION = {
  populationSize: 50,
  eliteCount: 2,       // the very best brains are copied unchanged
  parentPool: 8,       // the top birds that are allowed to have children
  mutationRate: 0.15,  // chance that each weight changes
  mutationAmount: 0.4, // how big each change is
};

class Population {
  constructor() {
    this.generation = 1;
    this.birds = [];
    for (let i = 0; i < EVOLUTION.populationSize; i++) {
      this.birds.push(new Bird(new Brain()));
    }
  }

  // Call this once every bird has crashed.
  nextGeneration() {
    // Best birds first.
    const ranked = this.birds.slice().sort((a, b) => b.fitness - a.fitness);
    const newBirds = [];

    // The champions go through untouched, so progress is never lost.
    for (let i = 0; i < EVOLUTION.eliteCount; i++) {
      newBirds.push(new Bird(ranked[i].brain.copy()));
    }

    // Everyone else is a mutated child of one of the top birds.
    while (newBirds.length < EVOLUTION.populationSize) {
      const parent = ranked[Math.floor(Math.random() * EVOLUTION.parentPool)];
      const childBrain = parent.brain.copy();
      childBrain.mutate(EVOLUTION.mutationRate, EVOLUTION.mutationAmount);
      newBirds.push(new Bird(childBrain));
    }

    this.birds = newBirds;
    this.generation++;
  }
}
