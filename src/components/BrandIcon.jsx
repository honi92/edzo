import { siFacebook, siInstagram, siViber, siYoutube } from 'simple-icons'

const icons = { facebook: siFacebook, instagram: siInstagram, viber: siViber, youtube: siYoutube }

export default function BrandIcon({ name, size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden>
      <path d={icons[name].path} />
    </svg>
  )
}
