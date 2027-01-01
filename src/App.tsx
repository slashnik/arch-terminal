import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import "./App.css";

type View = "home" | "arcade" | "studio";
type Game = "pong" | "snake" | "tictactoe";

const games: { id: Game; title: string; description: string; icon: string; tag: string }[] = [
  { id: "pong", title: "Pong", description: "A quick rally against the computer.", icon: "◉", tag: "2 MIN" },
  { id: "snake", title: "Snake", description: "Eat, grow, and don't hit yourself.", icon: "〰", tag: "ARCADE" },
  { id: "tictactoe", title: "Tic-tac-toe", description: "A tiny strategy classic for two.", icon: "⌗", tag: "2 PLAYERS" },
];

const socialLinks = [
  { label: "GitHub", href: "https://github.com/slashnik" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "YouTube", href: "https://www.youtube.com/@slashnik-ey" },
  { label: "Steam", href: "https://steamcommunity.com/id/slashnik-ey/" },
  { label: "Contact", href: "mailto:durunda735@proton.me" },
];

const instruments = [
  { id: "kick", label: "KICK", note: "C2", frequency: 110, wave: "sine" as OscillatorType },
  { id: "snare", label: "SNARE", note: "D3", frequency: 196, wave: "triangle" as OscillatorType },
  { id: "hat", label: "HI-HAT", note: "F#3", frequency: 370, wave: "square" as OscillatorType },
  { id: "bass", label: "BASS", note: "C3", frequency: 130.81, wave: "sawtooth" as OscillatorType },
];

const initialPattern = [
  [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
  [false, false, true, false, false, false, true, false, false, false, true, false, false, false, true, false],
  [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false],
  [true, false, false, true, false, false, true, false, true, false, false, true, false, false, true, false],
];

function PongGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState({ player: 0, cpu: 0 });

  useEffect(() => {
    if (!playing) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const width = canvas.width;
    const height = canvas.height;
    const paddleHeight = 76;
    const paddleWidth = 9;
    let playerY = height / 2 - paddleHeight / 2;
    let cpuY = playerY;
    let ballX = width / 2;
    let ballY = height / 2;
    let velocityX = 4;
    let velocityY = 3;
    let frame = 0;
    let animation = 0;

    const movePaddle = (event: KeyboardEvent) => {
      if (event.key === "ArrowUp" || event.key.toLowerCase() === "w") playerY -= 28;
      if (event.key === "ArrowDown" || event.key.toLowerCase() === "s") playerY += 28;
      playerY = Math.max(0, Math.min(height - paddleHeight, playerY));
    };
    window.addEventListener("keydown", movePaddle);

    const draw = () => {
      context.fillStyle = "#10151a";
      context.fillRect(0, 0, width, height);
      context.setLineDash([6, 8]);
      context.strokeStyle = "#343e40";
      context.beginPath();
      context.moveTo(width / 2, 0);
      context.lineTo(width / 2, height);
      context.stroke();
      context.setLineDash([]);

      context.fillStyle = "#d5fb63";
      context.fillRect(18, playerY, paddleWidth, paddleHeight);
      context.fillStyle = "#7c83fd";
      context.fillRect(width - 27, cpuY, paddleWidth, paddleHeight);
      context.beginPath();
      context.arc(ballX, ballY, 7, 0, Math.PI * 2);
      context.fillStyle = "#f7f5ed";
      context.fill();

      ballX += velocityX;
      ballY += velocityY;
      if (ballY < 7 || ballY > height - 7) velocityY *= -1;
      cpuY += (ballY - (cpuY + paddleHeight / 2)) * 0.075;
      cpuY = Math.max(0, Math.min(height - paddleHeight, cpuY));

      if (ballX < 34 && ballY > playerY - 5 && ballY < playerY + paddleHeight + 5 && velocityX < 0) {
        velocityX *= -1.05;
        ballX = 34;
      }
      if (ballX > width - 34 && ballY > cpuY - 5 && ballY < cpuY + paddleHeight + 5 && velocityX > 0) {
        velocityX *= -1.05;
        ballX = width - 34;
      }
      if (ballX < 0 || ballX > width) {
        const playerScored = ballX > width;
        setScore((current) => ({
          player: current.player + (playerScored ? 1 : 0),
          cpu: current.cpu + (playerScored ? 0 : 1),
        }));
        ballX = width / 2;
        ballY = height / 2;
        velocityX = (playerScored ? -1 : 1) * 4;
        velocityY = (Math.random() > 0.5 ? 1 : -1) * 3;
      }
      if (frame % 2 === 0) animation = window.requestAnimationFrame(draw);
      frame += 1;
    };
    animation = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animation);
      window.removeEventListener("keydown", movePaddle);
    };
  }, [playing, round]);

  const start = () => {
    setScore({ player: 0, cpu: 0 });
    setRound((value) => value + 1);
    setPlaying(true);
  };

  return (
    <div className="game-screen">
      <div className="game-score"><span>YOU <b>{score.player}</b></span><span>CPU <b>{score.cpu}</b></span></div>
      <canvas ref={canvasRef} width="640" height="360" className="pong-canvas" aria-label="Pong game" />
      <div className="game-controls">
        <span>MOVE WITH <kbd>W</kbd> <kbd>S</kbd> OR <kbd>↑</kbd> <kbd>↓</kbd></span>
        <button className="button button-small" onClick={start}>{playing ? "RESTART" : "START GAME"} <span>↗</span></button>
      </div>
    </div>
  );
}

