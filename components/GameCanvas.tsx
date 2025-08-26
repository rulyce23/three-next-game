"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Html, OrbitControls, Sky, Stars } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useRef, useState, useEffect } from "react";

export default function GameCanvas({ onGameOver }: { onGameOver: (score: number) => void }) {
  const [running, setRunning] = useState(true);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [seed, setSeed] = useState(Math.random());

  const handleRestart = () => {
    setScore(0);
    setRunning(true);
    setSeed(Math.random());
  };

  return (
    <Canvas camera={{ position: [0, 4, 10], fov: 60 }}>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 10, 5]} intensity={1.2} />
      <Sky sunPosition={[100, 20, 100]} turbidity={8} />
      <Stars radius={80} depth={50} count={5000} factor={4} saturation={0} fade />
      <OrbitControls enablePan={false} enableZoom={false} maxPolarAngle={Math.PI / 2.2} />

      <Runner
        running={running}
        onTick={(v) => setScore(v)}
        onCrash={(finalScore) => {
          setRunning(false);
          setBest((b) => Math.max(b, finalScore));
          onGameOver(finalScore);
        }}
        seed={seed}
      />

      {!running && (
        <Html center>
          <div className="card text-center">
            <div className="text-xl font-semibold">Game Over</div>
            <div className="mt-1 text-sm text-neutral-300">Skor: {score} • Best: {best}</div>
            <button className="mt-3" onClick={handleRestart}>Main Lagi</button>
          </div>
        </Html>
      )}

      <Float floatIntensity={2}>
        <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[50, 16, 32, 32]} />
          <meshStandardMaterial wireframe opacity={0.15} transparent />
        </mesh>
      </Float>
    </Canvas>
  );
}

function Runner({ running, onTick, onCrash, seed }: {
  running: boolean;
  onTick: (score: number) => void;
  onCrash: (finalScore: number) => void;
  seed: number;
}) {
  const player = useRef<THREE.Mesh>(null!);
  const obstacles = useRef<THREE.Group>(null!);
  const powerups = useRef<THREE.Group>(null!);
  const laneX = useRef(0);
  const velZ = useRef(0.12);
  const t = useRef(0);
  const jump = useRef({ y: 0, vy: 0, grounded: true });
  const hasShield = useRef(false);

  // Suara
  const jumpSound = useMemo(() => new Audio("/sounds/jump.mp3"), []);
  const powerupSound = useMemo(() => new Audio("/sounds/powerup.mp3"), []);
  const gameoverSound = useMemo(() => new Audio("/sounds/gameover.mp3"), []);

  const pattern = useMemo(() => makePattern(seed), [seed]);

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!running) return;
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") laneX.current = Math.max(-2, laneX.current - 2);
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") laneX.current = Math.min(2, laneX.current + 2);
      if ((e.key === " " || e.key === "ArrowUp" || e.key.toLowerCase() === "w") && jump.current.grounded) {
        jump.current.vy = 0.22;
        jump.current.grounded = false;
        jumpSound.play();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [running, jumpSound]);

  // Mobile controls (tap)
  useEffect(() => {
    const handleTouch = (e: TouchEvent) => {
      if (!running) return;
      const x = e.touches[0].clientX;
      const w = window.innerWidth;
      if (x < w / 3) laneX.current = Math.max(-2, laneX.current - 2);
      else if (x > (2 * w) / 3) laneX.current = Math.min(2, laneX.current + 2);
      else if (jump.current.grounded) {
        jump.current.vy = 0.22;
        jump.current.grounded = false;
        jumpSound.play();
      }
    };
    window.addEventListener("touchstart", handleTouch);
    return () => window.removeEventListener("touchstart", handleTouch);
  }, [running, jumpSound]);

  useFrame((_, delta) => {
    if (!running) return;
    t.current += delta;
    velZ.current = 0.12 + Math.min(0.3, t.current / 25);
    const s = Math.floor(t.current * 20);
    onTick(s);

    // Smooth lane move
    if (player.current) {
      player.current.position.x = THREE.MathUtils.damp(player.current.position.x, laneX.current, 10, delta);
    }

    // Jump physics
    if (player.current) {
      jump.current.y += jump.current.vy;
      jump.current.vy -= 0.012; // gravity
      if (jump.current.y <= 0) {
        jump.current.y = 0;
        jump.current.vy = 0;
        jump.current.grounded = true;
      }
      player.current.position.y = 0.5 + jump.current.y;
    }

    // Scroll obstacles
    if (obstacles.current) {
      for (const child of obstacles.current.children) {
        child.position.z += velZ.current;
        if (child.position.z > 5) {
          child.position.z = -100;
          const lanes = [-2, 0, 2];
          child.position.x = lanes[Math.floor(Math.random() * lanes.length)];
        }
      }
    }

    // Scroll powerups
    if (powerups.current) {
      for (const child of powerups.current.children) {
        child.position.z += velZ.current;
        if (child.position.z > 5) {
          child.position.z = -120;
          const lanes = [-2, 0, 2];
          child.position.x = lanes[Math.floor(Math.random() * lanes.length)];
        }
      }
    }

    // Collision with obstacles
    if (player.current && obstacles.current) {
      const p = player.current.position;
      for (const child of obstacles.current.children) {
        const c = child.position;
        if (Math.abs(p.x - c.x) < 0.8 && Math.abs(p.z - c.z) < 0.8 && Math.abs(p.y - c.y) < 1) {
          if (hasShield.current) {
            hasShield.current = false;
            child.position.z = -120; // reset obstacle
          } else {
            gameoverSound.play();
            onCrash(s);
            break;
          }
        }
      }
    }

    // Collision with powerups
    if (player.current && powerups.current) {
      const p = player.current.position;
      for (const child of powerups.current.children) {
        const c = child.position;
        if (Math.abs(p.x - c.x) < 0.8 && Math.abs(p.z - c.z) < 0.8 && Math.abs(p.y - c.y) < 1) {
          hasShield.current = true;
          powerupSound.play();
          child.position.z = -120; // reset powerup
        }
      }
    }
  });

  return (
    <group>
      {/* Player */}
      <mesh ref={player} position={[0, 0.5, 2]} castShadow>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color={hasShield.current ? "cyan" : "orange"} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Obstacles */}
      <group ref={obstacles}>
        {pattern.map((z, i) => (
          <mesh key={i} position={[[-2, 0, 2][i % 3], 0.5, z]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="red" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Powerups */}
      <group ref={powerups}>
        {pattern.filter((_, i) => i % 15 === 0).map((z, i) => (
          <mesh key={i} position={[[-2, 0, 2][i % 3], 0.5, z - 10]}>
            <icosahedronGeometry args={[0.4, 0]} />
            <meshStandardMaterial color="cyan" emissive="blue" emissiveIntensity={0.6} />
          </mesh>
        ))}
      </group>

      {/* Track */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} receiveShadow>
        <planeGeometry args={[8, 200, 10, 50]} />
        <meshStandardMaterial color={"#111"} />
      </mesh>

      {/* Lane markers */}
      {[-2, 0, 2].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, -20]}>
          <planeGeometry args={[0.05, 200]} />
          <meshBasicMaterial color={"white"} transparent opacity={0.2} />
        </mesh>
      ))}
    </group>
  );
}

function makePattern(seed: number) {
  const rng = mulberry32(Math.floor(seed * 1e6));
  const arr: number[] = [];
  let z = -5;
  for (let i = 0; i < 120; i++) {
    z -= 3 + Math.floor(rng() * 3);
    arr.push(z);
  }
  return arr;
}

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
