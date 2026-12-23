import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createFakeST } from './fakes/st.mjs';
import { createRuntime } from '../src/run.js';
import { fromSableVisual } from '../src/settings.js';

function setup(t) {
    const dom = new JSDOM(''), fake = createFakeST();
    const old = [globalThis.document, globalThis.CustomEvent];
    [globalThis.document, globalThis.CustomEvent] = [dom.window.document, dom.window.CustomEvent];
    fake.ctx.extensionSettings.sableEcho = { handoff: 'sable' };
    const runtime = createRuntime(fake.getContext);
    const trackers = { sends: true, list: null, setExternalSection(id, value) { this.list = value; return true; }, usesExternal() { return this.sends && !!this.list?.length; } };
    const tell = () => dom.window.document.dispatchEvent(new dom.window.CustomEvent('sable-trackers:external'));
    t.after(() => { runtime.dispose(); delete globalThis.sableTrackers; [globalThis.document, globalThis.CustomEvent] = old; dom.window.close(); });
    return { runtime, trackers, tell, own: () => fake.calls.prompts.at(-1)[1] };
}

test('Trackers starts later: the list moves over when it says it is here', t => {
    const { runtime, trackers, tell, own } = setup(t);
    runtime.banText('a breath'); assert.ok(own().includes('a breath'));
    globalThis.sableTrackers = trackers; tell();
    assert.equal(trackers.list[0].pattern, 'a breath'); assert.equal(own(), '');
    runtime.updateSettings({ handoff: 'self' }); assert.deepEqual(trackers.list, []); assert.ok(own().includes('a breath'));
});
test('a list that Trackers holds but does not send goes out in the own block', t => {
    const { runtime, trackers, tell, own } = setup(t);
    globalThis.sableTrackers = trackers; tell(); runtime.banText('a breath'); assert.equal(own(), '');
    trackers.sends = false; tell(); assert.ok(own().includes('a breath'));
    trackers.sends = true; tell(); assert.equal(own(), '');
});
test('more bans than Trackers takes stay in the own block, all of them', t => {
    const { runtime, trackers, tell, own } = setup(t), words = ['amber', 'birch', 'cedar', 'dagger', 'ember', 'falcon', 'garnet', 'hollow', 'ivory'];
    globalThis.sableTrackers = trackers; tell();
    words.slice(0, 8).forEach(word => runtime.banText(word)); assert.equal(own(), ''); assert.equal(trackers.list.length, 8);
    runtime.banText(words[8]); assert.deepEqual(trackers.list, []); for (const word of words) assert.ok(own().includes(word), word);
});
test('effects «off» in Sable Trackers turns the animation off, the other levels leave it on', () => {
    assert.deepEqual(fromSableVisual({ effects: 'off', blur: 3, icons: 'emoji' }), { blur: 3, motion: false });
    assert.equal(fromSableVisual({ effects: 'subtle' }).motion, true); assert.equal(fromSableVisual({ effects: 'full' }).motion, true);
    assert.equal(fromSableVisual({ motion: false, effects: 'full' }).motion, false); assert.equal('motion' in fromSableVisual({ effects: 'odd' }), false);
});
