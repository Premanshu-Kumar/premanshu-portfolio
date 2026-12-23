import { profile } from '../content/profile';

export function Footer() {
  return (
    <footer className="footer">
      <p>© 2026 {profile.name}</p>
      <p>Star data: NASA TESS, processed in the ASTRA project.</p>
    </footer>
  );
}
