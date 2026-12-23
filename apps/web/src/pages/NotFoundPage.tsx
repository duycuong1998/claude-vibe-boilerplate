import { Link } from 'react-router';

/**
 * Page shown when no route matches the address.
 *
 * @returns A message and a link to the home page.
 */
export function NotFoundPage() {
  return (
    <main>
      <h1>Page not found</h1>
      <Link to="/">Back to home</Link>
    </main>
  );
}
