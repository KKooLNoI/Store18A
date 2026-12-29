export default function Sprite({ id, className = '' }) {
  return <span className={`sf-sprite ${className}`} data-spin="" aria-hidden="true" style={{ backgroundImage: `url(/veg3d/${id}.webp)` }} />
}
