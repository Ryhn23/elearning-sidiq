import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, CheckCircle2, Clock, Award, ArrowRight, GraduationCap } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Progress } from '@/components/ui/Progress';
import { AnnouncementWidget } from '@/components/shared/AnnouncementWidget';
import type { EnrollmentItem } from '@/types/api';

export default function StudentDashboard() {
  const user = useAuthStore((s) => s.user);

  const { data: enrollments, isLoading } = useQuery({
    queryKey: ['enrollments', 'my'],
    queryFn: async () => {
      const { data } = await api.get<{ data: EnrollmentItem[] }>('/enrollments/my');
      return data.data;
    },
  });

  const { data: certificates } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: async () => {
      const res = await api.get<{ certificates: unknown[] }>('/certificates/my');
      return res.data.certificates;
    },
  });

  const list = enrollments ?? [];
  const inProgress = list.filter((e) => e.status === 'active');
  const completed = list.filter((e) => e.status === 'completed');

  const stats = [
    { label: 'Kursus Diikuti', value: list.length, icon: BookOpen, sublabel: 'Total kursus' },
    { label: 'Sedang Belajar', value: inProgress.length, icon: Clock, sublabel: 'Dalam progres' },
    { label: 'Selesai', value: completed.length, icon: CheckCircle2, sublabel: 'Kursus tuntas' },
    { label: 'Sertifikat', value: certificates?.length ?? completed.length, icon: Award, sublabel: 'Terbit' },
  ];

  return (
    <div className="space-y-6">
      {/* Banner Emerald SIDIQ bersih */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-700 to-emerald-800 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 backdrop-blur-md p-4 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
              <GraduationCap className="w-9 h-9 text-white" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider opacity-85 font-semibold">
                Dasbor Santri
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold mt-0.5 tracking-tight">
                {user?.name ?? 'Santri'}
              </h2>
              <p className="text-xs opacity-90 font-mono mt-0.5">{user?.email}</p>
            </div>
          </div>

          <Link to="/courses">
            <Button
              variant="secondary"
              className="bg-white/20 hover:bg-white/30 text-white border border-white/25"
            >
              <BookOpen className="mr-2 h-4 w-4" />
              Katalog Kursus
            </Button>
          </Link>
        </div>
      </div>

      <AnnouncementWidget audience="santri" />

      {/* 4 Stat Cards polos gaya SIDIQ */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 md:p-6 pb-2">
                <CardTitle className="text-xs md:text-sm font-medium">{s.label}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground hidden sm:block" />
              </CardHeader>
              <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
                <div className="text-xl md:text-2xl font-bold">{s.value}</div>
                <p className="text-[10px] md:text-xs text-muted-foreground">{s.sublabel}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Kursus Aktif */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle>Kursus Aktif</CardTitle>
            <CardDescription>Total {list.length} kursus terdaftar.</CardDescription>
          </div>
          <Link to="/courses" className="text-xs font-medium text-primary hover:underline">
            Lihat Katalog
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : list.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-muted-foreground">Belum ada kursus yang diikuti.</p>
              <Link to="/courses">
                <Button size="sm">Jelajahi Katalog</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {list.map((e) => (
                <div key={e.id} className="py-3.5 first:pt-0 last:pb-0">
                  <Link
                    to={`/courses/${e.course.slug}/learn`}
                    className="flex items-center gap-4 rounded-lg p-1.5 -m-1.5 hover:bg-muted/50 transition-colors group"
                  >
                    <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md bg-muted overflow-hidden border">
                      {e.course.thumbnailUrl ? (
                        <img src={e.course.thumbnailUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <BookOpen className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {e.course.title}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3">
                        <Progress value={e.progress} size="sm" className="max-w-xs flex-1" />
                        <span className="text-xs font-medium text-muted-foreground">{Math.round(e.progress)}%</span>
                      </div>
                    </div>
                    {e.status === 'completed' ? (
                      <Badge variant="success" className="shrink-0">Selesai</Badge>
                    ) : (
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                    )}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
