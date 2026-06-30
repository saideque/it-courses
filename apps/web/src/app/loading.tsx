export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex items-center gap-3 text-text-muted">
        <span className="w-4 h-4 rounded-full border-2 border-border border-t-accent animate-spin" />
        Загрузка...
      </div>
    </div>
  )
}
