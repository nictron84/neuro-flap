// brain.js — a tiny neural network, written from scratch with no libraries.
//
//   4 inputs  ->  6 hidden neurons  ->  1 output ("should I flap?")
//
// Every connection has a "weight" (a number). The brain's behaviour is
// decided entirely by those numbers. Nobody programs them by hand:
// evolution.js finds good ones by trial and error.

const BRAIN_INPUTS = 4;
const BRAIN_HIDDEN = 6;

// A random number that is usually close to 0 (a "bell curve").
function randomGaussian() {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

class Brain {
  constructor() {
    // hiddenWeights[h][i] = strength of the link from input i to hidden neuron h
    this.hiddenWeights = [];
    this.hiddenBias = [];
    // outputWeights[h] = strength of the link from hidden neuron h to the output
    this.outputWeights = [];
    this.outputBias = randomGaussian();

    for (let h = 0; h < BRAIN_HIDDEN; h++) {
      const row = [];
      for (let i = 0; i < BRAIN_INPUTS; i++) row.push(randomGaussian());
      this.hiddenWeights.push(row);
      this.hiddenBias.push(randomGaussian());
      this.outputWeights.push(randomGaussian());
    }
  }

  // Feed the inputs through the network. Returns true to flap, false to wait.
  decide(inputs) {
    let output = this.outputBias;
    for (let h = 0; h < BRAIN_HIDDEN; h++) {
      let sum = this.hiddenBias[h];
      for (let i = 0; i < BRAIN_INPUTS; i++) {
        sum += inputs[i] * this.hiddenWeights[h][i];
      }
      // tanh squashes any number into the range -1..1 (the "activation function")
      output += Math.tanh(sum) * this.outputWeights[h];
    }
    return output > 0;
  }

  // An exact duplicate of this brain.
  copy() {
    const clone = new Brain();
    clone.hiddenWeights = this.hiddenWeights.map((row) => row.slice());
    clone.hiddenBias = this.hiddenBias.slice();
    clone.outputWeights = this.outputWeights.slice();
    clone.outputBias = this.outputBias;
    return clone;
  }

  // Randomly nudge some of the weights. This is how new behaviour appears.
  //   rate   = chance that each weight gets changed (0.1 = 10%)
  //   amount = how big the change is
  mutate(rate, amount) {
    const nudge = (w) =>
      Math.random() < rate ? w + randomGaussian() * amount : w;

    this.hiddenWeights = this.hiddenWeights.map((row) => row.map(nudge));
    this.hiddenBias = this.hiddenBias.map(nudge);
    this.outputWeights = this.outputWeights.map(nudge);
    this.outputBias = nudge(this.outputBias);
  }
}
