const COLORS = ['var(--yellow)', 'var(--coral)', 'var(--teal)', 'var(--white)']

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 24 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37 + 5) % 100}%`,
            background: COLORS[i % COLORS.length],
            animationDelay: `${(i % 6) * 0.09}s`,
            animationDuration: `${1.8 + (i % 5) * 0.25}s`,
          }}
        />
      ))}
    </div>
  )
}
