import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BookOpen, Star, GraduationCap, PlusCircle, Pencil, Briefcase, Users } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { AnnouncementWidget } from '@/components/shared/AnnouncementWidget';

interface MyCourseRow {
  id: string;
  slug: string;
  title: string;
  thumbnailUrl: string | null;
}

export default function TeacherDashboard() {
  const user = useAuthStore((s) => s.user);

  const { data: myCourses, isLoading } = useQuery({
    queryKey: ['my-courses'],
    queryFn: async () => {
      const res = await api.get<{ data: MyCourseRow[] }>('/courses/my');
      return res.data.data;
    },
  });

  const courses = myCourses ?? [];

  const statsQuery = useQuery({
    queryKey: ['teacher-course-stats'],
    queryFn: async () => {
      const results = await Promise.all(
        courses.map(async (c) => {
          const res = await api.get<{ totalEnrolled: number; rating: { averageRating: number; totalReviews: number } }>(
            `/analytics/courses/${c.id}`,
          );
          return res.data;
        }),
      );
      return results;
    },
    enabled: courses.length > 0,
  });

  const courseStats = statsQuery.data ?? [];
  const totalEnrolled = courseStats.reduce((s, c) => s + (c.totalEnrolled ?? 0), 0);
  const avgRating =
    courseStats.length > 0
      ? courseStats.reduce((s, c) => s + (c.rating?.averageRating ?? 0), 0) / courseStats.length
      : 0;

  return (
    <div className="space-y-6">
      {/* Banner Emerald SIDIQ bersih */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-700 to-emerald-800 text-white rounded-2xl p-6 shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 backdrop-blur-md p-4 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
              <Briefcase className="w-9 h-9 text-white" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider opacity-85 font-semibold">
                Dasbor Guru
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold mt-0.5 tracking-tight">
                {user?.name ?? 'Pengajar'}
              </h2>
              <p className="text-xs opacity-90 font-mono mt-0.5">{user?.email}</p>
            </div>
          </div>

          <Link to="/teacher/courses/new">
            <Button
              variant="secondary"
              className="bg-white/20 hover:bg-white/30 text-white border border-white/25"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Buat Kursus
            </Button>
          </Link>
        </div>
      </div>

      <AnnouncementWidget audience="guru_staf" />

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 md:p-6 pb-2">
            <CardTitle className="text-xs md:text-sm font-medium">Kursus Saya</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
            <div className="text-2xl font-bold">{courses.length}</div>
            <p className="text-xs text-muted-foreground">Kursus aktif</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 md:p-6 pb-2">
            <CardTitle className="text-xs md:text-sm font-medium">Total Peserta</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
            <div className="text-2xl font-bold">{totalEnrolled}</div>
            <p className="text-xs text-muted-foreground">Peserta terdaftar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 md:p-6 pb-2">
            <CardTitle className="text-xs md:text-sm font-medium">Rata-rata Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="p-4 pt-0 md:p-6 md:pt-0">
            <div className="text-2xl font-bold">
              {courseStats.length > 0 && avgRating > 0 ? avgRating.toFixed(1) : '-'}
            </div>
            <p className="text-xs text-muted-foreground">Ulasan peserta</p>
          </CardContent>
        </Card>
      </div>

      {/* Daftar Kursus */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle>Daftar Kursus</CardTitle>
            <CardDescription>Total {courses.length} kursus dikelola.</CardDescription>
          </div>
          <Link to="/teacher/courses/new">
            <Button size="sm" variant="outline">
              <PlusCircle className="mr-1.5 h-3.5 w-3.5" /> Tambah
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-muted-foreground">Belum ada kursus yang dibuat.</p>
              <Link to="/teacher/courses/new">
                <Button size="sm">
                  <PlusCircle className="mr-1.5 h-3.5 w-3.5" /> Buat Kursus Pertama
                </Button>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {courses.map((c) => (
                <li key={c.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0">
                  <Link
                    to={`/teacher/courses/${c.id}/gradebook`}
                    className="flex min-w-0 flex-1 items-center gap-3 group"
                  >
                    <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted border">
                      {c.thumbnailUrl ? (
                        <img src={c.thumbnailUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {c.title}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono">/{c.slug}</p>
                    </div>
                  </Link>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
                    <Link to={`/teacher/courses/${c.id}/students`}>
                      <Button size="sm" variant="ghost">
                        <Users className="mr-1 h-3.5 w-3.5" /> Santri
                      </Button>
                    </Link>
                    <Link to={`/teacher/courses/${c.id}/edit`}>
                      <Button size="sm" variant="ghost">
                        <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
                      </Button>
                    </Link>
                    <Link to={`/teacher/courses/${c.id}/gradebook`}>
                      <Button size="sm" variant="outline">
                        <GraduationCap className="mr-1 h-3.5 w-3.5" /> Gradebook
                      </Button>
                    </Link>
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
