import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PageHeader } from '@/components/PageHeader';
import { HadithCard, type HadithCardData } from '@/components/HadithCard';
import { getEssentialRefs, getHadithIndex, getHadithSet, type EssentialRefs } from '@/services/contentLibrary';
import { allHadiths } from '@/data/hadithData';
import type { UserSettings } from '@/hooks/useLocalStorage';

interface Props {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
}

export function HadithTopicPage({ settings, onUpdateSettings }: Props) {
  const { topicId = '' } = useParams();
  const [title, setTitle] = useState('Hadith');
  const [items, setItems] = useState<HadithCardData[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    setItems(null);
    setFailed(false);
    (async () => {
      if (topicId === 'essential') {
        const refs: EssentialRefs = await getEssentialRefs();
        if (!live) return;
        setTitle('Essential Hadith');
        setItems(
          allHadiths.map((h) => ({
            id: h.id,
            ar: h.arabic,
            en: h.translation,
            transliteration: h.transliteration,
            who: h.narrator,
            ref: h.source,
            verified: refs[h.id]?.map((r) => r.ref),
          }))
        );
        return;
      }
      const [index, set] = await Promise.all([getHadithIndex(), getHadithSet(topicId)]);
      if (!live) return;
      const info = [...index.topics, ...index.collections].find((s) => s.id === topicId);
      setTitle(info?.name ?? 'Hadith');
      setItems(set.map((h) => ({ id: h.id, ar: h.ar, en: h.en, who: h.who, ref: h.ref, featured: h.featured })));
    })().catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [topicId]);

  const favourites = useMemo(() => new Set(settings.favoriteHadiths ?? []), [settings.favoriteHadiths]);
  const toggle = (id: number) =>
    onUpdateSettings({
      ...settings,
      favoriteHadiths: favourites.has(id) ? (settings.favoriteHadiths ?? []).filter((f) => f !== id) : [...(settings.favoriteHadiths ?? []), id],
    });

  return (
    <div className="min-h-screen bg-background pb-32">
      <PageHeader title={title} back />
      <div className="space-y-3 px-4">
        {failed && <p className="card-premium p-4 text-sm text-muted-foreground">This set could not be loaded. Go back and try again.</p>}
        {!items && !failed && Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-56 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />)}
        {items?.map((h) => <HadithCard key={h.id} hadith={h} favourite={favourites.has(h.id)} onToggleFavourite={toggle} />)}
        {items && topicId === 'essential' && (
          <p className="px-1 text-xs text-muted-foreground">
            “Found in” lines appear where the Arabic matched a collection exactly. The others are well-known hadith whose wording differs slightly between collections.
          </p>
        )}
      </div>
    </div>
  );
}
