// Assistant turns are only trusted when the server itself wrote them.
// Each reply is signed for the athlete and AI role it was written for, so a
// caller cannot invent "previous assistant" text to steer the model.
const enc = new TextEncoder();
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');

export async function signTurn(secret: string, userId: string, aiRole: string, content: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', enc.encode(`${secret}:skating-coach-turn-v1`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(`${userId}\n${aiRole}\n${content}`)));
}

export type IncomingTurn = { role: 'user' | 'assistant'; content: string; sig?: unknown };

/** Keeps user turns and only those assistant turns that carry a valid server signature. */
export async function trustedTurns(secret: string, userId: string, aiRole: string, turns: IncomingTurn[]) {
  const out: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const t of turns) {
    if (t.role === 'assistant') {
      if (typeof t.sig !== 'string' || t.sig !== await signTurn(secret, userId, aiRole, t.content)) continue;
    }
    out.push({ role: t.role, content: t.content });
  }
  return out;
}
