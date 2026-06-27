const stats = [
  { value: '20+', label: 'курсов' },
  { value: '500+', label: 'уроков' },
  { value: '50K+', label: 'студентов' },
  { value: '100%', label: 'бесплатно' },
]

export function StatsRow() {
  return (
    <section className="max-w-7xl mx-auto px-4 py-10 border-y border-border">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map(s => (
          <div key={s.label} className="text-center">
            <p className="text-2xl font-semibold text-text-primary">{s.value}</p>
            <p className="text-sm text-text-hint mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
