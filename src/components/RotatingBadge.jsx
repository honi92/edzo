import { img } from '../data/services'

export default function RotatingBadge({ text = 'STRONGER THAN YESTERDAY • NO EXCUSES • ', size = 150 }) {
  return (
    <div className="rot-badge" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 200 200">
        <defs>
          <path id="circlePath" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0" />
        </defs>
        <text>
          <textPath href="#circlePath">{text}</textPath>
        </text>
      </svg>
      <img className="rot-badge-core" src={img('logo.png')} alt="" />
    </div>
  )
}
