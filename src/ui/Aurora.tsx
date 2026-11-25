import './aurora.css'

export type Scene = 'mentor' | 'today' | 'habits' | 'finance' | 'plan' | 'notes' | 'reviews' | 'settings' | 'alert' | 'calm'

/** Tło aplikacji. Kierunek A: czysta czerń, bez kolorowych plam. `scene` zostaje w API ekranów. */
export function Aurora({ scene }: { scene: Scene }) {
  return <div className="aurora" data-scene={scene} aria-hidden="true" />
}
