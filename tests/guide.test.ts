import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reply } from '../src/guide.ts';
import { assess, read } from '../src/engine/index.ts';

const say = (t: string) => reply(t, { age: 34 });

test('danger always comes before any topic', () => {
  for (const t of ['chest pain and sweating', 'where is my history, I have crushing chest pain', 'how do I download the pdf, my face is drooping', 'help, slurred speech', 'I think it is a heart attack', "my father can't breathe", 'call an ambulance', 'he took an overdose', 'this is an emergency'])
    assert.equal(say(t).kind, 'danger', t);
  assert.equal(say('I want to end my life').kind, 'crisis');
});
test('whatever the engine calls an emergency, the guide does too', () => {
  for (const t of ['stiff neck and fever', 'worst headache of my life', 'vomiting blood', 'I fainted and I am short of breath', 'numb on one side'])
    if (assess(read(t).answers, {}, { age: 34 }).level === 'emergency') assert.equal(say(t).kind, 'danger', t);
});
test('words are matched whole, not in pieces', () => {
  assert.equal(say('this').kind, 'lost');          // "hi" hides in "this"
  assert.equal(say('which one').kind, 'lost');     // and in "which"
  assert.equal(say('imagine').kind, 'lost');       // "age"
  assert.equal(say('early spring').kind, 'lost');  // "ear"
});
test('a denied symptom is not reported as one', () => { assert.notEqual(say('no chest pain').kind, 'danger'); });
test('symptoms go to the check, and are carried along', () => {
  const r = say('I have a headache and I feel sick, no fever');
  assert.equal(r.kind, 'symptoms'); assert.equal(r.go?.to, '/home'); assert.deepEqual([r.answers?.headache, r.answers?.nausea, r.answers?.fever], [true, true, false]);
});
test('it answers about the app, and does not pose as an AI', () => {
  assert.equal(say('how do I get the PDF?').go?.to, '/results'); assert.equal(say('find a hospital').go?.to, '/doctors'); assert.equal(say('is my data private').kind, 'topic');
  assert.match(say('are you an AI?').text, /not an AI and not a doctor/);
});
