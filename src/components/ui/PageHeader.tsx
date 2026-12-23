import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  eyebrow?: string;
}

export function PageHeader({ title, description, action, eyebrow }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#DCE2E6] pb-6 md:flex-row md:items-end">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-xs font-medium text-[#66717D]">{eyebrow}</p>
        )}
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#17212B] sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#66717D] sm:text-[15px]">
            {description}
          </p>
        )}
      </div>
      {action && <div className="flex flex-wrap items-center gap-3 shrink-0">{action}</div>}
    </div>
  );
}
