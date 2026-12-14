import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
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
    <MemoryRouter initialEntries={['/login']}>
      <Login />
    </MemoryRouter>,
  );
}

describe('Login (100% SIDIQ-aligned)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    vi.mocked(api.get).mockResolvedValue({
      data: { pesantrenName: 'Pondok Pesantren', loginBackgroundUrl: '', primaryColor: '' },
    });
  });

  it('merender tampilan ultra-minimal SIDIQ (Sidiq, subjudul, footer, tombol Masuk Sistem)', async () => {
    renderLogin();

    expect(screen.getByRole('heading', { name: 'Sidiq' })).toBeTruthy();
    expect(screen.getByText('Sistem E-Learning Pondok Pesantren')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Masuk Sistem' })).toBeTruthy();
    expect(screen.getByText(/© \d{4} Sidiq\.app/)).toBeTruthy();
    expect(screen.getByText('Dilisensikan untuk Pondok Pesantren')).toBeTruthy();

    // Tidak ada elemen bloat (Google, Daftar, Portal)
    expect(screen.queryByText(/Google/i)).toBeNull();
    expect(screen.queryByText(/Daftar Mandiri/i)).toBeNull();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/integrations/sidiq/branding');
    });
  });

  it('menerapkan atribut autofill yang benar pada input email dan password', async () => {
    renderLogin();

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');

    expect(emailInput.getAttribute('type')).toBe('email');
    expect(emailInput.getAttribute('autocomplete')).toBe('username');
    expect(emailInput.hasAttribute('required')).toBe(true);

    expect(passwordInput.getAttribute('type')).toBe('password');
    expect(passwordInput.getAttribute('autocomplete')).toBe('current-password');
    expect(passwordInput.hasAttribute('required')).toBe(true);

    await waitFor(() => {
      expect(api.get).toHaveBeenCalled();
    });
  });

  it('dapat toggle visibilitas password', async () => {
    renderLogin();

    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput.getAttribute('type')).toBe('password');

    fireEvent.click(screen.getByRole('button', { name: 'Tampilkan password' }));
    expect(passwordInput.getAttribute('type')).toBe('text');

    fireEvent.click(screen.getByRole('button', { name: 'Sembunyikan password' }));
    expect(passwordInput.getAttribute('type')).toBe('password');

    await waitFor(() => {
      expect(api.get).toHaveBeenCalled();
    });
  });

  it('menampilkan nama pesantren dan background dinamis dari SIDIQ branding API', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({
      data: {
        pesantrenName: 'Pesantren Al-Hikmah',
        loginBackgroundUrl: 'https://cdn.example.com/bg.jpg',
        primaryColor: '#00a313',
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
