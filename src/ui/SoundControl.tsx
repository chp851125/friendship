import { useRef, useSyncExternalStore } from 'react'
import { play } from '../audio/engine'
import { getSettings, setChannel, subscribe, type SoundSettings } from '../audio/settings'

const CHANNELS: { name: keyof SoundSettings; label: string }[] = [
  { name: 'music', label: '音樂' },
  { name: 'sfx', label: '音效' },
]

export function SoundControl() {
  const dialog = useRef<HTMLDialogElement>(null)
  const settings = useSyncExternalStore(subscribe, getSettings)
  const audible = CHANNELS.some(({ name }) => settings[name].on && settings[name].volume > 0)

  return (
    <>
      <button type="button" className="btn small sound" aria-label="聲音設定" onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9 H7 L13 4 V20 L7 15 H3 Z" fill="#F2B84B" />
          <path d={audible ? 'M16.5 9 Q18.5 12 16.5 15 M19.5 6.5 Q23 12 19.5 17.5' : 'M17 9 L22 15 M22 9 L17 15'} fill="none" />
        </svg>
      </button>
      <dialog ref={dialog} className="card" aria-labelledby="sound-title">
        <h2 id="sound-title">聲音設定</h2>
        {CHANNELS.map(({ name, label }) => {
          const { on, volume } = settings[name]
          return (
            <div key={name} className="channel">
              <label className="check">
                <input type="checkbox" checked={on} onChange={(e) => setChannel(name, { on: e.target.checked })} />
                <strong>{label}</strong>
                <small>{on ? `${volume}%` : '關閉'}</small>
              </label>
              <input
                type="range"
                aria-label={`${label}音量`}
                min={0}
                max={100}
                step={5}
                value={volume}
                disabled={!on}
                onChange={(e) => setChannel(name, { volume: Number(e.target.value) })}
                onPointerUp={name === 'sfx' ? () => play('sent') : undefined}
              />
            </div>
          )
        })}
        <button type="button" className="btn yellow" onClick={() => dialog.current?.close()}>
          完成
        </button>
      </dialog>
    </>
  )
}
