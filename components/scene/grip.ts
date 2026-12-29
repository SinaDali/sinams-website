// Things you can take hold of and turn. A flick keeps them going; then they calm down.
import * as THREE from 'three'
import type { Keep } from './studio'

const TURN = Math.PI * 2
const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v))
const unseen = new THREE.MeshBasicMaterial({ visible: false })

export type Grip = {
  hit: THREE.Mesh // the invisible shape that a finger or pointer can catch
  held: boolean
  calm: boolean // reduced motion: it follows the hand, and nothing more
  x: number // lean, in radians
  y: number // turn, in radians
  pull: (dx: number, dy: number) => void
  step: (dt: number) => void
}

/** `home`: the thing always swings back to its front, like a compass. Otherwise it coasts to a stop. */
export function createGrip(keep: Keep, parent: THREE.Object3D, size: [number, number, number], o: { y?: number; home?: boolean; lean?: number } = {}): Grip {
  const hit = new THREE.Mesh(keep(new THREE.SphereGeometry(1, 20, 14)), unseen)
  hit.scale.set(...size)
  hit.position.y = o.y ?? 0
  parent.add(hit)
  const lean = o.lean ?? 0.5
  let vx = 0, vy = 0, dx = 0, dy = 0
  return {
    hit, held: false, calm: false, x: 0, y: 0,
    pull(px, py) {
      this.y += px
      this.x = clamp(this.x + py, lean)
      dx += px
      dy += py
    },
    step(dt) {
      if (dt <= 0) return
      if (this.held) {
        // remember how fast the hand moves, for the moment it lets go
        vy = clamp(vy + (dx / dt - vy) * 0.35, 20)
        vx = clamp(vx + (dy / dt - vx) * 0.35, 6)
        dx = dy = 0
        return
      }
      if (this.calm) {
        const k = Math.exp(-dt * 9)
        vx = vy = 0
        this.x *= k
        if (o.home) { const front = Math.round(this.y / TURN) * TURN; this.y = front + (this.y - front) * k }
        return
      }
      vx += (-this.x * 26 - vx * 5) * dt
      if (o.home && Math.abs(vy) < 5) vy += ((Math.round(this.y / TURN) * TURN - this.y) * 13 - vy * 2.6) * dt
      else vy -= vy * 1.1 * dt
      this.x = clamp(this.x + vx * dt, lean)
      this.y += vy * dt
    },
  }
}
