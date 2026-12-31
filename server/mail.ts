import { env } from './env.js';

export interface Mail { to: string; subject: string; text: string; html: string }

export const mailReady = () => Boolean(env.agentmailKey && env.mailInbox);

/** Send one email from the support inbox (AgentMail), so a parent's reply reaches the owner. Throws when it wasn't accepted. */
export const sendMail = async (mail: Mail): Promise<void> => {
  if (!mailReady()) throw new Error('Email is not set up (AGENTMAIL_API_KEY and AGENTMAIL_INBOX).');
  const res = await fetch(`https://api.agentmail.to/v0/inboxes/${encodeURIComponent(env.mailInbox)}/messages/send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.agentmailKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(mail),
    signal: AbortSignal.timeout(20_000),
  });
  // Never the address in the log.
  if (!res.ok) throw new Error(`Email was not accepted: ${res.status} ${(await res.text().catch(() => '')).replaceAll(mail.to, '…').slice(0, 300)}`);
};
