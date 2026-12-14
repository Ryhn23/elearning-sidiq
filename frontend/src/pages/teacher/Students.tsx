import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Download, Search, ShieldCheck, ShieldAlert } from 'lucide-react';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Progress } from '@/components/ui/Progress';
import { Skeleton } from '@/components/ui/Skeleton';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { useToast } from '@/components/ui/useToast';
import { PageHeader } from '@/components/layout/PageHeader';

interface StudentRow {
  id: string;
  enrollmentId?: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  enrolledAt: string;
  progress: number;
  status: 'active' | 'suspended' | 'completed';
}

const statusLabel: Record<StudentRow['status'], string> = {
  active: 'Aktif',
  suspended: 'Ditangguhkan',
  completed: 'Selesai',
};

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function TeacherStudents() {
  const { courseId } = useParams<{ courseId: string }>();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | StudentRow['status']>('all');
  const [exporting, setExporting] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['course-students', courseId],
    queryFn: async () => {
      const res = await api.get<{ data: StudentRow[] }>(`/courses/${courseId}/students`);
      return res.data;
    },
    enabled: !!courseId,
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async (studentId: string) => {
      const res = await api.patch<{ message: string; status: StudentRow['status'] }>(
        `/courses/${courseId}/students/${studentId}/status`
      );
      return res.data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['course-students', courseId] });
      toast(res.message || 'Status berhasil diperbarui');
    },
    onError: (err: any) => {
      toast(err.response?.data?.error ?? 'Gagal mengubah status', 'error');
    },
  });

  const handleExportCsv = async () => {
    if (!courseId) return;
    try {
      setExporting(true);
      const res = await api.get(`/courses/${courseId}/students/export`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `students-${courseId}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast('File CSV siswa berhasil diunduh');
    } catch {
      toast('Gagal mengunduh CSV siswa', 'error');
    } finally {
      setExporting(false);
    }
  };

  const rows = data?.data ?? [];

  const filteredRows = rows.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    return true;
  });

  const activeCount = rows.filter((s) => s.status === 'active').length;
  const completedCount = rows.filter((s) => s.status === 'completed').length;
  const suspendedCount = rows.filter((s) => s.status === 'suspended').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Peserta"
        subtitle="Pantau progres peserta pada kursus ini."
        breadcrumbs={
          <Link to="/teacher" className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Dasbor
          </Link>
        }
        actions={
          rows.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              loading={exporting}
              onClick={handleExportCsv}
            >
              <Download className="mr-1.5 h-4 w-4" /> Export CSV
            </Button>
          )
        }
      />

      {/* Stat Cards polos */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-4 space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Total Peserta</span>
          <div className="text-2xl font-bold text-foreground">{rows.length}</div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-4 space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Aktif Belajar</span>
          <div className="text-2xl font-bold text-foreground">{activeCount}</div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-4 space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Selesai</span>
          <div className="text-2xl font-bold text-foreground">{completedCount}</div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-4 space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Ditangguhkan</span>
          <div className="text-2xl font-bold text-foreground">{suspendedCount}</div>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Peserta Kursus</CardTitle>
          <CardDescription>Total {filteredRows.length} peserta tercatat.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {rows.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari peserta atau email..."
                  className="pl-9"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="flex h-9 w-full sm:w-auto rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="completed">Selesai</option>
                <option value="suspended">Ditangguhkan</option>
              </select>
            </div>
          )}

          <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : rows.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Belum ada santri terdaftar pada kursus ini.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="w-12 text-center font-semibold">No.</TableHead>
                  <TableHead className="font-semibold">Nama Siswa / Santri</TableHead>
                  <TableHead className="font-semibold">Kemajuan Belajar</TableHead>
                  <TableHead className="font-semibold">Status</TableHead>
                  <TableHead className="font-semibold">Tanggal Terdaftar</TableHead>
                  <TableHead className="text-right font-semibold">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRows.map((s, idx) => (
                  <TableRow key={s.id} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="text-center font-medium text-muted-foreground w-12 text-xs">
                      {idx + 1}
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold text-foreground text-sm">{s.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">{s.email}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={s.progress} size="sm" className="max-w-[120px]" />
                        <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                          {Math.round(s.progress)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={s.status === 'completed' ? 'success' : s.status === 'active' ? 'primary' : 'warning'}
                        className="text-xs font-semibold"
                      >
                        {statusLabel[s.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      {fmtDate(s.enrolledAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant={s.status === 'suspended' ? 'outline' : 'secondary'}
                        className="h-8 text-xs font-semibold"
                        loading={toggleStatusMutation.isPending}
                        onClick={() => toggleStatusMutation.mutate(s.id)}
                      >
                        {s.status === 'suspended' ? (
                          <>
                            <ShieldCheck className="mr-1 h-3.5 w-3.5 text-emerald-600" /> Aktifkan
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="mr-1 h-3.5 w-3.5 text-amber-600" /> Tangguhkan
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
