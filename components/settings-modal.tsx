'use client'

import { ChevronDown, CircleDollarSign, Clock3, Hash, Languages, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { useLanguage } from '@/components/language-provider'
import { Modal } from '@/components/modal'
import { NeonButton } from '@/components/neon-button'
import { cn } from '@/lib/utils'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  soundEnabled: boolean
  onSoundChange: (enabled: boolean) => void
  recordingEnabled?: boolean
  recordingValue?: number
  onRecordingValueChange?: (value: number) => void
  recordingSeconds?: number
  onRecordingTimeChange?: (seconds: number) => void
  recordingHits?: number
  onRecordingHitsChange?: (hits: number) => void
  onClearData: () => void
}

export function SettingsModal({
  open,
  onClose,
  soundEnabled,
  onSoundChange,
  recordingEnabled = false,
  recordingValue = 0,
  onRecordingValueChange,
  recordingSeconds = 0,
  onRecordingTimeChange,
  recordingHits = 0,
  onRecordingHitsChange,
  onClearData,
}: SettingsModalProps) {
  const { lang, preference, setPreference } = useLanguage()
  const [recordingInput, setRecordingInput] = useState(recordingValue.toFixed(2))
  const [recordingApplied, setRecordingApplied] = useState(false)
  const [hours, setHours] = useState(String(Math.floor(recordingSeconds / 3600)))
  const [minutes, setMinutes] = useState(String(Math.floor((recordingSeconds % 3600) / 60)))
  const [seconds, setSeconds] = useState(String(recordingSeconds % 60))
  const [timeApplied, setTimeApplied] = useState(false)
  const [hitsInput, setHitsInput] = useState(String(recordingHits))
  const [hitsApplied, setHitsApplied] = useState(false)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (open && !wasOpen.current && recordingEnabled) {
      setRecordingInput(recordingValue.toFixed(2))
      setRecordingApplied(false)
      setHours(String(Math.floor(recordingSeconds / 3600)))
      setMinutes(String(Math.floor((recordingSeconds % 3600) / 60)))
      setSeconds(String(recordingSeconds % 60))
      setTimeApplied(false)
      setHitsInput(String(recordingHits))
      setHitsApplied(false)
    }
    wasOpen.current = open
  }, [open, recordingEnabled, recordingSeconds, recordingValue, recordingHits])

  const parsedRecordingValue = Number(recordingInput)
  const recordingInputValid =
    /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(recordingInput) &&
    Number.isFinite(parsedRecordingValue) &&
    parsedRecordingValue >= 0
  const recordingPreview = useMemo(() => {
    if (!recordingInputValid) return lang === 'es' ? 'Importe no válido' : 'Invalid amount'
    return new Intl.NumberFormat(lang === 'es' ? 'es-AR' : 'en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(parsedRecordingValue)
  }, [lang, parsedRecordingValue, recordingInputValid])

  const parsedHours = Number(hours)
  const parsedMinutes = Number(minutes)
  const parsedSeconds = Number(seconds)
  const timeInputValid =
    /^\d+$/.test(hours) &&
    /^\d+$/.test(minutes) &&
    /^\d+$/.test(seconds) &&
    Number.isSafeInteger(parsedHours) &&
    parsedHours >= 0 &&
    parsedHours <= 99999 &&
    Number.isInteger(parsedMinutes) &&
    parsedMinutes >= 0 &&
    parsedMinutes <= 59 &&
    Number.isInteger(parsedSeconds) &&
    parsedSeconds >= 0 &&
    parsedSeconds <= 59
  const totalRecordingSeconds = timeInputValid
    ? parsedHours * 3600 + parsedMinutes * 60 + parsedSeconds
    : 0
  const timePreview = timeInputValid
    ? `${String(parsedHours).padStart(2, '0')}:${String(parsedMinutes).padStart(2, '0')}:${String(parsedSeconds).padStart(2, '0')}`
    : '--:--:--'

  const parsedHits = Number(hitsInput)
  const hitsInputValid = /^(?:0|[1-9]\d*)$/.test(hitsInput) &&
    Number.isSafeInteger(parsedHits) && parsedHits >= 0 && parsedHits <= 9999999
  const hitsPreview = hitsInputValid ? String(parsedHits).padStart(7, '0') : '--'

  function applyRecordingHits() {
    if (!hitsInputValid || !onRecordingHitsChange) return
    onRecordingHitsChange(parsedHits)
    setHitsApplied(true)
  }

  function applyRecordingValue() {
    if (!recordingInputValid || !onRecordingValueChange) return
    onRecordingValueChange(parsedRecordingValue)
    setRecordingApplied(true)
  }

  function applyRecordingTime() {
    if (!timeInputValid || !onRecordingTimeChange) return
    onRecordingTimeChange(totalRecordingSeconds)
    setTimeApplied(true)
  }

  const copy = lang === 'es'
    ? {
        title: 'Configuración', description: 'Preferencias de la aplicación.', close: 'Cerrar',
        sound: 'Efectos de sonido', soundHint: 'Tonos sintetizados en tu navegador.',
        recording: 'Opciones de grabación', localDevice: 'Configuración local de este dispositivo.',
        initialValue: 'Valor acumulado inicial (USD)', preview: 'Vista previa', invalidAmount: 'Importe no válido',
        valueApplied: 'Valor aplicado en este dispositivo.', applyValue: 'Aplicar valor de grabación',
        initialTime: 'Tiempo transcurrido inicial', hours: 'Horas', minutes: 'Minutos', seconds: 'Segundos',
        invalidTime: 'Tiempo no válido', timeApplied: 'Tiempo aplicado en este dispositivo.', applyTime: 'Aplicar tiempo de grabación',
        initialHits: 'HITS iniciales', invalidHits: 'Recuento no válido (0–9.999.999)', hitsApplied: 'Recuento aplicado en este dispositivo.', applyHits: 'Aplicar HITS de grabación',
        language: 'Idioma', languageHint: 'Elegí cómo se muestra el dashboard.', auto: 'Automático', spanish: 'Español', english: 'English',
        localData: 'Datos locales', localDataHint: 'Borra el historial, los contadores y la sesión guardados en este navegador.', clear: 'Borrar datos',
      }
    : {
        title: 'Settings', description: 'Application preferences.', close: 'Close',
        sound: 'Sound effects', soundHint: 'Synthesized tones in your browser.',
        recording: 'Recording options', localDevice: 'Local settings for this device.',
        initialValue: 'Initial accumulated value (USD)', preview: 'Preview', invalidAmount: 'Invalid amount',
        valueApplied: 'Value applied on this device.', applyValue: 'Apply recording value',
        initialTime: 'Initial elapsed time', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds',
        invalidTime: 'Invalid time', timeApplied: 'Time applied on this device.', applyTime: 'Apply recording time',
        initialHits: 'Initial HITS', invalidHits: 'Invalid count (0–9,999,999)', hitsApplied: 'Count applied on this device.', applyHits: 'Apply recording HITS',
        language: 'Language', languageHint: 'Choose how the dashboard is displayed.', auto: 'Automatic', spanish: 'Español', english: 'English',
        localData: 'Local data', localDataHint: 'Clear the history, counters, and session stored in this browser.', clear: 'Clear data',
      }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={copy.title}
      description={copy.description}
      accent="cyan"
      footer={
        <NeonButton tone="ghost" onClick={onClose}>
          {copy.close}
        </NeonButton>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink">
              {copy.sound}
            </p>
            <p className="mt-0.5 text-[11px] text-dim">{copy.soundHint}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label={copy.sound}
            onClick={() => onSoundChange(!soundEnabled)}
            className="flex min-h-11 min-w-14 items-center justify-center"
          >
            <span
              className={cn(
                'relative h-6 w-11 rounded-full border transition-colors',
                soundEnabled
                  ? 'border-neon-green/60 bg-neon-green/20'
                  : 'border-white/15 bg-white/5',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 size-4.5 rounded-full transition-all',
                  soundEnabled
                    ? 'left-5 bg-neon-green shadow-[0_0_10px_var(--bullion-green)]'
                    : 'left-0.5 bg-slate-500',
                )}
              />
            </span>
          </button>
        </div>

        {recordingEnabled ? (
          <details className="group border-t border-white/10 pt-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-gold/60 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-lg border border-gold/25 bg-gold/[0.08] text-gold">
                  <CircleDollarSign className="size-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-widest text-ink">
                    {copy.recording}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-dim">{copy.localDevice}</span>
                </span>
              </span>
              <ChevronDown className="size-4 text-dim transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>

            <div className="mt-4 space-y-4 rounded-xl border border-gold/20 bg-black/25 p-4">
              <div>
                <label htmlFor="recording-initial-value" className="text-[10px] font-semibold uppercase tracking-widest text-dim">
                  {copy.initialValue}
                </label>
                <input
                  id="recording-initial-value"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={recordingInput}
                  onChange={(event) => {
                    setRecordingInput(event.target.value)
                    setRecordingApplied(false)
                  }}
                  className="mt-2 min-h-11 w-full rounded-lg border border-white/10 bg-black/35 px-3 font-mono text-sm tabular-nums text-ink outline-none transition-colors placeholder:text-dim focus:border-gold/55 focus:ring-2 focus:ring-gold/15"
                />
              </div>
              <div className="rounded-lg border border-gold/15 bg-gold/[0.05] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-dim">{copy.preview}</p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-gold">{recordingPreview}</p>
              </div>
              {recordingApplied ? (
                <p role="status" className="text-[11px] text-neon-green">{copy.valueApplied}</p>
              ) : null}
              <NeonButton
                tone="amber"
                size="sm"
                onClick={applyRecordingValue}
                disabled={!recordingInputValid || !onRecordingValueChange}
              >
                {copy.applyValue}
              </NeonButton>

              <div className="border-t border-gold/15 pt-4">
                <div className="flex items-center gap-2 text-gold">
                  <Clock3 className="size-4" aria-hidden="true" />
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-dim">{copy.initialTime}</p>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { id: 'recording-hours', label: copy.hours, value: hours, setValue: setHours, max: 99999 },
                    { id: 'recording-minutes', label: copy.minutes, value: minutes, setValue: setMinutes, max: 59 },
                    { id: 'recording-seconds', label: copy.seconds, value: seconds, setValue: setSeconds, max: 59 },
                  ].map((field) => (
                    <label key={field.id} htmlFor={field.id} className="min-w-0 text-[9px] font-semibold uppercase tracking-wider text-dim">
                      {field.label}
                      <input
                        id={field.id}
                        type="number"
                        min="0"
                        max={field.max}
                        step="1"
                        inputMode="numeric"
                        value={field.value}
                        onChange={(event) => {
                          field.setValue(event.target.value)
                          setTimeApplied(false)
                        }}
                        aria-invalid={!timeInputValid}
                        className="mt-2 min-h-11 w-full min-w-0 rounded-lg border border-white/10 bg-black/35 px-2 text-center font-mono text-sm tabular-nums text-ink outline-none transition-colors focus:border-gold/55 focus:ring-2 focus:ring-gold/15"
                      />
                    </label>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-gold/15 bg-gold/[0.05] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-dim">{copy.preview}</p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-gold">{timeInputValid ? timePreview : copy.invalidTime}</p>
              </div>
              {timeApplied ? <p role="status" className="text-[11px] text-neon-green">{copy.timeApplied}</p> : null}
              <NeonButton
                tone="amber"
                size="sm"
                onClick={applyRecordingTime}
                disabled={!timeInputValid || !onRecordingTimeChange}
              >
                {copy.applyTime}
              </NeonButton>

              <div className="border-t border-gold/15 pt-4">
                <div className="flex items-center gap-2 text-gold">
                  <Hash className="size-4" aria-hidden="true" />
                  <label htmlFor="recording-initial-hits" className="text-[10px] font-semibold uppercase tracking-widest text-dim">
                    {copy.initialHits}
                  </label>
                </div>
                <input
                  id="recording-initial-hits"
                  type="number"
                  min="0"
                  max="9999999"
                  step="1"
                  inputMode="numeric"
                  value={hitsInput}
                  onChange={(event) => {
                    setHitsInput(event.target.value)
                    setHitsApplied(false)
                  }}
                  aria-invalid={!hitsInputValid}
                  className="mt-2 min-h-11 w-full rounded-lg border border-white/10 bg-black/35 px-3 font-mono text-sm tabular-nums text-ink outline-none transition-colors focus:border-gold/55 focus:ring-2 focus:ring-gold/15"
                />
              </div>
              <div className="rounded-lg border border-gold/15 bg-gold/[0.05] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-dim">{copy.preview}</p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-gold">{hitsInputValid ? hitsPreview : copy.invalidHits}</p>
              </div>
              {hitsApplied ? <p role="status" className="text-[11px] text-neon-green">{copy.hitsApplied}</p> : null}
              <NeonButton
                tone="amber"
                size="sm"
                onClick={applyRecordingHits}
                disabled={!hitsInputValid || !onRecordingHitsChange}
              >
                {copy.applyHits}
              </NeonButton>            </div>
          </details>
        ) : null}

        <div className="border-t border-white/10 pt-5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-gold">
              <Languages className="size-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-ink">{copy.language}</p>
              <p className="mt-0.5 text-[11px] text-dim">{copy.languageHint}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2" role="radiogroup" aria-label={copy.language}>
            {[
              ['auto', copy.auto],
              ['es', copy.spanish],
              ['en', copy.english],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={preference === value}
                onClick={() => setPreference(value as 'auto' | 'es' | 'en')}
                className={cn(
                  'min-h-11 rounded-lg border px-2 text-[10px] font-semibold uppercase tracking-wider transition-colors',
                  preference === value
                    ? 'border-gold/55 bg-gold/10 text-gold'
                    : 'border-white/10 bg-white/[0.02] text-dim hover:border-white/25 hover:text-ink',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 pt-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-ink">
            {copy.localData}
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-dim">
            {copy.localDataHint}
          </p>
          <NeonButton tone="red" size="sm" className="mt-3" onClick={onClearData}>
            <Trash2 className="size-3.5" aria-hidden="true" />
            {copy.clear}
          </NeonButton>
        </div>

        <dl className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5 text-[10px] uppercase tracking-widest">
          {[
            [lang === 'es' ? 'Aplicación' : 'Application', 'v1.0'],
            [lang === 'es' ? 'Entorno' : 'Environment', lang === 'es' ? 'Local' : 'Local'],
            [lang === 'es' ? 'Almacenamiento' : 'Storage', lang === 'es' ? 'Navegador' : 'Browser'],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-dim">{label}</dt>
              <dd className="mt-1 font-semibold text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Modal>
  )
}
