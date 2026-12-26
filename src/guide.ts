/** The assistant: a guide to the app. It knows a fixed set of topics, and hands anything medical to the engine. */
import { check } from './adapter.ts';
import { read, SYMPTOMS, type Answers, type Person, type SymptomId } from './engine/index.ts';

export type Go = '/home' | '/results' | '/history' | '/doctors' | '/profile' | '/about';
export interface Reply { kind: 'danger' | 'crisis' | 'symptoms' | 'topic' | 'lost'; text: string; go?: { to: Go; label: string }; answers?: Answers }

const word = (list: string) => new RegExp(`(?<![\\w-])(?:${list})(?![\\w-])`, 'i');
/** Said without describing symptoms. The engine reads symptoms, so these names of emergencies are listed here. */
const NAMED = word("heart attack|stroke|ambulance|unconscious|not breathing|can'?t breathe|cannot breathe|choking|overdos(?:e|ed|ing)|poison(?:ed|ing)|bleeding (?:a lot|heavily|badly)|severe bleeding|(?:it'?s|this is|have) an emergency|emergency help|dying|severe allergic reaction|anaphyla(?:xis|ctic)");
const LOST = "I can only help with the app itself, and I do not know that one. Try asking about a check, your results, the PDF, history, finding care, or privacy.";

const TOPICS: { find: RegExp; text: string; go?: Reply['go'] }[] = [
  { find: word('how (?:accurate|reliable|good)|accura(?:te|cy)|reliable|trust|diagnos(?:e|is)|are you (?:an? )?(?:ai|bot|doctor|robot|human)|ai'), text: 'I am a guide to this app, not an AI and not a doctor. Diagnex follows fixed rules based on NHS pages. It has not been tested on patients, so it cannot give a diagnosis. When in doubt, ask a doctor.', go: { to: '/about', label: 'How it works' } },
  { find: word('privacy|private|data|stored?|track(?:ing)?|upload|safe with'), text: 'Your check stays on this device, and nothing is kept unless you save it. Only Find Care uses the internet: it sends a rough location or the place you type to map services.', go: { to: '/about', label: 'Read more' } },
  { find: word('pdf|report|download|print'), text: 'After a check, open Results and tap "Download Full Report (PDF)". The report is made on your device.', go: { to: '/results', label: 'Open Results' } },
  { find: word('history|past|previous|earlier|saved?|compare|timeline'), text: 'Saved checks are in History, where you can also compare two of them. To save one, tap the + button on Results.', go: { to: '/history', label: 'Open History' } },
  { find: word('results?|analysis|score|bars?|fits? well|gauge|charts?'), text: 'Results shows how soon to get help and which conditions fit. Bars show how much of a typical pattern you described. They are not the chance that you have it.', go: { to: '/results', label: 'Open Results' } },
  { find: word('hospitals?|doctors?|clinics?|pharmac(?:y|ies)|near(?:by|est)?|care|map'), text: 'Find Care shows hospitals, clinics, doctors and pharmacies near you or near a place you type.', go: { to: '/doctors', label: 'Open Find Care' } },
  { find: word('profile|age|name|allerg(?:y|ies)|medicines?|medications?|blood type|emergency (?:card|contact)|country|number'), text: 'Your details, your country for emergency numbers, and your emergency card are in Profile. They stay on this device.', go: { to: '/profile', label: 'Open Profile' } },
  { find: word('offline|internet|install|app'), text: 'After your first visit Diagnex works without a connection. Only Find Care needs one. To install it, use "Add to home screen" in your browser menu.' },
  { find: word('check|analy[sz]e|symptoms?|start|begin|use|body map'), text: 'On Check, tap what you have, point to it on the body map, or describe it in your own words. Then tap "Analyze Symptoms".', go: { to: '/home', label: 'Start a check' } },
  { find: word('help|options|what can you do|hi|hello|hey|namaste|thanks|thank you'), text: 'Hello! I can show you around Diagnex: starting a check, reading results, the PDF, history, finding care, and privacy. You can also just tell me what you feel.' },
];

const label = (ids: SymptomId[]) => ids.map((id) => SYMPTOMS[id].label.toLowerCase()).join(', ');

export function reply(text: string, person: Person): Reply {
  const { answers } = read(text), yes = (Object.keys(answers) as SymptomId[]).filter((id) => answers[id]);
  if (yes.length) {
    const o = check(answers, {}, person, { pain: 1, severity: 'mild' });
    if (!o.ok) return { kind: 'danger', text: 'I could not check that. If you feel very unwell or are worried, get medical help now.' };
    if (o.view.crisisOnly) return { kind: 'crisis', text: o.view.reason, answers, go: { to: '/results', label: 'Show what to do' } };
    if (o.view.level === 'emergency') return { kind: 'danger', text: o.view.result.rules[0]?.why ?? o.view.reason, answers, go: { to: '/results', label: 'Show what to do' } };
  }
  if (NAMED.test(text.replace(/[\u2018\u2019]/g, "'"))) return { kind: 'danger', text: 'If this is happening now, get emergency help. Do not wait for this app.' };
  if (yes.length) return { kind: 'symptoms', text: `I heard: ${label(yes)}. I cannot judge that here, but the check can.`, answers, go: { to: '/home', label: 'Check these symptoms' } };
  const topic = TOPICS.find((t) => t.find.test(text));
  return topic ? { kind: 'topic', text: topic.text, ...(topic.go ? { go: topic.go } : {}) } : { kind: 'lost', text: LOST };
}
