import { useEffect, useRef, useState } from 'react';

interface Step { who: string; title: string; body: string; bad?: boolean }

const PLAN: Step = { who: 'Jev', title: 'Plan', body: 'Method: SQL\nGroup by: category, month\nChart: line' };
const GOOD: Step = { who: 'Local model', title: 'Write code', body: "SELECT category,\n  DATE_TRUNC('month', order_date) AS month,\n  SUM(revenue) AS revenue\nFROM sales\nGROUP BY category, month" };
const RUN: Step = { who: 'Sandbox', title: 'Run', body: 'Safety check passed.\nFinished inside the time limit.' };
const END: Step[] = [
  { who: 'Jev', title: 'Judge', body: 'Verdict: ACCEPT' },
  { who: 'Report agent', title: 'Report', body: 'Chart, summary, method and validation status.' },
];
const SMOOTH = [PLAN, GOOD, RUN, ...END];
const BUMPY: Step[] = [
  PLAN,
  { ...GOOD, body: GOOD.body.replace('order_date)', 'date)') },
  { who: 'Sandbox', title: 'Run', body: 'Error: column "date" not found.', bad: true },
  { who: 'Jev', title: 'Judge', body: 'Verdict: RETRY\nThe error goes back to the model.', bad: true },
  { ...GOOD, title: 'Fix code' },
  RUN,
  ...END,
];

export function AgentTrace() {
  const [fail, setFail] = useState(false);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const steps = fail ? BUMPY : SMOOTH;

  useEffect(() => {
    if (!playing) return;
    const id = setTimeout(() => (at < steps.length - 1 ? setAt(at + 1) : setPlaying(false)), 1100);
    return () => clearTimeout(id);
  }, [playing, at, steps.length]);
  useEffect(() => {
    const ol = list.current, li = ol?.children[at] as HTMLElement | undefined;
    if (ol && li) ol.scrollTo({ left: li.offsetLeft - ol.clientWidth / 2 + li.clientWidth / 2 });
  }, [at]);

  const start = (withError: boolean) => { setFail(withError); setAt(0); setPlaying(true); };
  return (
    <figure className="fig trace">
      <p className="trace-q">“Which product category earned the most in 2024, and how did it change each month?”</p>
      <div className="actions">
        <button type="button" className="button" onClick={() => start(false)}>Run it</button>
        <button type="button" className="button quiet" onClick={() => start(true)}>Run it with a mistake</button>
      </div>
      <ol ref={list} tabIndex={0} aria-label="Agent steps">
        {steps.map((s, i) => (
          <li key={`${fail}${i}`} data-state={i < at ? 'done' : i === at ? 'now' : 'next'} data-bad={s.bad || undefined}>
            <button type="button" onClick={() => { setPlaying(false); setAt(i); }} aria-current={i === at ? 'step' : undefined}>
              <span>{s.who}</span><strong>{s.title}</strong>
            </button>
          </li>
        ))}
      </ol>
      <pre aria-live="polite" data-bad={steps[at].bad || undefined}>{steps[at].body}</pre>
      <figcaption>A walkthrough of the documented workflow. No model is running on this page.</figcaption>
    </figure>
  );
}
