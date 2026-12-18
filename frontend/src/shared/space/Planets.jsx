const CATEGORY_ORBITS = [
  { name: 'sci', r: 16, tilt: 0.36, deg: -14, dur: 25, phase: -4, size: 12, color: 'radial-gradient(circle at 32% 32%, #BAF5FF, #5CD6E6 48%, #164B5E)', moon: true },
  { name: 'art', r: 20, tilt: 0.34, deg: -10, dur: 36, phase: -18, size: 14, color: 'radial-gradient(circle at 32% 32%, #FFD1F0, #E873C6 48%, #5B1E4E)' },
  { name: 'rel', r: 24, tilt: 0.32, deg: -17, dur: 48, phase: -9, size: 16, color: 'radial-gradient(circle at 32% 32%, #FFE5B2, #F0B45A 48%, #633B10)' },
  { name: 'his', r: 28, tilt: 0.35, deg: -12, dur: 58, phase: -34, size: 13, color: 'radial-gradient(circle at 32% 32%, #DDD2FF, #A58BFF 48%, #34216B)' },
  { name: 'geo', r: 32, tilt: 0.33, deg: -15, dur: 70, phase: -52, size: 15, color: 'radial-gradient(circle at 32% 32%, #C9D8FF, #7C9BFF 48%, #1F326E)' },
]

export function Planets() {
  return (
    <>
      <div className="space__layer space__layer--orbits" aria-hidden="true">
        <div className="space__orbits-center">
          {CATEGORY_ORBITS.map((o) => (
            <div
              key={o.name}
              className="space__orbit-plane"
              style={{
                width: `${o.r * 2}vmin`,
                height: `${o.r * 2}vmin`,
                transform: `translate(-50%, -50%) rotate(${o.deg}deg) scaleY(${o.tilt})`,
              }}
            >
              <div className="space__orbit-ring" />
              <div className="space__orbit-spin" style={{ animationDuration: `${o.dur}s`, animationDelay: `${o.phase}s` }}>
                <div className="space__planet-anchor">
                  <div className="space__planet-unspin" style={{ animationDuration: `${o.dur}s`, animationDelay: `${o.phase}s` }}>
                    <div
                      className="space__planet-dot"
                      style={{
                        width: `${o.size}px`,
                        height: `${o.size}px`,
                        background: o.color,
                        transform: `translate(-50%, -50%) scaleY(${(1 / o.tilt).toFixed(3)}) rotate(${-o.deg}deg)`,
                      }}
                    >
                      {o.moon && <span className="space__moon" />}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space__layer space__layer--giant" aria-hidden="true">
        <div className="space__giant">
          <div className="space__giant-ring space__giant-ring--back" />
          <div className="space__giant-body">
            <div className="space__giant-bands" />
            <div className="space__giant-shade" />
          </div>
          <div className="space__giant-ring space__giant-ring--front" />
        </div>
      </div>

      <div className="space__layer space__layer--ocean" aria-hidden="true">
        <div className="space__ocean">
          <div className="space__ocean-body" />
          <div className="space__ocean-orbit">
            <span className="space__ocean-moon" />
          </div>
        </div>
      </div>
    </>
  )
}
