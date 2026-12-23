// sable-core 0.2.0. This is a copy: edit it in the sable-core repository, not here.
// Asking a side model through the tavern's Connection Profiles. `ctx`: SillyTavern.getContext().
// Prompts, limits, wording of problems and what counts as a good answer stay in the extensions.

/** The tavern's connection profiles: [{ id, name, cc }]. `cc`: a Chat Completion profile, the only kind that can be asked. */
export const listProfiles = ctx => (ctx.extensionSettings?.connectionManager?.profiles ?? [])
  .map(profile => ({ id: profile.id, name: profile.name ?? profile.id, cc: profile.mode === 'cc' }));

/** Why this profile cannot be asked: 'none' chosen, 'missing' (deleted), 'notChat', 'noService' (old tavern); null when it can. */
export function profileProblem(ctx, id) {
  if (!id) return 'none';
  const profile = listProfiles(ctx).find(item => item.id === id);
  if (!profile) return 'missing';
  if (!profile.cc) return 'notChat';
  return typeof ctx.ConnectionManagerRequestService?.sendRequest === 'function' ? null : 'noService';
}

/** The text of an answer, untrimmed; '' when there is none. */
export function answerText(result) {
  if (typeof result === 'string') return result;
  const content = result?.content ?? result?.choices?.[0]?.message?.content;
  return Array.isArray(content) ? content.map(part => part?.text || '').join(' ') : String(content ?? '');
}

/** Does a request error look like the endpoint refusing extra parameters, such as a reasoning limit? */
export const isParameterRejection = error => error?.name !== 'AbortError' && (Number(error?.status) === 400
  || /unsupported parameter|invalid request for this model|reasoning/i.test(String(error?.message ?? error ?? '')));

/** Waits for `work`, but no longer than `ms` and not past an abort, even when the tavern ignores the signal. */
function waitNoLonger(work, controller, ms) {
  const { signal } = controller;
  return new Promise((resolve, reject) => {
    const stop = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => controller.abort(Object.assign(new Error('The side model did not answer in time'), { kind: 'timeout' })), ms);
    if (signal.aborted) { work.catch(() => {}); stop(); return; }
    signal.addEventListener('abort', stop, { once: true });
    const done = settle => value => { clearTimeout(timer); signal.removeEventListener('abort', stop); settle(value); };
    work.then(done(resolve), done(reject));
  });
}

/**
 * Sends one request and returns the tavern's raw answer (see `answerText`). Throws what the tavern throws.
 * `controller`: an AbortController that cancels it. `timeoutMs`: give up after that long (needs `controller`).
 * `payload`: extra parameters. When the endpoint refuses them, the request is sent once more without them, unless
 * `mayRetry()` says it is no longer wanted; `onRejected(error)` runs before that. Without a payload nothing is repeated.
 * `options`: more options for the tavern's sendRequest.
 */
export async function askModel(ctx, { profileId, messages, maxTokens, controller, timeoutMs, payload = {}, options = {},
  mayRetry = () => !controller?.signal.aborted, onRejected = () => {} }) {
  const send = extra => {
    const work = ctx.ConnectionManagerRequestService.sendRequest(profileId, messages, maxTokens, { stream: false, extractData: true,
      includePreset: false, ...(controller && { signal: controller.signal }), ...options }, extra);
    return timeoutMs ? waitNoLonger(Promise.resolve(work), controller, timeoutMs) : work;
  };
  try { return await send(payload); } catch (error) {
    if (!Object.keys(payload).length || !mayRetry() || !isParameterRejection(error)) throw error;
    onRejected(error);
    return send({});
  }
}
