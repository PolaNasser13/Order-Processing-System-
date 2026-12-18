export function BlackHole() {
  return (
    <div className="space__bh" aria-hidden="true">
      <div className="space__bh-halo" />
      <div className="space__bh-lens space__bh-lens--top" />
      <div className="space__bh-lens space__bh-lens--bottom" />
      <div className="space__bh-disk-wrap">
        <div className="space__bh-disk-tilt">
          <div className="space__bh-disk-spin" />
        </div>
      </div>
      <div className="space__bh-core" />
      <div className="space__bh-photon" />
    </div>
  )
}
