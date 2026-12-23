import { useState } from 'react';
import { profile } from '../content/profile';

export function Contact() {
  const [status, setStatus] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus('Email address copied.');
    } catch {
      setStatus('Copying is blocked in this browser. Select the address above instead.');
    }
  };
  return (
    <section className="contact" id="contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="wrap">
        <h2 id="contact-title">Have data that needs a second look?</h2>
        <p className="lede">I’m looking for data science and analytics roles, and I’m happy to talk about any project here.</p>
        <a className="contact-mail" href={`mailto:${profile.email}`}>{profile.email}</a>
        <div className="contact-row">
          <button type="button" className="button quiet" onClick={copy}>Copy email address</button>
          <ul>{profile.links.map((l) => <li key={l.label}><a className="text-link" href={l.href}>{l.label}</a></li>)}</ul>
        </div>
        <p className="small" role="status">{status}</p>
      </div>
    </section>
  );
}
