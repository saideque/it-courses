export default function HomePage() {
  return (
    <main className="flex-1 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 bg-accent/10 border border-accent/20 text-accent text-xs font-medium px-3 py-1 rounded-btn mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
          CodeHive · setup complete
        </div>
        <h1 className="text-4xl font-semibold text-text-primary mb-3">
          Учись программировать
        </h1>
        <p className="text-text-muted max-w-md mx-auto">
          Каркас готов. Лендинг, каталог и уроки появятся на следующем этапе
          разработки.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <span className="bg-accent text-white text-sm font-medium px-5 py-2.5 rounded-btn hover:bg-accent-hover transition-colors">
            Начать бесплатно
          </span>
          <span className="border border-border text-text-primary text-sm px-5 py-2.5 rounded-btn hover:border-border-strong hover:bg-bg-elevated transition-colors">
            Смотреть курсы
          </span>
        </div>
      </div>
    </main>
  );
}
