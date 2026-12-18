export function Equations() {
  return (
    <div className="space__layer space__layer--eqs" aria-hidden="true">
      <div className="space__eq space__eq--1 font-display">
        <span>E = mc<sup>2</sup></span>
      </div>
      <div className="space__eq space__eq--2 font-display">
        <span>t′ = t / √(1 − v<sup>2</sup>/c<sup>2</sup>)</span>
      </div>
      <div className="space__eq space__eq--3 font-display">
        <span>G<sub>μν</sub> + Λg<sub>μν</sub> = 8πG/c<sup>4</sup> · T<sub>μν</sub></span>
      </div>
      <div className="space__eq space__eq--4 font-display">
        <span>r<sub>s</sub> = 2GM/c<sup>2</sup></span>
      </div>
    </div>
  )
}
