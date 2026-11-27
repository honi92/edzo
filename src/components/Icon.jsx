import { MessageCircle, Dumbbell, Flame, Users, Pill, Activity, ShieldCheck, Gift, Bandage } from 'lucide-react'

const map = { MessageCircle, Dumbbell, Flame, Users, Pill, Activity, ShieldCheck, Gift, Bandage }

export default function Icon({ name, ...props }) {
  const C = map[name] || Flame
  return <C {...props} />
}
