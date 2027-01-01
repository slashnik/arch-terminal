# Playground

A small, browser-based arcade and beat-making playground built with React and Vite.

## What you can do

- Play Pong against the computer, Snake, and two-player Tic-tac-toe.
- Make a loop in the built-in step sequencer, adjust the tempo, and play it with browser audio.
- Open [WebVM](https://webvm.io) in a new tab to explore a Linux virtual machine in your browser.
- Visit the social links in the footer from any section.

## Run locally

```sh
pnpm install
pnpm dev
```

Use the arrow keys or WASD to move in the arcade games. In the studio, toggle steps in the grid and press play; audio starts after a user interaction as required by the browser.

## WebVM

The site links to the official [WebVM](https://webvm.io) experience in a new tab instead of embedding or hosting its runtime. WebVM runs Linux in the browser; it has its own root user inside the VM and optional networking features, so it remains separate from this site.
