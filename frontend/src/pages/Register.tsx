import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

type Role = 'student' | 'teacher';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState<Role>('student');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Konfirmasi password tidak sama.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register', { name, email, password, role });
      // Login otomatis setelah register sukses
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.user, data.accessToken, data.refreshToken);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Registrasi gagal. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Buat Akun Baru"
      description="Mulai perjalanan belajar mandiri di Sidiq E-Learning"
    >
      <form onSubmit={handleRegister} className="space-y-4">
        <Input
          label="Nama Lengkap"
          name="name"
          autoComplete="name"
          required
          placeholder="Nama Anda"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          required
          spellCheck={false}
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
        />
        <Input
          label="Password"
          name="password"
          type="password"
          required
          placeholder="Minimal 8 karakter"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />
        <Input
          label="Konfirmasi Password"
          name="confirmPassword"
          type="password"
          required
          placeholder="Ulangi password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
        />

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-foreground">
            Daftar Sebagai
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['student', 'teacher'] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={cn(
                  'rounded-md border py-2 text-xs font-semibold transition-all',
                  role === r
                    ? 'border-primary bg-primary/10 text-primary shadow-xs'
                    : 'border-border bg-background text-muted-foreground hover:bg-muted/60',
                )}
              >
                {r === 'student' ? 'Santri / Siswa' : 'Ustadz / Pengajar'}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-md border border-destructive/20 bg-destructive/15 p-3 text-center text-sm font-medium text-destructive"
          >
            {error}
          </div>
        )}

        <Button type="submit" loading={loading} className="w-full">
          {loading ? 'Memproses...' : 'Daftar Sekarang'}
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-muted-foreground">
        Sudah punya akun?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Masuk di sini
        </Link>
      </p>
    </AuthShell>
  );
}
