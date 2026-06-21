import {
  Wifi, Wind, Flame, Car, CookingPot, Waves, WashingMachine, Tv,
  Coffee, Laptop, PawPrint, ArrowUpDown, Check,
} from 'lucide-react'

const ICONS = {
  WiFi: Wifi,
  AC: Wind,
  Heating: Flame,
  Parking: Car,
  Kitchen: CookingPot,
  Pool: Waves,
  Washer: WashingMachine,
  TV: Tv,
  Breakfast: Coffee,
  Workspace: Laptop,
  'Pets allowed': PawPrint,
  Elevator: ArrowUpDown,
}

export function AmenityIcon({ name, className = 'h-4 w-4' }) {
  const Icon = ICONS[name] || Check
  return <Icon className={className} />
}

export function AmenityList({ amenities = [], className = '' }) {
  if (!amenities.length)
    return <p className="text-sm text-brown-400 dark:text-brown-100">No amenities listed.</p>
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {amenities.map((a) => (
        <span
          key={a}
          className="inline-flex items-center gap-1.5 rounded-full bg-cream-200 dark:bg-night-200 px-3 py-1.5 text-sm font-semibold text-brown-600 dark:text-cream-200"
        >
          <AmenityIcon name={a} />
          {a}
        </span>
      ))}
    </div>
  )
}
