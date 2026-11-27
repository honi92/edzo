import { MessageCircle, Dumbbell, Flame, Users, Pill, Activity, ShieldCheck, Gift, Bandage, Globe } from 'lucide-react'

const map = { MessageCircle, Dumbbell, Flame, Users, Pill, Activity, ShieldCheck, Gift, Bandage, Globe }

export default function Icon({ name, ...props }) {
  const C = map[name] || Flame
  return <C {...props} />
}
