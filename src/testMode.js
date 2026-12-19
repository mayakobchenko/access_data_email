// Safe ways to try the whole chain (webhook -> ticket -> Nettskjema -> KG -> emails) without writing to real people.
//   EMAIL_DRY_RUN=true            nothing is sent: the app logs who would get which email and stops there
//   EMAIL_TEST_REDIRECT=<address> the emails are really sent, but only to this address ("[TEST] " in the subject)
// If both are set, the dry run wins. If neither is set, nothing changes.
export function deliveryPlan(to, subject, env = process.env) {
    const dryRun = /^(1|true|yes)$/i.test(String(env.EMAIL_DRY_RUN || '').trim());
    const redirect = String(env.EMAIL_TEST_REDIRECT || '').trim();
    if (dryRun) return { send: false, to, subject: `[TEST] ${subject}`, note: 'EMAIL_DRY_RUN is on: not sent' };
    if (redirect) return { send: true, to: redirect, subject: `[TEST] ${subject}`, note: `EMAIL_TEST_REDIRECT: sent to ${redirect} instead of ${to}` };
    return { send: true, to, subject, note: null };
}
export function testModeText(env = process.env) {
    const p = deliveryPlan('x', 's', env);
    return !p.send ? 'EMAIL_DRY_RUN is on: no emails are sent' : (p.note ? `EMAIL_TEST_REDIRECT is on: all emails go to ${String(env.EMAIL_TEST_REDIRECT).trim()}` : null);
}
