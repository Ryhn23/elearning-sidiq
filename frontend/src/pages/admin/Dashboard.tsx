import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Users, BookOpen, UserCheck, ShieldCheck, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { queryClient } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AnnouncementWidget } from '@/components/shared/AnnouncementWidget';
import { useToast } from '@/components/ui/useToast';

interface OverviewData {
  totals: { users: number; teachers: number; publishedCourses: number; enrollments: number; completedEnrollments: number };
  thisMonth: { newUsers: number; newEnrollments: number };
  topCourses: { id: string; title: string; slug: string; totalEnrolled: number }[];
}

interface CountResponse {
  pagination: { total: number };
}

interface SidiqStatusResponse {
  sidiqApiUrl: string;
  pendingSyncQueue: number;
  failedSyncQueue: number;
  status: string;
}

export default function AdminDashboard() {
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: async () => (await api.get<OverviewData>('/analytics/overview')).data,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users-count'],
    queryFn: async () => (await api.get<CountResponse>('/users?page=1&limit=1')).data,
  });

  const { data: coursesData, isLoading: coursesLoading } = useQuery({
    queryKey: ['admin-courses-count'],
    queryFn: async () => (await api.get<CountResponse>('/courses/admin/all?status=published&limit=1')).data,
  });

  const { data: sidiqStatus, isLoading: statusLoading } = useQuery({
    queryKey: ['sidiq-status'],
    queryFn: async () => (await api.get<SidiqStatusResponse>('/integrations/sidiq/status')).data,
    retry: false,
  });

  const processQueueMutation = useMutation({
    mutationFn: async () => (await api.post('/integrations/sidiq/sync/process-queue')).data,
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({ queryKey: ['sidiq-status'] });
      toast(`Sinkronisasi selesai: ${res.processed ?? 0} diproses, ${res.failed ?? 0} gagal.`);
    },
    onError: () => {
      toast('Gagal memproses antrean sinkronisasi', 'error');
    },
  });

  const totals = data?.totals;

  const stats = [
    {
      label: 'Total Pengguna',
      value: usersData?.pagination?.total ?? totals?.users ?? 0,
      sublabel: 'Terdaftar di sistem',
      icon: Users,
      to: '/admin/users',
    },
    {
      label: 'Pengajar',
      value: totals?.teachers ?? 0,
      sublabel: 'Guru aktif',
      icon: ShieldCheck,
      to: '/admin/users',
    },
    {
      label: 'Kursus Aktif',
      value: coursesData?.pagination?.total ?? totals?.publishedCourses ?? 0,
      sublabel: 'Kursus terpublikasi',
      icon: BookOpen,
      to: '/admin/courses',
    },
    {
      label: 'Total Enrollment',
      value: totals?.enrollments ?? 0,
      sublabel: 'Pendaftaran kursus',
      icon: UserCheck,
      to: '/admin/analytics',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-border/50">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">Dasbor Utama</h2>
        <p className="text-muted-foreground mt-1">Ringkasan operasional E-Learning.</p>
      </div>

      <AnnouncementWidget audience="guru_staf" />

      {/* 4 Stat Cards polos gaya SIDIQ */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {isLoading || usersLoading || coursesLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 md:p-6 pb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent className="p-4 pt-0 md:p-6 md:pt-0 space-y-1">
                  <Skeleton className="h-7 w-14" />
                  <Skeleton className="h-3 w-24" />
                </CardContent>
              </Card>
            ))
          : stats.map((s) => {
              const Icon = s.icon;
              return (
                <Link key={s.label} to={s.to} className="block">
                  <Card className="hover:border-primary/40 transition-colors">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 md:p-6 pb-2 md:pb-2">
                      <CardTitle className="text-xs md:text-sm font-medium">{s.label}</CardTitle>
                      <Icon className="h-4 w-4 text-muted-foreground hidden sm:block" />
                    </CardHeader>
                    <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
                      <div className="text-xl md:text-2xl font-bold">{s.value}</div>
                      <p className="text-[10px] md:text-xs text-muted-foreground line-clamp-1">{s.sublabel}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kiri: Ringkasan & Kursus Terpopuler */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle>Kursus Terpopuler</CardTitle>
            <CardDescription>
              {data
                ? `${data.totals.completedEnrollments} dari ${data.totals.enrollments} enrollment telah selesai`
                : 'Statistik keterlibatan peserta'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (data?.topCourses.length ?? 0) === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Belum ada data kursus.</p>
            ) : (
              <ul className="divide-y divide-border">
                {data!.topCourses.map((c, idx) => (
                  <li key={c.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-mono text-muted-foreground w-6 text-center">#{idx + 1}</span>
                      <span className="text-sm font-medium truncate">{c.title}</span>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">{c.totalEnrolled} peserta</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Kanan: Status Integrasi SIDIQ Real */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Integrasi SIDIQ</CardTitle>
              {sidiqStatus && (
                <Badge variant={sidiqStatus.status === 'connected' ? 'success' : 'secondary'}>
                  {sidiqStatus.status === 'connected' ? 'Terhubung' : sidiqStatus.status}
                </Badge>
              )}
            </div>
            <CardDescription>Status antrean sinkronisasi nilai & sertifikat</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {statusLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : sidiqStatus ? (
              <>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between py-1.5 border-b">
                    <span className="text-muted-foreground">Antrean Pending</span>
                    <span className="font-semibold font-mono">{sidiqStatus.pendingSyncQueue}</span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b">
                    <span className="text-muted-foreground">Antrean Gagal</span>
                    <span className="font-semibold font-mono">{sidiqStatus.failedSyncQueue}</span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  loading={processQueueMutation.isPending}
                  onClick={() => processQueueMutation.mutate()}
                >
                  <RefreshCw className="mr-2 h-3.5 w-3.5" />
                  Proses Antrean
                </Button>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">Status integrasi tidak tersedia.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
