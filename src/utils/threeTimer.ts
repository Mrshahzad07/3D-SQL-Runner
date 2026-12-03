import * as THREE from 'three';

type ThreeConsoleLevel = 'log' | 'warn' | 'error';
type ThreeConsoleFn = (level: ThreeConsoleLevel, message: string, ...params: unknown[]) => void;

let consoleHookInstalled = false;

/**
 * Registers Three.js's official setConsoleFunction hook to filter out the
 * upstream @react-three/fiber internal `new THREE.Clock()` deprecation notice
 * (Three r183+) while forwarding all other Three.js logs untouched.
 */
export function installThreeConsoleFilter(): void {
  if (consoleHookInstalled) return;
  consoleHookInstalled = true;

  const threeWithHook = THREE as unknown as {
    setConsoleFunction?: (fn: ThreeConsoleFn) => void;
  };

  if (typeof threeWithHook.setConsoleFunction !== 'function') return;

  threeWithHook.setConsoleFunction((level, message, ...params) => {
    if (
      level === 'warn' &&
      typeof message === 'string' &&
      message.includes('Clock: This module has been deprecated')
    ) {
      return;
    }
    const logger =
      level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
    logger(message, ...params);
  });
}

/**
 * Updates a ref-backed THREE.Timer instance on each frame and returns elapsed seconds.
 */
export function sampleTimerRef(timerRef: { current: THREE.Timer | null }): number {
  if (!timerRef.current) {
    timerRef.current = new THREE.Timer();
  }
  timerRef.current.update();
  return timerRef.current.getElapsed();
}