function SnakeGame() {
  const [snake, setSnake] = useState([{ x: 7, y: 6 }, { x: 6, y: 6 }, { x: 5, y: 6 }]);
  const [food, setFood] = useState({ x: 12, y: 6 });
  const [direction, setDirection] = useState({ x: 1, y: 0 });
  const directionRef = useRef(direction);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const boardWidth = 20;
  const boardHeight = 13;

  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const next = key === "arrowup" || key === "w" ? { x: 0, y: -1 }
        : key === "arrowdown" || key === "s" ? { x: 0, y: 1 }
          : key === "arrowleft" || key === "a" ? { x: -1, y: 0 }
            : key === "arrowright" || key === "d" ? { x: 1, y: 0 } : null;
      if (next && (next.x !== -directionRef.current.x || next.y !== -directionRef.current.y)) {
        event.preventDefault();
        directionRef.current = next;
        setDirection(next);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setSnake((current) => {
        const head = { x: current[0].x + directionRef.current.x, y: current[0].y + directionRef.current.y };
        const ate = head.x === food.x && head.y === food.y;
        const body = ate ? current : current.slice(0, -1);
        if (head.x < 0 || head.x >= boardWidth || head.y < 0 || head.y >= boardHeight
          || body.some((piece) => piece.x === head.x && piece.y === head.y)) {
          setPlaying(false);
          return current;
        }
        if (ate) {
          setScore((value) => value + 1);
          setFood({ x: Math.floor(Math.random() * boardWidth), y: Math.floor(Math.random() * boardHeight) });
        }
        return [head, ...body];
      });
    }, 135);
    return () => window.clearInterval(timer);
  }, [playing, food]);

  const start = () => {
    directionRef.current = { x: 1, y: 0 };
    setDirection({ x: 1, y: 0 });
    setSnake([{ x: 7, y: 6 }, { x: 6, y: 6 }, { x: 5, y: 6 }]);
    setFood({ x: 12, y: 6 });
    setScore(0);
    setPlaying(true);
  };

  return (
    <div className="game-screen">
      <div className="snake-meta"><span>{playing ? "IN THE ZONE" : "READY WHEN YOU ARE"}</span><span>SCORE <b>{score}</b></span></div>
      <div className="snake-board" style={{ "--columns": boardWidth, "--rows": boardHeight } as CSSProperties} aria-label="Snake game board">
        {Array.from({ length: boardWidth * boardHeight }, (_, index) => {
          const x = index % boardWidth;
          const y = Math.floor(index / boardWidth);
          const snakeIndex = snake.findIndex((part) => part.x === x && part.y === y);
          const isFood = food.x === x && food.y === y;
          return <span key={index} className={`snake-cell ${snakeIndex === 0 ? "snake-head" : snakeIndex > 0 ? "snake-body" : ""} ${isFood ? "snake-food" : ""}`} />;
        })}
      </div>
      <div className="game-controls">
        <span>WASD OR ARROW KEYS</span>
        <button className="button button-small" onClick={start}>{playing ? "RESTART" : "START GAME"} <span>↗</span></button>
      </div>
    </div>
  );
}

