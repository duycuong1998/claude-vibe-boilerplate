import { Link } from 'react-router';
import { ROUTES } from '@/shared/routes';

/**
 * Page shown when no route matches the address.
 *
 * @returns A message and a link to the home page.
 */
export function NotFoundPage() {
  return (
    <main>
      <h1>Page not found</h1>
      <Link to={ROUTES.home}>Back to home</Link>
    </main>
  );
}
