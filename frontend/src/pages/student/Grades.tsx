import { useQuery } from '@tanstack/react-query';
import { ClipboardCheck, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import { PageHeader } from '@/components/layout/PageHeader';

interface QuizGradeRow {
  attemptId: string;
  score: number;
  maxScore: number;
  percentage: number;
  isPassed: boolean;
  submittedAt: string;
  courseTitle: string;
  courseSlug: string;
}

interface AssignmentGradeRow {
  submissionId: string;
  score: number | null;
  feedback: string | null;
  status: string;
  submittedAt: string;
  courseTitle: string;
  courseSlug: string;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function Grades() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-grades'],
    queryFn: async () => {
      const res = await api.get<{ quizzes: QuizGradeRow[]; assignments: AssignmentGradeRow[] }>('/enrollments/my/grades');
      return res.data;
    },
  });

  const quizzes = data?.quizzes ?? [];
  const assignments = data?.assignments ?? [];

  const totalQuizzes = quizzes.length;
  const passedQuizzes = quizzes.filter((q) => q.isPassed).length;
  const totalAssignments = assignments.length;
  const gradedAssignments = assignments.filter((a) => a.score !== null).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rekap Nilai"
        subtitle="Ringkasan hasil kuis dan tugas."
        breadcrumbs={
          <Link to="/student" className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Dasbor
          </Link>
        }
      />

      {/* Stat Cards polos */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-4 space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Kuis Diikuti</span>
          <div className="text-2xl font-bold text-foreground">{totalQuizzes}</div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-4 space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Kuis Lulus</span>
          <div className="text-2xl font-bold text-foreground">{passedQuizzes}</div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-4 space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Tugas Terkumpul</span>
          <div className="text-2xl font-bold text-foreground">{totalAssignments}</div>
        </div>
        <div className="rounded-xl border bg-card text-card-foreground shadow-xs p-4 space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Tugas Dinilai</span>
          <div className="text-2xl font-bold text-foreground">{gradedAssignments}</div>
        </div>
      </div>

      {/* Kuis Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Hasil Kuis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-xl" />
              ))}
            </div>
          ) : quizzes.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">Belum ada hasil kuis yang tercatat.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="font-semibold">Mata Pelajaran / Kursus</TableHead>
                  <TableHead className="font-semibold">Tanggal Ujian</TableHead>
                  <TableHead className="font-semibold">Perolehan Skor</TableHead>
                  <TableHead className="font-semibold">Status Kelulusan</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quizzes.map((q) => (
                  <TableRow key={q.attemptId} className="hover:bg-muted/30 transition-colors">
                    <TableCell className="font-semibold text-foreground text-sm">{q.courseTitle}</TableCell>
                    <TableCell className="text-xs text-muted-foreground font-mono">{fmtDate(q.submittedAt)}</TableCell>
                    <TableCell>
                      <span className="font-bold text-foreground">{Math.round(q.percentage)}%</span>
                      <span className="ml-1.5 text-xs text-muted-foreground">({q.score}/{q.maxScore})</span>
                    </TableCell>
                    <TableCell>
                      {q.isPassed ? (
                        <Badge variant="success" className="text-xs">Lulus</Badge>
                      ) : (
                        <Badge variant="destructive" className="text-xs">Tidak Lulus</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          </div>
        </CardContent>
      </Card>

      {/* Tugas List */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Nilai Tugas</CardTitle>
        </CardHeader>
        <CardContent>
          {assignments.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Belum ada tugas yang dinilai.</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {assignments.map((a) => (
                <li key={a.submissionId} className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ClipboardCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-foreground text-sm">{a.courseTitle}</p>
                      {a.score !== null ? (
                        <Badge variant="success" className="text-xs font-bold">{a.score} / 100</Badge>
                      ) : (
                        <Badge variant="warning" className="text-xs">Menunggu Penilaian</Badge>
                      )}
                    </div>
                    {a.feedback && (
                      <p className="mt-1 text-xs text-muted-foreground bg-muted/40 p-2.5 rounded-lg border border-border/40">
                        <span className="font-semibold text-foreground">Catatan Pengajar:</span> {a.feedback}
                      </p>
                    )}
                    <span className="mt-1 block text-[11px] text-muted-foreground font-mono">
                      Diserahkan: {fmtDate(a.submittedAt)}
                    </span>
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
