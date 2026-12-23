import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { MIDDLE, PARTS } from './bedModel.js'

// The bed in 3D. This file brings three.js with it, so it is only ever loaded by itself
// (ScrollStory.jsx), once the page stands.

const { damp, lerp, smoothstep } = THREE.MathUtils
const point = new THREE.Vector3()

function geometryOf({ kind, size, at, turn = [0, 0, 0], color, round, sides = 10 }) {
  const shape =
    kind === 'tube' ? new THREE.CylinderGeometry(size[0], size[0], size[1], sides) : round ? new RoundedBoxGeometry(...size, 2, round) : new THREE.BoxGeometry(...size)
  const geometry = shape.index ? shape.toNonIndexed() : shape
  geometry.deleteAttribute('uv')
  geometry.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn)).setPosition(...at))

  const { r, g, b } = new THREE.Color(color)
  const colors = new Float32Array(geometry.attributes.position.count * 3)
  for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i)
  return geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
}

/** One mesh for each finish of a part, whatever number of shapes it has: the bed is drawn in some thirty steps, not two hundred. */
function meshesOf({ shapes }) {
  const finishes = new Map()
  shapes.forEach((shape) => {
    const finish = shape.finish ?? 'matte'
    finishes.set(finish, [...(finishes.get(finish) ?? []), geometryOf(shape)])
  })
  return [...finishes].map(([finish, geometries]) => ({ finish, geometry: mergeGeometries(geometries) }))
}

const makeMaterials = () => ({
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.04 }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.85 }),
  glass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
})

/** What metal and cloth mirror: a dark room with two large soft lamps and a warm strip, instead of a picture file. */
function furnish({ gl, scene }) {
  const room = new THREE.Scene()
  const lamp = (width, height, at, color, strength) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }))
    panel.position.set(...at)
    panel.lookAt(0, 0, 0)
    room.add(panel)
  }
  room.background = new THREE.Color('#15171d')
  lamp(5, 4, [-3, 5, 3], '#fffaf3', 7)
  lamp(3, 5, [6, 1, 2], '#b9c9e6', 1.6)
  lamp(6, 1, [1, 1.5, -6], '#f2a65a', 3)

  const maker = new THREE.PMREMGenerator(gl)
  scene.environment = maker.fromScene(room, 0.05).texture
  maker.dispose()
}

/**
 * `rig` is moved by the scroll (useScrollStory.js): where the bed is, how it is turned and
 * how far it has come apart. Read here for every picture, with what moves by itself on top.
 */
function Bed({ rig, labels, onReady }) {
  const outer = useRef(null)
  const inner = useRef(null)
  const parts = useRef([])
  const pointer = useRef({ x: 0, y: 0 })
  const lean = useRef({ x: 0, y: 0 })
  const pictures = useRef(0)

  const materials = useMemo(() => makeMaterials(), [])
  const models = useMemo(() => PARTS.map((part) => ({ ...part, meshes: meshesOf(part) })), [])

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined
    const follow = (event) => {
      pointer.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: (event.clientY / window.innerHeight) * 2 - 1 }
    }
    window.addEventListener('pointermove', follow, { passive: true })
    return () => window.removeEventListener('pointermove', follow)
  }, [])

  useFrame(({ clock, viewport, size, camera }, delta) => {
    const pose = rig.current
    const time = clock.elapsedTime
    const step = Math.min(delta, 0.1) // after a while out of sight, don't jump
    lean.current.x = damp(lean.current.x, pointer.current.x, 3, step)
    lean.current.y = damp(lean.current.y, pointer.current.y, 3, step)

    const metre = Math.min(viewport.width / pose.w, viewport.height / pose.h)
    outer.current.scale.setScalar(metre)
    outer.current.position.set(pose.x * viewport.width, pose.y * viewport.height + Math.sin(time * 0.9) * 0.025 * metre, 0)
    outer.current.rotation.x = pose.pitch + lean.current.y * 0.07
    inner.current.rotation.y = pose.yaw + Math.sin(time * 0.32) * 0.2 * pose.sway + lean.current.x * 0.16

    PARTS.forEach(({ at = [0, 0, 0], turn = [0, 0, 0], apart, module, label }, i) => {
      const part = parts.current[i]
      // They leave one after another, and come back the same way.
      const late = (i / PARTS.length) * 0.3
      const way = smoothstep(pose.apart, late, late + 0.7)
      const by = apart.by[pose.layout]
      const end = apart.turn ?? turn
      const drift = way * Math.sin(time * 0.7 + i * 1.7) * 0.018
      part.position.set(at[0] + by[0] * way, at[1] + by[1] * way + drift, at[2] + by[2] * way)
      part.rotation.set(lerp(turn[0], end[0], way), lerp(turn[1], end[1], way), lerp(turn[2], end[2], way))
      part.scale.setScalar(lerp(1, apart.grow ?? 1, way))

      const name = module && labels.current[module]
      if (!name) return
      name.style.opacity = pose.labels
      if (pose.labels === 0) return
      part.updateWorldMatrix(true, false)
      const spot = point.set(...label).applyMatrix4(part.matrixWorld).project(camera)
      name.style.transform = `translate(${((spot.x + 1) / 2) * size.width}px, ${((1 - spot.y) / 2) * size.height}px) translateX(-50%)`
    })

    pictures.current += 1
    if (pictures.current === 2) onReady()
  })

  return (
    <group ref={outer}>
      <group ref={inner}>
        <group position={MIDDLE.map((v) => -v)}>
          {models.map(({ id, meshes }, i) => (
            <group key={id} ref={(group) => { parts.current[i] = group }}>
              {meshes.map(({ finish, geometry }) => (
                <mesh key={finish} geometry={geometry} material={materials[finish]} castShadow={finish === 'matte' || finish === 'metal'} receiveShadow={finish === 'matte'} />
              ))}
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

/** `isShown`: false while the story is scrolled out of sight, when nothing is drawn at all. */
function BedScene({ rig, labels, isShown, onReady }) {
  return (
    <Canvas
      aria-hidden
      dpr={[1, 1.5]}
      shadows="percentage"
      camera={{ fov: 24, position: [0, 0, 12], near: 1, far: 40 }}
      gl={{ toneMapping: THREE.NeutralToneMapping }} // keeps the amber the page's own
      onCreated={furnish}
      frameloop={isShown ? 'always' : 'never'}
      resize={{ scroll: false }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <directionalLight
        position={[-4, 7, 5.5]}
        intensity={2.3}
        color="#fffaf2"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[5, 3, -5]} intensity={0.9} color="#f2a65a" />
      <Bed rig={rig} labels={labels} onReady={onReady} />
    </Canvas>
  )
}

export default BedScene
