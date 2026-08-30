interface BlankPageProps {
  title: string;
  subtitle?: string;
}

export default function BlankPage({ title, subtitle }: BlankPageProps) {
  return (
    <div className="flex-1 flex items-center justify-center bg-ink-950 animate-fade-in">
      <div className="text-center">
        <h2 className="font-sans text-4xl font-300 text-ink-200 tracking-wide">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-ink-400 mt-3 tracking-wide">
            {subtitle}
          </p>
        )}
        <div className="mt-8 w-12 h-px bg-ink-600 mx-auto" />
        <p className="text-[10px] uppercase tracking-[0.2em] text-ink-500 mt-4">
          Coming Soon
        </p>
      </div>
    </div>
  );
}
