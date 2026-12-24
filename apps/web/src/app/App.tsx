import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { NotesPage } from '@/pages/NotesPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ROUTES } from '@/shared/routes';

const queryClient = new QueryClient();
const router = createBrowserRouter([
  { path: ROUTES.home, element: <NotesPage /> },
  { path: '*', element: <NotFoundPage /> },
]);

/**
 * Root of the web app: provides the data cache and the router.
 *
 * @returns The page matching the current address.
 */
export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
