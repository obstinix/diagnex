import { LOOK } from './adapter';
import { SYMPTOMS, type SymptomId } from './engine/index.ts';
import type { Case } from './session';

const names = (ids: SymptomId[]) => ids.map((id) => SYMPTOMS[id].label.toLowerCase()).join(', ');
export const LASTED: Record<string, string> = { 1: 'up to 2 days', 3: '2 to 3 days', 6: '4 to 7 days', 14: '1 to 3 weeks', 60: 'more than 3 weeks' };

/** The plain text for a doctor, used by copy, share and saved checks. */
export function summarise({ outcome, answers, readings, profile, person, ageOk, draft }: Case, at: Date): string {
  if (!outcome.ok) return '';
  const line = (l: string, v: string | number | false | undefined) => v ? `${l}: ${v}` : '';
  return ['Symptom summary from Diagnex (not a diagnosis)', at.toLocaleString(), '', line('Age', ageOk && String(person.age)), line('Sex at birth', person.sex), line('Has', names(outcome.view.result.symptoms)), line('Does not have', names((Object.keys(answers) as SymptomId[]).filter((id) => answers[id] === false))),
    line('For', LASTED[draft.days]), line('Pain, self-rated', draft.pain > 1 && `${draft.pain} out of 10`), line('Severity, self-rated', draft.severity !== 'mild' && draft.severity),
    line('Temperature', readings.temperature && `${readings.temperature} °C`), line('Pulse', readings.pulse && `${readings.pulse} per minute`), line('Oxygen', readings.oxygen && `${readings.oxygen}%`),
    line('In their own words', draft.text.trim()), line('Long-term conditions', profile.conditions), line('Medicines', profile.medicines), line('Allergies', profile.allergies), '', `Advice shown: ${LOOK[outcome.view.level].title}`].filter((l, i, a) => l || a[i - 1]).join('\n');
}
