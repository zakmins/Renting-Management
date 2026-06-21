import { useState } from 'react'
import { Modal, Field, Input, Textarea, Select, Button } from '../ui'
import { AMENITIES, PROPERTY_COLORS } from '../../lib/db'
import { useData } from '../../context/DataContext'
import { useToast } from '../ui/Toast'

const EMPTY = {
  name: '',
  location: '',
  address: '',
  coverPhoto: '',
  bedrooms: 1,
  bathrooms: 1,
  beds: 1,
  maxGuests: 2,
  pricePerNight: '',
  amenities: [],
  description: '',
  colorTag: PROPERTY_COLORS[0],
  status: 'active',
}

export default function PropertyForm({ open, onClose, propertyId }) {
  const { getProperty, addProperty, updateProperty } = useData()
  const toast = useToast()
  const existing = propertyId ? getProperty(propertyId) : null

  const [form, setForm] = useState(() => (existing ? { ...EMPTY, ...existing } : { ...EMPTY }))
  const [errors, setErrors] = useState({})

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const toggleAmenity = (a) =>
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a)
        ? f.amenities.filter((x) => x !== a)
        : [...f.amenities, a],
    }))

  const onPhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 1.5 * 1024 * 1024) {
      toast.info('That image is large and will use a lot of browser storage. A smaller photo is recommended.')
    }
    const reader = new FileReader()
    reader.onload = () => set('coverPhoto', reader.result)
    reader.readAsDataURL(file)
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Give your property a name.'
    if (!form.location.trim()) e.location = 'Where is it?'
    if (form.pricePerNight === '' || Number(form.pricePerNight) < 0)
      e.pricePerNight = 'Enter a nightly price.'
    if (Number(form.maxGuests) < 1) e.maxGuests = 'At least 1 guest.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const payload = {
      ...form,
      bedrooms: Number(form.bedrooms) || 0,
      bathrooms: Number(form.bathrooms) || 0,
      beds: Number(form.beds) || 0,
      maxGuests: Number(form.maxGuests) || 1,
      pricePerNight: Number(form.pricePerNight) || 0,
    }
    try {
      if (existing) {
        updateProperty(existing.id, payload)
        toast.success('Property updated.')
      } else {
        addProperty(payload)
        toast.success('Property added.')
      }
      onClose()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const numField = (key, label, min = 0) => (
    <Field label={label} error={errors[key]}>
      <Input
        type="number"
        min={min}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        invalid={!!errors[key]}
      />
    </Field>
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={existing ? 'Edit property' : 'Add a property'}
      subtitle={existing ? existing.name : 'A new house to manage'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="property-form">
            {existing ? 'Save changes' : 'Add property'}
          </Button>
        </>
      }
    >
      <form id="property-form" onSubmit={submit} className="space-y-5">
        <Field label="Property name" error={errors.name} required>
          <Input
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="e.g. Riad El Djazair"
            invalid={!!errors.name}
            autoFocus
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Location (city / area)" error={errors.location} required>
            <Input
              value={form.location}
              onChange={(e) => set('location', e.target.value)}
              placeholder="Hydra, Algiers"
              invalid={!!errors.location}
            />
          </Field>
          <Field label="Full address" hint="Shown on invoices">
            <Input
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
              placeholder="Street, building…"
            />
          </Field>
        </div>

        <Field
          label="Cover photo"
          hint="Paste an image URL, or upload one. Large uploads use more browser storage."
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              value={typeof form.coverPhoto === 'string' && form.coverPhoto.startsWith('data:') ? '' : form.coverPhoto}
              onChange={(e) => set('coverPhoto', e.target.value)}
              placeholder="https://…"
              className="flex-1"
            />
            <label className="btn-secondary btn-md cursor-pointer whitespace-nowrap">
              Upload
              <input type="file" accept="image/*" onChange={onPhoto} className="hidden" />
            </label>
          </div>
          {form.coverPhoto && (
            <div className="mt-3 relative w-full h-32 rounded-xl overflow-hidden bg-cream-200 dark:bg-night-200">
              <img src={form.coverPhoto} alt="Cover preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => set('coverPhoto', '')}
                className="absolute top-2 right-2 rounded-lg bg-brown-900/60 text-cream-50 px-2 py-1 text-xs font-semibold"
              >
                Remove
              </button>
            </div>
          )}
        </Field>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {numField('bedrooms', 'Bedrooms')}
          {numField('beds', 'Beds')}
          {numField('bathrooms', 'Bathrooms')}
          {numField('maxGuests', 'Max guests', 1)}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Price per night (DA)" error={errors.pricePerNight} required>
            <Input
              type="number"
              min={0}
              value={form.pricePerNight}
              onChange={(e) => set('pricePerNight', e.target.value)}
              placeholder="9500"
              invalid={!!errors.pricePerNight}
            />
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => set('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </Select>
          </Field>
        </div>

        <Field label="Amenities">
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => {
              const on = form.amenities.includes(a)
              return (
                <button
                  type="button"
                  key={a}
                  onClick={() => toggleAmenity(a)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold border transition-colors ${
                    on
                      ? 'bg-clay-500 text-cream-50 border-clay-500'
                      : 'bg-transparent text-brown-500 border-cream-300 hover:border-clay-300 dark:text-brown-100 dark:border-night-200'
                  }`}
                >
                  {a}
                </button>
              )
            })}
          </div>
        </Field>

        <Field label="Calendar colour" hint="Used to identify this house on the calendar">
          <div className="flex flex-wrap gap-2">
            {PROPERTY_COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => set('colorTag', c)}
                className={`h-9 w-9 rounded-full border-2 transition-transform ${
                  form.colorTag === c ? 'scale-110 border-brown-900 dark:border-cream-100' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Colour ${c}`}
              />
            ))}
          </div>
        </Field>

        <Field label="Description">
          <Textarea
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="A short, warm description of the place…"
            rows={4}
          />
        </Field>
      </form>
    </Modal>
  )
}
