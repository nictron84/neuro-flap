# Neuro Flap

A Flappy Bird-style browser game with two modes: play it yourself, or watch 50 birds with tiny neural networks teach themselves to play through evolution.

**Play it here:** `https://YOUR-USERNAME.github.io/neuro-flap/` (replace with your link once GitHub Pages is on)

Built with plain JavaScript and the HTML canvas. No libraries, no build step, and the neural network is written from scratch.

## How the AI works

Each AI bird has a small neural network for a brain: 4 inputs, 6 hidden neurons, 1 output. Every frame the bird feeds in four numbers (its height, its falling speed, the distance to the next pipe, and whether the gap is above or below it) and the network answers one question: flap or don't flap.

Nobody tells the birds how to play. The first generation has completely random brains and most crash immediately. When all 50 have crashed, the ones that survived longest are copied, the copies are randomly tweaked a little, and the new crowd tries again. This is called neuroevolution. It usually takes somewhere between 10 and 35 generations before a bird appears that can fly more or less forever, and occasionally a run gets stuck and needs a restart (tap "Watch AI learn" again).

## Files

| File | What it does |
| --- | --- |
| `index.html` | The page: canvas, buttons, and score display |
| `style.css` | Colours and layout, sized for phones first |
| `game.js` | Game rules and physics: birds, pipes, collisions |
| `brain.js` | The neural network |
| `evolution.js` | Selection and mutation between generations |
| `main.js` | Drawing, touch input, and the main loop |

## Running it

Open `index.html` in any browser. That's it.

## Ideas for what to build next

Each of these is a good small commit, roughly in order of difficulty.

1. Change the numbers at the top of `game.js` and `evolution.js` (gap size, population size, mutation rate) and see how learning changes.
2. Add a sound or a screen flash when the player scores.
3. Save the player's best score with `localStorage` so it survives a page refresh.
4. Draw the best bird's neural network on screen, with line thickness showing each weight.
5. Draw a chart of the best score per generation.
6. Add a "race the AI" mode where you fly alongside the champion bird.
7. Add crossover: make each child from two parents instead of one.
8. Port the game to Python with Pygame, or to Unity with C#, reusing the same brain and evolution ideas.
