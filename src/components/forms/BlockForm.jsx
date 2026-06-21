import { useState } from 'react'
import { Modal, Field, Input, Select, Button } from '../ui'
import { useData } from '../../context/DataContext'
import { useToast } from '../ui/Toast'
import { nightsBetween } from '../../lib/calendar'

export default function BlockForm({ open, onClose, prefill = {} }) {
  const { properties, addBlockedDate } = useData()
  const toast = useToast()
  const [form, setForm] = useState({
    propertyId: prefill.propertyId || '',
    start: prefill.start || '',
    end: prefill.end || '',
    reason: '',
  })
  const [errors, setErrors] = useState({})
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!form.propertyId) er.propertyId = 'Choose a property.'
    if (!form.start) er.start = 'Pick a start date.'
    if (!form.end) er.end = 'Pick an end date.'
    if (form.start && form.end && nightsBetween(form.start, form.end) < 0)
      er.end = 'End must be after start.'
    setErrors(er)
    if (Object.keys(er).length) return
    try {
      addBlockedDate(form)
      toast.success('Dates blocked.')
      onClose()
    } catch (err) {
      toast.error(err.message)
      setErrors((p) => ({ ...p, end: err.message }))
    }
  }

  const activeProps = properties.filter((p) => p.status === 'active' || p.id === form.propertyId)

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Block dates"
      subtitle="Mark a property unavailable (maintenance, personal use)"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="block-form">
            Block dates
          </Button>
        </>
      }
    >
      <form id="block-form" onSubmit={submit} className="space-y-5">
        <Field label="Property" error={errors.propertyId} required>
          <Select value={form.propertyId} onChange={(e) => set('propertyId', e.target.value)} invalid={!!errors.propertyId}>
            <option value="">Select a property…</option>
            {activeProps.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="From" error={errors.start} required>
            <Input type="date" value={form.start} onChange={(e) => set('start', e.target.value)} invalid={!!errors.start} />
          </Field>
          <Field label="To (last blocked day)" error={errors.end} required>
            <Input type="date" value={form.end} min={form.start || undefined} onChange={(e) => set('end', e.target.value)} invalid={!!errors.end} />
          </Field>
        </div>
        <Field label="Reason" hint="Optional — shown on the calendar">
          <Input value={form.reason} onChange={(e) => set('reason', e.target.value)} placeholder="Maintenance, personal stay…" />
        </Field>
      </form>
    </Modal>
  )
}
