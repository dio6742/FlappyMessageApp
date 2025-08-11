import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
  Platform,
  Vibration,
} from 'react-native';
import { updateRunAfterGame } from '../services/storage';
import { Analytics } from '../services/analytics';
import { useSettings } from '../context/SettingsContext';

// Basic Flappy-style prototype without external deps
// Constants
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const WORLD_WIDTH = SCREEN_WIDTH;
const WORLD_HEIGHT = SCREEN_HEIGHT; // simple: use full screen

const BIRD_RADIUS = 18;
const BIRD_X = Math.floor(WORLD_WIDTH * 0.25);
const GRAVITY_PX_PER_S2 = 1600; // gravity
const FLAP_VELOCITY_PX_PER_S = -520; // lift impulse

const PIPE_WIDTH = 70;
const PIPE_GAP = 180;
const PIPE_SPEED_PX_PER_S = 160;
const PIPE_SPAWN_INTERVAL_S = 1.4;
const MIN_GAP_TOP = 80;
const MAX_GAP_BOTTOM = WORLD_HEIGHT - 160; // keep gap on screen

// Types
type PipePair = {
  id: number;
  x: number; // left position of pipe pair
  gapTopY: number; // y where the gap starts
  gapBottomY: number; // y where the gap ends
  hasScored: boolean; // whether score for passing this pair is counted
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function randomGapY(): { gapTopY: number; gapBottomY: number } {
  const gapTopMin = MIN_GAP_TOP;
  const gapTopMax = Math.max(gapTopMin + 1, MAX_GAP_BOTTOM - PIPE_GAP);
  const top = gapTopMin + Math.random() * (gapTopMax - gapTopMin);
  return { gapTopY: top, gapBottomY: top + PIPE_GAP };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

const GameScreen: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const { settings } = useSettings();

  const haptic = (pattern: 'score' | 'gameover') => {
    if (!settings.hapticsEnabled) return;
    if (Platform.OS === 'ios') {
      // simple vibration substitute; can integrate Haptics API later
      Vibration.vibrate(pattern === 'score' ? 10 : 30);
    } else {
      Vibration.vibrate(pattern === 'score' ? 10 : 30);
    }
  };

  const birdYRef = useRef(WORLD_HEIGHT / 2);
  const birdVYRef = useRef(0);

  const [pipes, setPipes] = useState<PipePair[]>([]);

  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const timeSinceLastSpawnRef = useRef(0);
  const nextPipeIdRef = useRef(1);

  const worldStyle = useMemo(() => [styles.world, { width: WORLD_WIDTH, height: WORLD_HEIGHT }], []);

  const resetGame = useCallback(() => {
    setIsGameOver(false);
    setScore(0);
    birdYRef.current = WORLD_HEIGHT / 2;
    birdVYRef.current = 0;
    timeSinceLastSpawnRef.current = 0;
    nextPipeIdRef.current = 1;
    // initial pipes
    const first: PipePair = {
      id: nextPipeIdRef.current++,
      x: WORLD_WIDTH + 60,
      ...randomGapY(),
      hasScored: false,
    };
    const second: PipePair = {
      id: nextPipeIdRef.current++,
      x: first.x + (PIPE_WIDTH + 200),
      ...randomGapY(),
      hasScored: false,
    };
    setPipes([first, second]);
  }, []);

  const startGame = useCallback(() => {
    resetGame();
    setIsRunning(true);
    Analytics.startGame();
  }, [resetGame]);

  const stopLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const gameOver = useCallback(() => {
    setIsRunning(false);
    setIsGameOver(true);
    stopLoop();
    // Persist last/best score
    updateRunAfterGame(score).catch(() => {});
    Analytics.endGame(score);
    haptic('gameover');
  }, [score, stopLoop]);

  // Main loop
  const loop = useCallback(
    (ts: number) => {
      if (!isRunning) return;

      if (lastTsRef.current == null) {
        lastTsRef.current = ts;
      }
      const dtMs = ts - lastTsRef.current;
      lastTsRef.current = ts;
      const dt = dtMs / 1000; // seconds

      // Update bird physics
      const vy = birdVYRef.current + GRAVITY_PX_PER_S2 * dt;
      let y = birdYRef.current + vy * dt;

      // Collision with floor/ceiling
      if (y - BIRD_RADIUS <= 0) {
        y = BIRD_RADIUS;
        birdVYRef.current = 0;
        gameOver();
      } else if (y + BIRD_RADIUS >= WORLD_HEIGHT) {
        y = WORLD_HEIGHT - BIRD_RADIUS;
        birdVYRef.current = 0;
        gameOver();
      } else {
        birdVYRef.current = vy;
      }
      birdYRef.current = y;

      // Update pipes
      timeSinceLastSpawnRef.current += dt;

      let moved = false;
      setPipes(prev => {
        const newPipes: PipePair[] = [];
        for (const p of prev) {
          const newX = p.x - PIPE_SPEED_PX_PER_S * dt;
          if (newX + PIPE_WIDTH >= -20) {
            newPipes.push({ ...p, x: newX });
          }
        }
        // Spawn new pipes
        const needSpawn =
          timeSinceLastSpawnRef.current >= PIPE_SPAWN_INTERVAL_S &&
          (newPipes.length === 0 || newPipes[newPipes.length - 1].x < WORLD_WIDTH - 200);
        if (needSpawn) {
          const gap = randomGapY();
          newPipes.push({ id: nextPipeIdRef.current++, x: WORLD_WIDTH + 20, ...gap, hasScored: false });
          timeSinceLastSpawnRef.current = 0;
        }
        moved = true;
        return newPipes;
      });

      // Collision detection and scoring
      if (moved) {
        // Bird rect
        const birdLeft = BIRD_X - BIRD_RADIUS;
        const birdTop = birdYRef.current - BIRD_RADIUS;
        const birdRect = { x: birdLeft, y: birdTop, w: BIRD_RADIUS * 2, h: BIRD_RADIUS * 2 };

        setPipes(prev => {
          let changed = false;
          const updated = prev.map(p => {
            // top pipe rect: from 0 to gapTopY
            const topRect = { x: p.x, y: 0, w: PIPE_WIDTH, h: p.gapTopY };
            // bottom pipe rect: from gapBottomY to bottom
            const bottomRect = { x: p.x, y: p.gapBottomY, w: PIPE_WIDTH, h: WORLD_HEIGHT - p.gapBottomY };
            const hitTop = rectsOverlap(birdRect.x, birdRect.y, birdRect.w, birdRect.h, topRect.x, topRect.y, topRect.w, topRect.h);
            const hitBottom = rectsOverlap(birdRect.x, birdRect.y, birdRect.w, birdRect.h, bottomRect.x, bottomRect.y, bottomRect.w, bottomRect.h);
            if (hitTop || hitBottom) {
              gameOver();
            }
            // Scoring: once the bird passes center of pipe
            if (!p.hasScored && p.x + PIPE_WIDTH < BIRD_X - BIRD_RADIUS) {
              changed = true;
              setScore(s => {
                const next = s + 1;
                Analytics.scorePoint(next);
                haptic('score');
                return next;
              });
              return { ...p, hasScored: true };
            }
            return p;
          });
          return changed ? updated : prev;
        });
      }

      rafRef.current = requestAnimationFrame(loop);
    },
    [gameOver, isRunning],
  );

  useEffect(() => {
    if (isRunning) {
      lastTsRef.current = null;
      rafRef.current = requestAnimationFrame(loop);
      return () => {
        stopLoop();
      };
    }
    return undefined;
  }, [isRunning, loop, stopLoop]);

  const onTap = useCallback(() => {
    if (!isRunning) {
      if (isGameOver) {
        startGame();
        return;
      }
      // start from idle
      startGame();
      return;
    }
    // flap
    birdVYRef.current = FLAP_VELOCITY_PX_PER_S;
  }, [isGameOver, isRunning, startGame]);

  const onRestart = useCallback(() => {
    startGame();
  }, [startGame]);

  // Render helpers
  const renderPipes = useMemo(() => {
    return pipes.map(p => (
      <View key={p.id} style={[styles.pipePairContainer, { left: p.x, width: PIPE_WIDTH }]}>
        <View style={[styles.pipe, { height: p.gapTopY }]} />
        <View style={[styles.pipeGap, { height: p.gapBottomY - p.gapTopY }]} />
        <View style={[styles.pipe, { height: WORLD_HEIGHT - p.gapBottomY }]} />
      </View>
    ));
  }, [pipes]);

  return (
    <TouchableWithoutFeedback onPress={onTap}>
      <View style={worldStyle}>
        {/* Pipes */}
        {renderPipes}

        {/* Bird */}
        <View
          style={[
            styles.bird,
            {
              left: BIRD_X - BIRD_RADIUS,
              top: birdYRef.current - BIRD_RADIUS,
              width: BIRD_RADIUS * 2,
              height: BIRD_RADIUS * 2,
              borderRadius: BIRD_RADIUS,
              backgroundColor: settings.theme === 'theme_pack1' ? '#ff69b4' : '#ffce00',
              borderColor: settings.theme === 'theme_pack1' ? '#ff2d83' : '#e2a000',
            },
          ]}
        />

        {/* HUD */}
        <View style={styles.hud} pointerEvents="none">
          <Text style={styles.scoreText}>{score}</Text>
        </View>

        {/* Overlays */}
        {!isRunning && !isGameOver && (
          <View style={styles.overlay}>
            <Text style={styles.overlayTitle}>Tap to Start</Text>
            <Text style={styles.overlayText}>Tap anywhere to flap</Text>
          </View>
        )}
        {isGameOver && (
          <View style={styles.overlay}>
            <Text style={styles.overlayTitle}>Game Over</Text>
            <Text style={styles.overlayText}>Score: {score}</Text>
            <Text style={styles.overlayHint}>Tap to restart</Text>
          </View>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  world: {
    flex: 1,
    backgroundColor: '#87CEEB', // sky
    overflow: 'hidden',
  },
  bird: {
    position: 'absolute',
    backgroundColor: '#ffce00',
    borderWidth: 2,
    borderColor: '#e2a000',
  },
  pipePairContainer: {
    position: 'absolute',
    top: 0,
  },
  pipe: {
    backgroundColor: '#2ecc71',
    borderColor: '#27ae60',
    borderWidth: 2,
  },
  pipeGap: {
    backgroundColor: 'transparent',
  },
  hud: {
    position: 'absolute',
    top: 24,
    alignSelf: 'center',
  },
  scoreText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#1c3d5a',
    textShadowColor: 'rgba(255,255,255,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 24,
  },
  overlayTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
  },
  overlayText: {
    fontSize: 16,
    color: '#fff',
  },
  overlayHint: {
    marginTop: 8,
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
});

export default GameScreen; 