function TicTacToeGame() {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [player, setPlayer] = useState("X");
  const [winner, setWinner] = useState<string | null>(null);
  const winningLines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

  const play = (index: number) => {
    if (board[index] || winner) return;
    const next = [...board];
    next[index] = player;
    setBoard(next);
    if (winningLines.some((line) => line.every((cell) => next[cell] === player))) setWinner(player);
    else if (next.every(Boolean)) setWinner("DRAW");
    else setPlayer(player === "X" ? "O" : "X");
  };
  const reset = () => { setBoard(Array(9).fill(null)); setPlayer("X"); setWinner(null); };

  return (
    <div className="game-screen ttt-screen">
      <p className="ttt-status">{winner ? (winner === "DRAW" ? "IT'S A DRAW" : `${winner} WINS!`) : `${player}'S TURN`}</p>
      <div className="ttt-board">
        {board.map((cell, index) => <button key={index} className={`ttt-cell ${cell === "X" ? "mark-x" : "mark-o"}`} onClick={() => play(index)} aria-label={`Cell ${index + 1}${cell ? `, ${cell}` : ""}`} disabled={!!cell || !!winner}>{cell}</button>)}
      </div>
      <div className="game-controls"><span>TAKE TURNS WITH A FRIEND</span><button className="button button-small" onClick={reset}>NEW ROUND <span>↗</span></button></div>
    </div>
  );
}

function Studio() {
  const [pattern, setPattern] = useState(initialPattern);
  const [bpm, setBpm] = useState(112);
  const [playing, setPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const audioRef = useRef<AudioContext | null>(null);
  const stepRef = useRef(0);

  const playNote = useCallback((instrumentIndex: number) => {
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;
    const audio = audioRef.current ?? new AudioContextClass();
    audioRef.current = audio;
    if (audio.state === "suspended") void audio.resume();
    const instrument = instruments[instrumentIndex];
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = instrument.wave;
    oscillator.frequency.setValueAtTime(instrument.frequency, audio.currentTime);
    if (instrument.id === "kick") {
      oscillator.frequency.exponentialRampToValueAtTime(45, audio.currentTime + 0.14);
    }
    gain.gain.setValueAtTime(instrument.id === "hat" ? 0.055 : 0.16, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + (instrument.id === "kick" ? 0.22 : 0.12));
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.24);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const tick = () => {
      const step = stepRef.current;
      setCurrentStep(step);
      pattern.forEach((row, rowIndex) => { if (row[step]) playNote(rowIndex); });
      stepRef.current = (step + 1) % 16;
    };
    tick();
    const timer = window.setInterval(tick, 60000 / bpm / 4);
    return () => window.clearInterval(timer);
  }, [playing, bpm, pattern, playNote]);

  useEffect(() => () => { void audioRef.current?.close(); }, []);

  const toggleStep = (row: number, step: number) => {
    setPattern((current) => current.map((line, lineIndex) => lineIndex === row
      ? line.map((active, stepIndex) => stepIndex === step ? !active : active)
      : line));
  };
  const clearPattern = () => setPattern(instruments.map(() => Array(16).fill(false)));
  const togglePlayback = () => {
    if (playing) {
      setPlaying(false);
      setCurrentStep(-1);
      return;
    }
    const AudioContextClass = window.AudioContext;
    if (AudioContextClass) {
      const audio = audioRef.current ?? new AudioContextClass();
      audioRef.current = audio;
      if (audio.state === "suspended") void audio.resume();
    }
    stepRef.current = 0;
    setPlaying(true);
  };

  return (
    <section className="studio-panel">
      <div className="studio-toolbar">
        <div className="studio-name"><span className="studio-mark">◈</span><span><b>little studio</b><small>STEP SEQUENCER · 01</small></span></div>
        <div className="studio-actions">
          <label className="bpm-control">BPM <input type="number" min="60" max="180" value={bpm} onChange={(event) => setBpm(Math.max(60, Math.min(180, Number(event.target.value) || 60)))} /><span>♩</span></label>
          <button className={`play-button ${playing ? "is-playing" : ""}`} onClick={togglePlayback} aria-label={playing ? "Stop playback" : "Start playback"}>{playing ? "■" : "▶"}</button>
        </div>
      </div>
      <div className="sequencer">
        <div className="step-numbers"><span className="instrument-spacer" />{Array.from({ length: 16 }, (_, index) => <span className={`step-number ${index % 4 === 0 ? "bar-start" : ""} ${currentStep === index ? "playing-step-number" : ""}`} key={index}>{index % 4 === 0 ? index / 4 + 1 : "·"}</span>)}</div>
        {instruments.map((instrument, rowIndex) => (
          <div className="track-row" key={instrument.id}>
            <div className="track-label"><span className={`track-color track-${instrument.id}`} /><span><b>{instrument.label}</b><small>{instrument.note}</small></span></div>
            <div className="track-steps">{pattern[rowIndex].map((active, step) => (
              <button key={step} onClick={() => toggleStep(rowIndex, step)} aria-label={`${instrument.label}, step ${step + 1}${active ? ", active" : ", inactive"}`} aria-pressed={active} className={`step ${active ? `step-on step-${instrument.id}` : ""} ${step % 4 === 0 ? "bar-start" : ""} ${currentStep === step ? "current-step" : ""}`} />
            ))}</div>
          </div>
        ))}
      </div>
      <div className="studio-bottom"><span><i className={`live-dot ${playing ? "live" : ""}`} />{playing ? "PLAYING YOUR LOOP" : "CLICK A STEP TO MAKE A BEAT"}</span><button onClick={clearPattern}>CLEAR PATTERN ↺</button></div>
      <p className="studio-note">Your browser makes the sounds. Plug in headphones and make something.</p>
    </section>
  );
}

