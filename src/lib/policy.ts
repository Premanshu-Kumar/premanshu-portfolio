/** Ported from backend/app/policies/policy_engine.py in github.com/Premanshu-Kumar/Revenue-Recovery */
export type Action = 'PAYMENT_RETRY' | 'EMAIL_REMINDER' | 'WHATSAPP_REMINDER' | 'DISCOUNT_OFFER';
export type Verdict = 'ALLOWED' | 'APPROVAL_REQUIRED' | 'BLOCKED';

export interface RecoveryCase {
  action: Action;
  amount: number;
  retries: number;
  messages: number;
  optedOut: boolean;
  disputed: boolean;
  critical: boolean;
}

interface Rule { label: string; verdict: Verdict; applies: (c: RecoveryCase) => boolean }

/** Checked from top to bottom; the first rule that applies decides. */
export const RULES: Rule[] = [
  { label: 'Customer opted out', verdict: 'BLOCKED', applies: (c) => c.optedOut },
  { label: 'Invoice is disputed', verdict: 'BLOCKED', applies: (c) => c.disputed },
  { label: 'Payment already retried 3 times', verdict: 'BLOCKED', applies: (c) => c.action === 'PAYMENT_RETRY' && c.retries >= 3 },
  { label: 'Customer already contacted 3 times', verdict: 'BLOCKED', applies: (c) => (c.action === 'EMAIL_REMINDER' || c.action === 'WHATSAPP_REMINDER') && c.messages >= 3 },
  { label: 'More than ₹50,000', verdict: 'APPROVAL_REQUIRED', applies: (c) => c.amount > 50000 },
  { label: 'Critical account, more than ₹25,000', verdict: 'APPROVAL_REQUIRED', applies: (c) => c.critical && c.amount > 25000 },
  { label: 'Discount or escalation', verdict: 'APPROVAL_REQUIRED', applies: (c) => c.action === 'DISCOUNT_OFFER' },
  { label: 'More than ₹10,000, using set templates', verdict: 'ALLOWED', applies: (c) => c.amount > 10000 },
  { label: '₹10,000 or less', verdict: 'ALLOWED', applies: () => true },
];

/** Index of the rule that decides this case. */
export const decide = (c: RecoveryCase) => RULES.findIndex((r) => r.applies(c));
