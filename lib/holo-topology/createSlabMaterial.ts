import { type Color, DoubleSide, ShaderMaterial } from 'three'

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

// Drifting scanlines, a sweeping interference band and brighter edges give the glass a live, projected look.
const FRAGMENT = /* glsl */ `
uniform float uTime;
uniform float uOpacity;
uniform vec3 uColor;
uniform vec3 uAccent;
varying vec2 vUv;

void main() {
  float lineOffset = abs(fract(vUv.y * 18.0 - uTime * 0.4) - 0.5);
  float scanlines = 1.0 - smoothstep(0.0, 0.07, lineOffset);

  float bandOffset = (vUv.x - fract(uTime * 0.11)) * 6.0;
  float band = exp(-bandOffset * bandOffset);

  float edge = max(smoothstep(0.44, 0.5, abs(vUv.x - 0.5)), smoothstep(0.4, 0.5, abs(vUv.y - 0.5)));

  vec3 color = mix(uColor, uAccent, band * 0.55);
  float alpha = uOpacity * (0.7 + scanlines * 0.9 + band * 1.8 + edge * 1.6);
  gl_FragColor = vec4(color, alpha);
}
`

export interface SlabMaterial {
  material: ShaderMaterial
  /** Mirrors a regular material's `opacity` so build-in fades can treat all tier materials alike. */
  opacity: number
  setTime: (seconds: number) => void
}

export function createSlabMaterial(color: Color, accent: Color, opacity: number): SlabMaterial {
  const material = new ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: opacity },
      uColor: { value: color },
      uAccent: { value: accent },
    },
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  })

  return {
    material,
    get opacity() {
      return material.uniforms.uOpacity.value as number
    },
    set opacity(value: number) {
      material.uniforms.uOpacity.value = value
    },
    setTime: (seconds) => {
      material.uniforms.uTime.value = seconds
    },
  }
}
