export function PageContainer({ title, subtitle, actions, children }) {
  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      {(title || subtitle || actions) && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {title && (
              <h1 className="font-heading text-[26px] font-bold leading-[32px] tracking-[-0.03em] text-foreground">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="mt-1 text-[13.5px] text-muted-foreground">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
