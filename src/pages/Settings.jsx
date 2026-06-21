import { useRef, useState } from 'react'
import {
  Settings as SettingsIcon, Save, Download, Upload, Database, Trash2,
  RotateCcw, Moon, Sun, HardDrive, ShieldCheck,
} from 'lucide-react'
import { useData } from '../context/DataContext'
import { useTheme } from '../hooks/useTheme'
import { useToast } from '../components/ui/Toast'
import { Card, SectionTitle, Button, Field, Input, ConfirmDialog } from '../components/ui'
import { downloadFile, timestampForFilename } from '../lib/csv'
import { estimateBytes } from '../lib/storage'
import { formatCurrency } from '../lib/format'

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function Settings() {
  const { settings, updateSettings, exportData, importData, clearAllData, resetEverything, properties, reservations } = useData()
  const { theme, setTheme } = useTheme()
  const toast = useToast()
  const fileRef = useRef(null)

  const [form, setForm] = useState({
    businessName: settings.businessName || '',
    ownerName: settings.ownerName || '',
    defaultCheckIn: settings.defaultCheckIn || '14:00',
    defaultCheckOut: settings.defaultCheckOut || '11:00',
  })
  const [confirm, setConfirm] = useState(null) // 'clear' | 'reset' | null

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const saveProfile = (e) => {
    e.preventDefault()
    updateSettings(form)
    toast.success('Settings saved.')
  }

  const doExport = () => {
    const data = exportData()
    downloadFile(`cozy-stays-backup-${timestampForFilename()}.json`, JSON.stringify(data, null, 2), 'application/json')
    toast.success('Backup downloaded.')
  }

  const onImportFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result)
        importData(obj)
        toast.success('Backup restored successfully.')
      } catch (err) {
        toast.error(err.message || 'Could not read that backup file.')
      }
    }
    reader.onerror = () => toast.error('Could not read that file.')
    reader.readAsText(file)
    e.target.value = '' // allow re-importing the same file
  }

  const doClear = () => {
    clearAllData()
    setConfirm(null)
    toast.success('All data cleared. Starting fresh.')
  }

  const doReset = () => {
    resetEverything()
    setConfirm(null)
    toast.success('Reset complete — demo data restored.')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Profile */}
      <Card className="p-5 sm:p-6">
        <SectionTitle icon={SettingsIcon} title="Business profile" />
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Business name">
              <Input value={form.businessName} onChange={(e) => set('businessName', e.target.value)} placeholder="Cozy Stays" />
            </Field>
            <Field label="Owner name">
              <Input value={form.ownerName} onChange={(e) => set('ownerName', e.target.value)} placeholder="Your name" />
            </Field>
            <Field label="Default check-in time">
              <Input type="time" value={form.defaultCheckIn} onChange={(e) => set('defaultCheckIn', e.target.value)} />
            </Field>
            <Field label="Default check-out time">
              <Input type="time" value={form.defaultCheckOut} onChange={(e) => set('defaultCheckOut', e.target.value)} />
            </Field>
          </div>
          <Button type="submit">
            <Save className="h-4 w-4" /> Save settings
          </Button>
        </form>
      </Card>

      {/* Appearance */}
      <Card className="p-5 sm:p-6">
        <SectionTitle icon={theme === 'dark' ? Moon : Sun} title="Appearance" />
        <div className="grid grid-cols-2 gap-3 max-w-sm">
          {[
            { id: 'light', label: 'Light', icon: Sun, desc: 'Clean & bright' },
            { id: 'dark', label: 'Dark', icon: Moon, desc: 'Violet charcoal' },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setTheme(opt.id)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                theme === opt.id
                  ? 'border-clay-500 bg-clay-50 dark:bg-clay-800/20'
                  : 'border-cream-300 dark:border-night-200 hover:border-clay-300'
              }`}
            >
              <span className={`grid place-items-center h-10 w-10 rounded-xl ${theme === opt.id ? 'bg-clay-500 text-cream-50' : 'bg-cream-200 dark:bg-night-200 text-brown-500 dark:text-cream-200'}`}>
                <opt.icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-bold text-brown-900 dark:text-cream-100">{opt.label}</span>
                <span className="block text-xs text-brown-400 dark:text-brown-100">{opt.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </Card>

      {/* Backup & data */}
      <Card className="p-5 sm:p-6">
        <SectionTitle icon={Database} title="Backup & data" />
        <div className="rounded-2xl bg-cream-100 dark:bg-night-400 p-4 mb-4 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-sage-deep dark:text-sage-soft shrink-0 mt-0.5" />
          <p className="text-sm text-brown-600 dark:text-cream-200 leading-relaxed">
            Everything lives in <strong>this browser only</strong> — nothing is sent to any server.
            To move between devices or stay safe, download a JSON backup regularly and import it on the other device.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <button onClick={doExport} className="flex items-center gap-3 rounded-2xl border border-cream-300 dark:border-night-200 p-4 text-left hover:border-clay-300 hover:bg-cream-50 dark:hover:bg-night-200 transition-colors">
            <span className="grid place-items-center h-10 w-10 rounded-xl bg-sage-soft text-sage-deep shrink-0">
              <Download className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-bold text-brown-900 dark:text-cream-100">Export backup</span>
              <span className="block text-xs text-brown-400 dark:text-brown-100">Download all data as JSON</span>
            </span>
          </button>

          <button onClick={() => fileRef.current?.click()} className="flex items-center gap-3 rounded-2xl border border-cream-300 dark:border-night-200 p-4 text-left hover:border-clay-300 hover:bg-cream-50 dark:hover:bg-night-200 transition-colors">
            <span className="grid place-items-center h-10 w-10 rounded-xl bg-amber-soft text-amber-700 shrink-0">
              <Upload className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-bold text-brown-900 dark:text-cream-100">Import backup</span>
              <span className="block text-xs text-brown-400 dark:text-brown-100">Restore from a JSON file</span>
            </span>
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={onImportFile} className="hidden" />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-brown-400 dark:text-brown-100">
          <span className="inline-flex items-center gap-1.5"><HardDrive className="h-4 w-4" /> Storage used: {formatBytes(estimateBytes())}</span>
          <span>{properties.length} properties · {reservations.length} reservations</span>
        </div>
      </Card>

      {/* Danger zone */}
      <Card className="p-5 sm:p-6 border-rose-200 dark:border-rose-500/30">
        <SectionTitle icon={Trash2} title="Danger zone" />
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream-100 dark:bg-night-400 p-4">
            <div>
              <p className="font-bold text-brown-900 dark:text-cream-100">Clear demo data</p>
              <p className="text-sm text-brown-400 dark:text-brown-100">Remove all properties & bookings, keep your settings.</p>
            </div>
            <Button variant="danger" onClick={() => setConfirm('clear')}>
              <Trash2 className="h-4 w-4" /> Clear data
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream-100 dark:bg-night-400 p-4">
            <div>
              <p className="font-bold text-brown-900 dark:text-cream-100">Reset everything</p>
              <p className="text-sm text-brown-400 dark:text-brown-100">Wipe storage and restore the original demo data.</p>
            </div>
            <Button variant="danger" onClick={() => setConfirm('reset')}>
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </div>
      </Card>

      <p className="text-center text-xs text-brown-300 dark:text-brown-100 pb-2">
        Cozy Stays · all data stored locally in your browser
      </p>

      <ConfirmDialog
        open={confirm === 'clear'}
        onCancel={() => setConfirm(null)}
        onConfirm={doClear}
        title="Clear all data?"
        message="This removes every property and reservation from this browser. Make sure you've exported a backup first. Your preferences will be kept."
        confirmLabel="Yes, clear everything"
      />
      <ConfirmDialog
        open={confirm === 'reset'}
        onCancel={() => setConfirm(null)}
        onConfirm={doReset}
        title="Reset to demo data?"
        message="This wipes your current data and restores the original demo properties and bookings. Export a backup first if you want to keep your data."
        confirmLabel="Reset everything"
      />
    </div>
  )
}
