import { SIMPLEX_NOISE_3D } from '@/lib/webgl/noise'

export const CORE_VERTEX_SHADER = /* glsl */ `
uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform vec3  uPointer;
uniform float uPointerStrength;
uniform float uPulse;
uniform float uDissolve;

attribute float aRandom;

varying float vNoise;
varying float vGlow;
varying float vAlpha;

${SIMPLEX_NOISE_3D}

void main() {
  vec3 direction = normalize(position);
  float radius = length(position);

  // Two octaves of drifting noise make the surface "think".
  float noise = snoise(direction * 1.6 + vec3(uTime * 0.18));
  float detail = snoise(direction * 4.2 - vec3(uTime * 0.27)) * 0.35;
  vec3 displaced = position + direction * (noise * 0.16 + detail * 0.08) * radius;

  // Click pulse: a shell-shaped wave expanding from the centre.
  float waveFront = uPulse * 1.8;
  float waveOffset = (radius - waveFront) * 7.0;
  float ripple = exp(-waveOffset * waveOffset) * (1.0 - uPulse) * step(0.001, uPulse);
  displaced += direction * ripple * 0.28;

  // Scroll burst: particles fly outward at individual speeds, far enough to clear the screen edges.
  float burstReach = uDissolve * (0.8 + aRandom * aRandom * 5.5);
  displaced += direction * burstReach;

  vec4 world = modelMatrix * vec4(displaced, 1.0);

  // Pointer: particles near the cursor light up and lean away from it.
  float pointerDistance = distance(world.xy, uPointer.xy);
  float influence = (1.0 - smoothstep(0.0, 0.85, pointerDistance)) * uPointerStrength;
  world.xyz += normalize(world.xyz - uPointer + vec3(0.0001)) * influence * 0.14;

  vec4 viewPosition = viewMatrix * world;
  gl_Position = projectionMatrix * viewPosition;
  gl_PointSize = uSize * uPixelRatio * (0.55 + aRandom * 0.9) * (1.0 + influence * 1.6 + ripple * 2.0) / -viewPosition.z;

  vNoise = noise;
  vGlow = clamp(influence + ripple * 3.0, 0.0, 1.0);
  vAlpha = (1.0 - 0.45 * uDissolve) * (0.45 + aRandom * 0.55);
}
`

export const CORE_FRAGMENT_SHADER = /* glsl */ `
uniform vec3 uColorCool;
uniform vec3 uColorHot;
uniform vec3 uColorFlare;

varying float vNoise;
varying float vGlow;
varying float vAlpha;

void main() {
  float distanceToCentre = length(gl_PointCoord - 0.5);
  if (distanceToCentre > 0.5) discard;

  float softness = pow(1.0 - smoothstep(0.0, 0.5, distanceToCentre), 1.6);
  vec3 color = mix(uColorCool, uColorHot, smoothstep(-0.35, 0.55, vNoise));
  color = mix(color, uColorFlare, vGlow);

  gl_FragColor = vec4(color * softness * 1.35, softness * vAlpha);
}
`
