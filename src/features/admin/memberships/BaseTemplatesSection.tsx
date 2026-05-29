import { useEffect, useState } from 'react';
import { Badge } from '../../../components/ui/badge';
import { listTemplates, type TemplateDto } from './useMembershipsApi';
import { BASE_TYPE_LABEL } from './MembershipsTable';

export function BaseTemplatesSection() {
  const [templates, setTemplates] = useState<TemplateDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listTemplates()
      .then((data) => {
        if (!cancelled) setTemplates(data);
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load base templates.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold text-foreground">Base Templates</h2>
      <p className="text-sm text-muted-foreground">
        The standard membership types new plans are created from. These are fixed.
      </p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="grid grid-cols-3 gap-3">
        {templates.map((t) => (
          <div key={t.id} className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <span className="font-medium text-foreground">{t.name}</span>
              <Badge variant="outline">{BASE_TYPE_LABEL[t.slug]}</Badge>
            </div>
            <dl className="text-sm text-muted-foreground">
              <div className="flex justify-between"><dt>Default price</dt><dd>${t.defaultPrice.toFixed(2)}</dd></div>
              <div className="flex justify-between"><dt>Default credits</dt><dd>{t.defaultCredits}</dd></div>
              <div className="flex justify-between"><dt>Remote-lock PIN</dt><dd>{t.requiresRemoteLockPin ? 'Required' : 'No'}</dd></div>
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
