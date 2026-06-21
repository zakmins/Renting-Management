import { Link } from 'react-router-dom'
import { MapPin, BedDouble, Bath, Users, ImageOff } from 'lucide-react'
import { formatCurrency } from '../lib/format'

export function PropertyCover({ src, color, alt, className = '' }) {
  return (
    <div
      className={`relative overflow-hidden bg-cream-200 dark:bg-night-200 ${className}`}
      style={!src ? { backgroundColor: `${color}22` } : undefined}
    >
      {src ? (
        <img src={src} alt={alt} loading="lazy" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full grid place-items-center text-brown-300">
          <ImageOff className="h-8 w-8" strokeWidth={1.5} />
        </div>
      )}
    </div>
  )
}

export default function PropertyCard({ property, stats }) {
  const p = property
  return (
    <Link
      to={`/properties/${p.id}`}
      className="group card overflow-hidden hover:shadow-cozy-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col"
    >
      <div className="relative">
        <PropertyCover src={p.coverPhoto} color={p.colorTag} alt={p.name} className="h-44 w-full" />
        <span
          className="absolute top-3 left-3 h-3 w-3 rounded-full ring-2 ring-white/80 shadow"
          style={{ backgroundColor: p.colorTag }}
          title="Calendar colour"
        />
        {p.status === 'archived' && (
          <span className="absolute top-3 right-3 chip bg-brown-900/70 text-cream-50">Archived</span>
        )}
        <div className="absolute bottom-3 right-3 chip bg-card/95 dark:bg-night-300/95 text-brown-900 dark:text-cream-100 shadow-cozy-sm">
          {formatCurrency(p.pricePerNight)}/night
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <h3 className="font-serif text-lg font-bold text-brown-900 dark:text-cream-100 leading-tight group-hover:text-clay-600 transition-colors">
          {p.name}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-brown-400 dark:text-brown-100">
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="truncate">{p.location}</span>
        </p>

        <div className="mt-3 flex items-center gap-4 text-sm text-brown-500 dark:text-brown-100">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-4 w-4" /> {p.bedrooms}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-4 w-4" /> {p.bathrooms}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4" /> {p.maxGuests}
          </span>
        </div>

        {stats && (
          <div className="mt-4 pt-4 border-t border-cream-200 dark:border-night-200 flex items-center justify-between text-sm">
            <span className="text-brown-400 dark:text-brown-100">
              {stats.bookings} {stats.bookings === 1 ? 'booking' : 'bookings'}
            </span>
            <span className="font-bold text-sage-deep dark:text-sage-soft">
              {formatCurrency(stats.collected)}
            </span>
          </div>
        )}
      </div>
    </Link>
  )
}
