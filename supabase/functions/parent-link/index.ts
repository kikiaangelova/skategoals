import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const admin = createClient(URL_, SERVICE);
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const ALLOWED_ORIGIN = /^https:\/\/(skategoals\.com|www\.skategoals\.com|icenotes\.lovable\.app|[a-z0-9-]+\.lovable\.app|[a-z0-9-]+\.lovableproject\.com)$|^http:\/\/localhost:\d+$/;

const randomToken = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');

async function sha256(s: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const userClient = createClient(URL_, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return json({ error: 'auth' }, 401);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: 'invalid' }, 400); }
  const { data: me } = await admin.from('community_members').select('role,age,nickname,is_blocked,rules_accepted_at,approved_at,age_confirmed_at').eq('user_id', user.id).maybeSingle();

  if (body.action === 'request') {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const locale = body.locale === 'en' ? 'en' : 'bg';
    if (!EMAIL.test(email) || email.length > 255) return json({ error: 'invalid_email' }, 400);
    // Only skaters a moderator has approved may ask for an invitation, and the
    // request never sends mail: it waits for a moderator to check the recipient.
    if (!me || me.role !== 'skater' || me.is_blocked || !me.rules_accepted_at || !me.approved_at || !me.age_confirmed_at) return json({ error: 'not_allowed' }, 403);
    if (email === (user.email ?? '').toLowerCase()) return json({ error: 'own_email' }, 400);
    const since = new Date(Date.now() - 86400000).toISOString();
    const { count } = await admin.from('parent_links').select('id', { count: 'exact', head: true }).eq('skater_id', user.id).gte('created_at', since);
    if ((count ?? 0) >= 3) return json({ error: 'rate_limited' }, 429);
    // Invitations go to an address the skater types, so every path that could
    // turn this into unwanted mail is capped on the server.
    const week = new Date(Date.now() - 7 * 86400000).toISOString();
    const month = new Date(Date.now() - 30 * 86400000).toISOString();
    const [{ count: monthly }, { count: live }, { count: toAddress }] = await Promise.all([
      admin.from('parent_links').select('id', { count: 'exact', head: true }).eq('skater_id', user.id).gte('created_at', month),
      admin.from('parent_links').select('id', { count: 'exact', head: true }).eq('skater_id', user.id).eq('parent_email', email)
        .or(`status.eq.confirmed,status.eq.awaiting_review,and(status.eq.pending,created_at.gte."${week}")`),
      admin.from('parent_links').select('id', { count: 'exact', head: true }).eq('parent_email', email).gte('created_at', week),
    ]);
    if ((live ?? 0) > 0) return json({ error: 'already_invited' }, 409);
    if ((monthly ?? 0) >= 6 || (toAddress ?? 0) >= 2) return json({ error: 'rate_limited' }, 429);
    // The stored hash is a placeholder nobody holds the token for; the real
    // one-time token is created only when a moderator approves the recipient.
    const { error } = await admin.from('parent_links').insert({ skater_id: user.id, parent_email: email, status: 'awaiting_review', locale, token_hash: await sha256(randomToken()) });
    if (error) return json({ error: 'save_failed' }, 500);
    return json({ status: 'queued' });
  }

  if (body.action === 'review') {
    const id = typeof body.link_id === 'string' && /^[0-9a-f-]{36}$/i.test(body.link_id) ? body.link_id : null;
    const decision = body.decision === 'approve' || body.decision === 'reject' ? body.decision : null;
    if (!id || !decision) return json({ error: 'invalid' }, 400);
    const { data: role } = await admin.from('user_roles').select('role').eq('user_id', user.id).eq('role', 'admin').maybeSingle();
    if (!role) return json({ error: 'not_allowed' }, 403);
    if (decision === 'reject') {
      await admin.from('parent_links').update({ status: 'revoked' }).eq('id', id).eq('status', 'awaiting_review');
      return json({ status: 'rejected' });
    }
    const token = randomToken();
    const tokenHash = await sha256(token);
    // Claiming the row first means two moderators can never send the same invitation twice.
    const { data: link } = await admin.from('parent_links').update({ status: 'pending', token_hash: tokenHash, approved_at: new Date().toISOString() })
      .eq('id', id).eq('status', 'awaiting_review').select('id,skater_id,parent_email,locale').maybeSingle();
    if (!link) return json({ error: 'already_reviewed' }, 409);
    const { data: skater } = await admin.from('community_members').select('role,age,nickname,is_blocked,approved_at,age_confirmed_at').eq('user_id', link.skater_id).maybeSingle();
    if (!skater || skater.role !== 'skater' || skater.is_blocked || !skater.approved_at || !skater.age_confirmed_at) {
      await admin.from('parent_links').update({ status: 'revoked' }).eq('id', link.id);
      return json({ error: 'skater_not_active' }, 409);
    }
    // Opted-out addresses are skipped by the email sender itself.
    const origin = req.headers.get('origin') ?? '';
    const base = ALLOWED_ORIGIN.test(origin) ? origin : 'https://skategoals.com';
    const res = await fetch(`${URL_}/functions/v1/send-transactional-email`, {
      method: 'POST', headers: { Authorization: `Bearer ${SERVICE}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateName: 'parent-consent', recipientEmail: link.parent_email, idempotencyKey: `parent-consent-${link.id}-${tokenHash.slice(0, 8)}`,
        templateData: { nickname: skater.nickname, link: `${base}/parent-confirm?token=${token}`, underAge: skater.age < 14, locale: link.locale === 'en' ? 'en' : 'bg' } }),
    });
    if (!res.ok) { await admin.from('parent_links').update({ status: 'awaiting_review', approved_at: null }).eq('id', link.id); return json({ error: 'email_failed' }, 502); }
    return json({ status: 'sent' });
  }

  if (body.action === 'confirm') {
    const token = typeof body.token === 'string' && /^[0-9a-f]{64}$/.test(body.token) ? body.token : null;
    if (!token) return json({ error: 'invalid_token' }, 400);
    const { data: link } = await admin.from('parent_links').select('id,parent_email,status,created_at,approved_at,skater_id').eq('token_hash', await sha256(token)).maybeSingle();
    if (!link || link.status !== 'pending' || !link.approved_at || Date.now() - new Date(link.approved_at).getTime() > 7 * 86400000) return json({ error: 'invalid_token' }, 400);
    if ((user.email ?? '').toLowerCase() !== link.parent_email) return json({ error: 'wrong_email' }, 403);
    if (link.skater_id === user.id) return json({ error: 'not_allowed' }, 403);
    if (!me) return json({ error: 'need_parent_profile' }, 409);
    if (me.role !== 'parent') return json({ error: 'not_parent' }, 403);
    const { data: child } = await admin.from('community_members').select('is_blocked').eq('user_id', link.skater_id).maybeSingle();
    if (!child || child.is_blocked) return json({ error: 'invalid_token' }, 400);
    await admin.from('parent_links').update({ status: 'confirmed', parent_id: user.id, confirmed_at: new Date().toISOString() }).eq('id', link.id);
    return json({ status: 'confirmed' });
  }

  if (body.action === 'revoke') {
    const id = typeof body.link_id === 'string' && /^[0-9a-f-]{36}$/i.test(body.link_id) ? body.link_id : null;
    if (!id) return json({ error: 'invalid' }, 400);
    const { data: link } = await admin.from('parent_links').select('skater_id,parent_id').eq('id', id).maybeSingle();
    if (!link || (link.skater_id !== user.id && link.parent_id !== user.id)) return json({ error: 'not_allowed' }, 403);
    await admin.from('parent_links').update({ status: 'revoked' }).eq('id', id);
    return json({ status: 'revoked' });
  }
  return json({ error: 'invalid' }, 400);
});
