import { useQuery } from '@tanstack/react-query';
import { Users, BookOpen, UserCheck, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

interface Overview {
  totals: { users: number; teachers: number; publishedCourses: number; enrollments: number; completedEnrollments: number };
  thisMonth: { newUsers: number; newEnrollments: number };
  topCourses: { id: string; title: string; slug: string; totalEnrolled: number }[];
}

export default function AdminAnalytics() {
  const { data: d, isLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: async () => (await api.get<Overview>('/analytics/overview')).data,
  });

  const completionRate = d && d.totals.enrollments > 0
    ? Math.round((d.totals.completedEnrollments / d.totals.enrollments) * 100)
    : 0;

  const stats = [
    { label: 'Total Pengguna', value: d?.totals.users ?? 0, icon: Users },
    { label: 'Pengajar', value: d?.totals.teachers ?? 0, icon: ShieldCheck },
    { label: 'Kursus Terbit', value: d?.totals.publishedCourses ?? 0, icon: BookOpen },
    { label: 'Total Enrollment', value: d?.totals.enrollments ?? 0, icon: UserCheck },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analitik"
        subtitle="Ringkasan data pengguna dan kursus."
      />

      {/* Stats utama */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="p-4 pb-2"><Skeleton className="h-4 w-24" /></CardHeader>
                <CardContent className="p-4 pt-0"><Skeleton className="h-7 w-14" /></CardContent>
              </Card>
            ))
          : stats.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 md:p-6 pb-2">
                    <CardTitle className="text-xs md:text-sm font-medium">{s.label}</CardTitle>
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
                    <div className="text-2xl font-bold">{s.value}</div>
                  </CardContent>
                </Card>
              );
            })}
      </div>

      {/* Pertumbuhan & Penyelesaian */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Pertumbuhan Bulan Ini</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-2xl font-bold">{d?.thisMonth.newUsers ?? 0}</p>
              <p className="text-xs text-muted-foreground">Pengguna baru</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{d?.thisMonth.newEnrollments ?? 0}</p>
              <p className="text-xs text-muted-foreground">Pendaftaran baru</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Tingkat Penyelesaian</CardTitle>
          </CardHeader>
          <CardContent className="flex items-end gap-3">
            <p className="text-3xl font-bold">{completionRate}%</p>
            <p className="pb-1 text-xs text-muted-foreground">
              {d?.totals.completedEnrollments ?? 0} dari {d?.totals.enrollments ?? 0} selesai
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top kursus */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Kursus Terpopuler</CardTitle>
        </CardHeader>
        <CardContent>
          {(d?.topCourses.length ?? 0) === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Belum ada data kursus.</p>
          ) : (
            <ul className="divide-y divide-border">
              {d!.topCourses.map((c, i) => (
                <li key={c.id} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <span className="w-6 text-center text-xs font-mono text-muted-foreground">#{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{c.title}</p>
                    <p className="text-xs text-muted-foreground">{c.totalEnrolled} peserta</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
