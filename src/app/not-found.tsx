import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Page not found, Shruthi Kandra' };

export default function NotFound() {
  return (
    <main className="lost">
      <h1>I looked closely. It isn’t here.</h1>
      <p>There’s no page at this address.</p>
      <a className="btn" href="/">
        Back to Earth
      </a>
    </main>
  );
}
