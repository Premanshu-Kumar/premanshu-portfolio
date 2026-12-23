import { useState } from 'react';
import { decide, RULES, type Action, type RecoveryCase, type Verdict } from '../lib/policy';

const ACTIONS: [Action, string][] = [
  ['EMAIL_REMINDER', 'Send an email'],
  ['WHATSAPP_REMINDER', 'Send a WhatsApp'],
  ['PAYMENT_RETRY', 'Retry the payment'],
  ['DISCOUNT_OFFER', 'Offer a discount'],
];
const FLAGS = [['optedOut', 'Opted out'], ['disputed', 'Invoice disputed'], ['critical', 'Critical account']] as const;
const VERDICTS: Record<Verdict, string> = {
  ALLOWED: 'The agent can go ahead',
  APPROVAL_REQUIRED: 'A person has to approve this',
  BLOCKED: 'Blocked',
};
const OUTCOME: Record<Verdict, string> = { ALLOWED: 'allow', APPROVAL_REQUIRED: 'ask', BLOCKED: 'block' };
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

// The amount and action of the worked example in the RecoverAI README.
const START: RecoveryCase = { action: 'EMAIL_REMINDER', amount: 84500, retries: 0, messages: 0, optedOut: false, disputed: false, critical: false };

export function PolicyDesk() {
  const [item, setItem] = useState(START);
  const set = (change: Partial<RecoveryCase>) => setItem({ ...item, ...change });
  const at = decide(item);
  const { verdict } = RULES[at];
  const retrying = item.action === 'PAYMENT_RETRY';
  const tries = retrying ? item.retries : item.messages;

  return (
    <figure className="fig policy">
      <div className="policy-form">
        <fieldset>
          <legend>What the agent wants to do</legend>
          <div className="choices">
            {ACTIONS.map(([key, label]) => (
              <label key={key}><input type="radio" name="policy-action" checked={item.action === key} onChange={() => set({ action: key })} />{label}</label>
            ))}
          </div>
        </fieldset>
        <label>
          <span className="field-label"><span>Amount owed</span><span>{rupees(item.amount)}</span></span>
          <input type="range" min={500} max={90000} step={500} value={item.amount} aria-valuetext={rupees(item.amount)} onChange={(e) => set({ amount: Number(e.target.value) })} />
        </label>
        <label>
          <span className="field-label"><span>{retrying ? 'Retries so far' : 'Messages so far'}</span><span>{tries}</span></span>
          <input type="range" min={0} max={3} value={tries} onChange={(e) => set({ [retrying ? 'retries' : 'messages']: Number(e.target.value) })} />
        </label>
        <fieldset>
          <legend>About the customer</legend>
          <div className="choices">
            {FLAGS.map(([key, label]) => (
              <label key={key}><input type="checkbox" checked={item[key]} onChange={(e) => set({ [key]: e.target.checked })} />{label}</label>
            ))}
          </div>
        </fieldset>
      </div>
      <div>
        <p className="verdict" data-verdict={verdict} aria-live="polite">{VERDICTS[verdict]}</p>
        <ol className="rules" aria-label="Rules, checked in order">
          {RULES.map((r, i) => (
            <li key={r.label} data-state={i === at ? 'decides' : undefined} aria-current={i === at || undefined}><span>{r.label}</span><span>{OUTCOME[r.verdict]}</span></li>
          ))}
        </ol>
        <figcaption>Rules are checked from the top. The first one that fits decides.</figcaption>
      </div>
    </figure>
  );
}