function SiteFooter({ message }: { message: string }) {
  return (
    <footer className="site-footer">
      <span className="footer-message">{message}</span>
      <nav className="social-links" aria-label="Social links">
        {socialLinks.map((link) => {
          const external = link.href.startsWith("https://");
          return <a key={link.label} href={link.href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>{link.label}<span>↗</span></a>;
        })}
      </nav>
    </footer>
  );
}

export default function App() {
  const [view, setView] = useState<View>("home");
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const openArcade = (game?: Game) => {
    setSelectedGame(game ?? null);
    setView("arcade");
  };

  return (
    <main className="app-shell">
      <header className="site-header">
        <button className="wordmark" onClick={() => setView("home")} aria-label="Go to home"><span className="wordmark-icon">a.</span><span>PLAYGROUND<small>INTERNET, IN ONE PLACE</small></span></button>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={view === "home" ? "nav-active" : ""} onClick={() => setView("home")}>HOME</button>
          <button className={view === "arcade" ? "nav-active" : ""} onClick={() => openArcade()}>ARCADE <span className="nav-count">03</span></button>
          <button className={view === "studio" ? "nav-active" : ""} onClick={() => setView("studio")}>STUDIO <span className="nav-new">NEW</span></button>
          <a href="https://webvm.io" target="_blank" rel="noreferrer">WEBVM ↗</a>
        </nav>
        <div className="header-status"><span className="status-pip" />ALL SYSTEMS FUN</div>
      </header>

      {view === "home" && <div className="page home-page">
        <section className="hero">
          <div className="hero-copy"><span className="eyebrow"><span className="hero-spark">✳</span> YOUR LITTLE CORNER OF THE INTERNET</span><h1>Less scrolling.<br /><em>More playing.</em></h1><p>A tiny collection of games, sounds, and things to mess around with. Pick a lane or make your own.</p>
            <div className="hero-actions"><button className="button" onClick={() => openArcade()}>GO PLAY <span>↗</span></button><button className="text-button" onClick={() => setView("studio")}>MAKE A BEAT <span>→</span></button></div>
          </div>
          <div className="hero-art" aria-label="Playground graphic"><div className="art-sun" /><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><span className="art-ball">✳</span><span className="art-label art-label-top">NO DOWNLOADS</span><span className="art-label art-label-bottom">JUST PRESS PLAY</span><span className="art-star">✦</span><span className="art-cross">✳</span></div>
          <div className="hero-index"><span>EST. RIGHT NOW</span><span>001 — 004</span></div>
        </section>

        <section className="home-section">
          <div className="section-heading"><div><span className="eyebrow">THE GOOD STUFF</span><h2>Choose your adventure<span className="heading-period">.</span></h2></div><button className="view-all" onClick={() => openArcade()}>VIEW ALL <span>↗</span></button></div>
          <div className="feature-grid">
            <button className="feature-card feature-pong" onClick={() => openArcade("pong")}><span className="card-kicker">01 / ARCADE CLASSIC</span><span className="feature-icon pong-icon"><i /><b /></span><span className="feature-copy"><strong>Pong</strong><small>One paddle. One ball. One more round.</small></span><span className="card-arrow">↗</span></button>
            <button className="feature-card feature-snake" onClick={() => openArcade("snake")}><span className="card-kicker">02 / ARCADE CLASSIC</span><span className="feature-icon snake-icon">〰</span><span className="feature-copy"><strong>Snake</strong><small>Small snake, big ambitions.</small></span><span className="card-arrow">↗</span></button>
            <button className="feature-card feature-studio" onClick={() => setView("studio")}><span className="card-kicker">03 / MAKE SOME NOISE</span><span className="feature-icon studio-icon">♫</span><span className="feature-copy"><strong>Little Studio</strong><small>Tap out a beat. Hear it come alive.</small></span><span className="card-arrow">↗</span></button>
            <a className="feature-card feature-webvm" href="https://webvm.io" target="_blank" rel="noreferrer"><span className="card-kicker">04 / BROWSER LINUX</span><span className="feature-icon webvm-card-icon">&gt;_</span><span className="feature-copy"><strong>WebVM</strong><small>Explore Linux in your browser.</small></span><span className="card-arrow">↗</span></a>
          </div>
        </section>
        <SiteFooter message="MADE FOR THE IN-BETWEEN MOMENTS" />
      </div>}

      {view === "arcade" && <div className="page subpage">
        <div className="page-heading"><span className="eyebrow">THE ARCADE · THREE WAYS TO KILL FIVE MINUTES</span><h1>Pick a game<span className="heading-period">.</span></h1><p>No quarters needed. Pick a game and jump right in.</p></div>
        <div className="arcade-layout">
          <div className="game-list">{games.map((game, index) => <button className={`game-choice ${selectedGame === game.id ? "game-choice-active" : ""}`} key={game.id} onClick={() => setSelectedGame(game.id)}><span className="game-choice-index">0{index + 1}</span><span className="game-choice-icon">{game.icon}</span><span className="game-choice-copy"><b>{game.title}</b><small>{game.description}</small></span><span className="game-tag">{game.tag}</span></button>)}</div>
          <section className="play-window"><div className="play-window-bar"><span><i /><i /><i /></span><span>PLAYGROUND / {selectedGame ? games.find((game) => game.id === selectedGame)?.title.toUpperCase() : "SELECT A GAME"}</span><span>● LIVE</span></div>
            {selectedGame === "pong" ? <PongGame /> : selectedGame === "snake" ? <SnakeGame /> : selectedGame === "tictactoe" ? <TicTacToeGame /> : <div className="empty-game"><span>✳</span><h2>Choose your game.</h2><p>Pick something from the list to get going.</p></div>}
          </section>
        </div>
        <SiteFooter message="BUILT FOR A LITTLE FRIENDLY COMPETITION" />
      </div>}

      {view === "studio" && <div className="page subpage studio-page">
        <div className="page-heading"><span className="eyebrow">MAKE A LITTLE NOISE</span><h1>Find your rhythm<span className="heading-period">.</span></h1><p>A tiny beat-making playground. Add a few steps, press play, and see what happens.</p></div>
        <Studio />
        <SiteFooter message="NO WRONG NOTES AROUND HERE" />
      </div>}
      <div className="ambient-shape ambient-one" /><div className="ambient-shape ambient-two" />
    </main>
  );
}
