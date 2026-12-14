import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Megaphone, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { sanitizeHtml } from '@/lib/sanitize';
import { Button } from '@/components/ui/Button';

interface AnnouncementItem {
  id: string;
  judul: string;
  konten: string;
}

interface AnnouncementWidgetProps {
  audience?: 'guru_staf' | 'santri';
}

export function AnnouncementWidget({ audience }: AnnouncementWidgetProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ['sidiq-announcements', audience ?? 'auto'],
    queryFn: async () => {
      const qs = audience ? `?target=${audience}` : '';
      const res = await api.get<{ data: AnnouncementItem[] }>(`/integrations/sidiq/announcements${qs}`);
      return res.data.data ?? [];
    },
    staleTime: 2 * 60 * 1000,
    retry: false,
  });

  if (isLoading || announcements.length === 0) {
    return null;
  }

  const current = announcements[currentIndex] || announcements[0];

  return (
    <div className="relative overflow-hidden rounded-xl border bg-gradient-to-r from-primary/5 via-card to-amber-500/5 p-4 shadow-xs transition-all duration-300 border-primary/20">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2 mb-2.5">
        <span className="inline-flex items-center gap-1.5 font-extrabold tracking-wider text-primary bg-primary/10 px-2.5 py-0.5 rounded-full uppercase text-[10px]">
          <Megaphone className="h-3 w-3 text-primary" /> Pengumuman
        </span>

        {announcements.length > 1 && (
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-mono">
              {currentIndex + 1} / {announcements.length}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="h-6 w-6 rounded-md"
              onClick={() => setCurrentIndex((prev) => (prev > 0 ? prev - 1 : announcements.length - 1))}
              title="Sebelumnya"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-6 w-6 rounded-md"
              onClick={() => setCurrentIndex((prev) => (prev < announcements.length - 1 ? prev + 1 : 0))}
              title="Berikutnya"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <h3 className="font-bold text-base md:text-lg text-foreground tracking-tight">
          {current.judul}
        </h3>
        <div
          className="text-sm text-foreground/85 leading-relaxed overflow-x-auto [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5 [&>p]:mb-1.5 [&>blockquote]:border-l-2 [&>blockquote]:border-primary/60 [&>blockquote]:pl-3 [&>blockquote]:italic [&>blockquote]:text-muted-foreground"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(current.konten) }}
        />
      </div>
    </div>
  );
}

export default AnnouncementWidget;
