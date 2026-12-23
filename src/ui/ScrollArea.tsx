import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'

const THUMB_MIN = 48

/** 原生捲動加上自己畫的捲軸；手機瀏覽器的捲軸不能拉也不能改樣式，所以自己處理 */
export function ScrollArea({ label, children }: { label: string; children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const thumb = useRef<HTMLDivElement>(null)
  /** 按住的點離紙片上緣多遠；沒在拉時是 null */
  const grip = useRef<number | null>(null)

  function draw() {
    const view = viewport.current!
    const rail = track.current!
    const range = view.scrollHeight - view.clientHeight
    rail.classList.toggle('idle', range <= 1)
    const height = Math.max(THUMB_MIN, (rail.clientHeight * view.clientHeight) / view.scrollHeight)
    const top = range > 0 ? (view.scrollTop / range) * (rail.clientHeight - height) : 0
    thumb.current!.style.height = `${height}px`
    thumb.current!.style.transform = `translateY(${top}px)`
  }

  useEffect(() => {
    const observer = new ResizeObserver(draw)
    observer.observe(viewport.current!)
    for (const child of viewport.current!.children) observer.observe(child)
    return () => observer.disconnect()
  }, [])

  function drag(e: PointerEvent) {
    if (grip.current === null) return
    const view = viewport.current!
    const rail = track.current!
    const room = rail.clientHeight - thumb.current!.offsetHeight
    const top = e.clientY - rail.getBoundingClientRect().top - grip.current
    if (room > 0) view.scrollTop = (top / room) * (view.scrollHeight - view.clientHeight)
  }

  function start(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const box = thumb.current!.getBoundingClientRect()
    grip.current = e.target === thumb.current ? e.clientY - box.top : box.height / 2
    drag(e)
  }

  const stop = () => {
    grip.current = null
  }

  return (
    <div className="scroll">
      <div ref={viewport} className="viewport" role="group" aria-label={label} tabIndex={0} onScroll={draw}>
        {children}
      </div>
      <div
        ref={track}
        className="track idle"
        aria-hidden="true"
        onPointerDown={start}
        onPointerMove={drag}
        onPointerUp={stop}
        onPointerCancel={stop}
      >
        <div ref={thumb} className="thumb" />
      </div>
    </div>
  )
}
