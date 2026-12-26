import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { getHisn, type DuaGroup } from '@/services/contentLibrary';

export function DuaGroupPage() {
  const { groupId = '' } = useParams();
  const [group, setGroup] = useState<DuaGroup | null | undefined>(undefined);

  useEffect(() => {
    getHisn().then((h) => setGroup(h.groups.find((g) => g.id === groupId) ?? null)).catch(() => setGroup(null));
  }, [groupId]);

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title={group?.name ?? 'Duas'} back />
      <ul className="space-y-3 px-4">
        {group === undefined && Array.from({ length: 5 }).map((_, i) => <li key={i} className="h-16 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />)}
        {group === null && <p className="card-premium p-4 text-sm text-muted-foreground">This section could not be found.</p>}
        {group?.chapters.map((c) => (
          <li key={c.id}>
            <Link to={`/duas/${c.id}`} className="card-premium flex items-center gap-3 p-4 transition-transform active:scale-[0.99]">
              <span className="min-w-0 flex-1">
                <span className="block text-[1.02rem] leading-snug text-foreground">{c.title}</span>
                <span className="block text-sm text-muted-foreground">{c.items.length} {c.items.length === 1 ? 'dua' : 'duas'}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
