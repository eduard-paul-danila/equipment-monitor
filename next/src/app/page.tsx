// No request data and no fetch, so this page is generated at build time (SSG).
export default function HomePage() {
  return (
    <>
      <h1>Equipment Monitor</h1>
      <p>
        The React / Next.js version of the app. This page is static (SSG); the equipment list and
        detail pages are rendered on each request (SSR), and live readings stream into a Client Component.
      </p>
    </>
  );
}
