import { QueryClient } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/app/App';
import { reloadApp } from '@/app/pwa/chunk-reload';
import { createAppRouter } from '@/app/router';
import { RouteErrorPage } from '@/app/routes/RouteErrorPage';
import { getSession } from '@/entities/user/api/auth.service';

vi.mock('@/entities/user/api/auth.service', () => ({
  getSession: vi.fn(() => Promise.resolve(null)),
  signOut: vi.fn(() => Promise.resolve()),
  signInWithEmail: vi.fn(() => Promise.resolve()),
  signUpWithEmail: vi.fn(() => Promise.resolve()),
  signInWithGoogle: vi.fn(() => Promise.resolve()),
  getAccessToken: vi.fn(() => Promise.resolve(null)),
  refreshAccessToken: vi.fn(() => Promise.resolve(null)),
}));

vi.mock('@/app/pwa/chunk-reload', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/app/pwa/chunk-reload')>()),
  reloadApp: vi.fn(),
}));

async function renderApp(path: string) {
  const history = createMemoryHistory({ initialEntries: [path] });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const appRouter = createAppRouter(history, client);
  await appRouter.load();
  render(<App router={appRouter} queryClient={client} />);
  return history;
}

async function renderFailingRoute(error: Error) {
  const rootRoute = createRootRoute({
    errorComponent: RouteErrorPage,
  });
  const failingRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    loader: () => {
      throw error;
    },
    component: () => null,
  });
  const history = createMemoryHistory({ initialEntries: ['/'] });
  const appRouter = createRouter({
    routeTree: rootRoute.addChildren([failingRoute]),
    history,
  });

  try {
    await appRouter.load();
  } catch {
    // The loader error is shown by the route error component.
  }

  render(<RouterProvider router={appRouter} />);
}

describe('router', () => {
  beforeEach(() => {
    vi.mocked(getSession).mockResolvedValue(null);
    vi.mocked(reloadApp).mockClear();
  });

  it('sends a guest from home to sign in', async () => {
    const history = await renderApp('/');

    await waitFor(() => {
      expect(history.location.pathname).toBe('/sign-in');
    });
  });

  it.each(['/profile', '/settings'])(
    'sends a guest from %s to sign in',
    async (path) => {
      const history = await renderApp(path);

      await waitFor(() => {
        expect(history.location.pathname).toBe('/sign-in');
      });
    },
  );

  it('sends a signed-in user from sign in to home', async () => {
    vi.mocked(getSession).mockResolvedValue({ email: 'a@b.co' });
    const history = await renderApp('/sign-in');

    await waitFor(() => {
      expect(history.location.pathname).toBe('/');
    });
  });

  it('keeps a signed-in user on home', async () => {
    vi.mocked(getSession).mockResolvedValue({ email: 'a@b.co' });
    const history = await renderApp('/');

    await waitFor(() => {
      expect(history.location.pathname).toBe('/');
    });
  });

  it('renders not found and a link home', async () => {
    const history = await renderApp('/missing');

    await waitFor(() => {
      expect(history.location.pathname).toBe('/missing');
    });
    expect(screen.getByRole('link')).toHaveProperty('pathname', '/');
  });

  it('renders the generic error without the error message', async () => {
    await renderFailingRoute(new Error('secret boom'));

    expect(await screen.findByRole('button')).toBeTruthy();
    expect(screen.queryByText('secret boom')).toBeNull();
    expect(reloadApp).not.toHaveBeenCalled();
  });

  it('reloads the app on retry after a chunk load error', async () => {
    await renderFailingRoute(
      new TypeError('Importing a module script failed.'),
    );

    fireEvent.click(await screen.findByRole('button'));

    expect(reloadApp).toHaveBeenCalledOnce();
  });
});
