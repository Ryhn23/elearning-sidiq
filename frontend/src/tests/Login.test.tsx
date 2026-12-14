import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '@/components/ui/Toast';
import Login from '@/pages/Login';
import { api } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

function renderLogin() {
  return render(
    <ToastProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Login />
      </MemoryRouter>
    </ToastProvider>,
  );
}

describe('Login (SIDIQ-aligned)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.get).mockResolvedValue({
      data: { pesantrenName: 'Pondok Pesantren', loginBackgroundUrl: '' },
    });
  });

  it('merender elemen tampilan SIDIQ (judul, subjudul, footer, dan tombol Masuk Sistem)', async () => {
    renderLogin();

    expect(screen.getByRole('heading', { name: 'Sidiq E-Learning' })).toBeTruthy();
    expect(screen.getByText('Sistem E-Learning Pondok Pesantren')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Masuk Sistem' })).toBeTruthy();
    expect(screen.getByText(/© \d{4} Sidiq\.app/)).toBeTruthy();
    expect(screen.getByText('Dilisensikan untuk Pondok Pesantren')).toBeTruthy();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/integrations/sidiq/branding');
    });
  });

  it('menerapkan atribut autofill yang benar pada input email dan password', () => {
    renderLogin();

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');

    expect(emailInput.getAttribute('type')).toBe('email');
    expect(emailInput.getAttribute('autocomplete')).toBe('username');
    expect(emailInput.hasAttribute('required')).toBe(true);

    expect(passwordInput.getAttribute('type')).toBe('password');
    expect(passwordInput.getAttribute('autocomplete')).toBe('current-password');
    expect(passwordInput.hasAttribute('required')).toBe(true);
  });

  it('dapat toggle visibilitas password', () => {
    renderLogin();

    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput.getAttribute('type')).toBe('password');

    const toggleBtn = screen.getByRole('button', { name: 'Tampilkan password' });
    fireEvent.click(toggleBtn);
    expect(passwordInput.getAttribute('type')).toBe('text');

    const hideBtn = screen.getByRole('button', { name: 'Sembunyikan password' });
    fireEvent.click(hideBtn);
    expect(passwordInput.getAttribute('type')).toBe('password');
  });

  it('menampilkan nama pesantren dan background dinamis dari SIDIQ branding API', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        pesantrenName: 'Pesantren Al-Hikmah',
        loginBackgroundUrl: 'https://cdn.example.com/bg.jpg',
      },
    });

    const { container } = renderLogin();

    await waitFor(() => {
      expect(screen.getByText('Sistem E-Learning Pesantren Al-Hikmah')).toBeTruthy();
      expect(screen.getByText('Dilisensikan untuk Pesantren Al-Hikmah')).toBeTruthy();
    });

    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.style.backgroundImage).toContain('https://cdn.example.com/bg.jpg');
    expect(container.querySelector('.backdrop-blur-\\[2px\\]')).toBeTruthy();
  });
});
