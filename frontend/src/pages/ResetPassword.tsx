import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!token) {
    return (
      <AuthShell
        title="Tautan Tidak Valid"
        description="Tautan reset password tidak valid atau hilang"
      >
        <div className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground">
            Silakan ajukan permohonan tautan reset password baru untuk melanjutkan.
          </p>
          <Link
            to="/forgot-password"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Ajukan Tautan Reset Baru
          </Link>
        </div>
      </AuthShell>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('Password baru minimal 8 karakter.');
      return;
    }
    if (newPassword !== confirm) {
      setError('Konfirmasi password tidak sama.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, newPassword });
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Gagal mengatur ulang password. Tautan mungkin sudah kadaluarsa.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Atur Ulang Password"
      description="Buat password baru yang aman untuk akun Sidiq E-Learning Anda"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Password Baru"
          name="newPassword"
          type="password"
          required
          minLength={8}
          placeholder="Minimal 8 karakter"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
        />
        <Input
          label="Konfirmasi Password Baru"
          name="confirmPassword"
          type="password"
          required
          minLength={8}
          placeholder="Ulangi password baru"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
        />

        {error && (
          <div
            role="alert"
            className="rounded-md border border-destructive/20 bg-destructive/15 p-3 text-center text-sm font-medium text-destructive"
          >
            {error}
          </div>
        )}

        <Button type="submit" loading={loading} className="w-full">
          {loading ? 'Memproses...' : 'Simpan Password Baru'}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-muted-foreground">
        <Link to="/login" className="font-semibold text-primary hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Halaman Masuk
        </Link>
      </p>
    </AuthShell>
  );
}
