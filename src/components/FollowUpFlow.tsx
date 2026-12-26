import React from 'react';
import { SYMPTOMS, type Answers, type SymptomId } from '../engine/index.ts';

interface Props { title: string; heading?: 'h1' | 'h2'; questions: SymptomId[]; answers: Answers; unsure: SymptomId[]; onAnswer: (id: SymptomId, value: boolean | undefined) => void; children?: React.ReactNode }

const CHOICES = [[true, 'Yes'], [false, 'No'], [undefined, 'Not sure']] as const;

const FollowUpFlow: React.FC<Props> = ({ title, heading: Heading = 'h2', questions, answers, unsure, onAnswer, children }) => (
  <section className="follow-up animate-in">
    <Heading tabIndex={-1}>{title}</Heading>
    {questions.map((id) => (
      <fieldset key={id}>
        <legend>{SYMPTOMS[id].ask}</legend>
        <div>{CHOICES.map(([value, label]) => { const on = value === undefined ? unsure.includes(id) : answers[id] === value; return <button key={label} type="button" className={`answer-chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => onAnswer(id, value)}>{label}</button>; })}</div>
      </fieldset>
    ))}
    {children}
  </section>
);

export default FollowUpFlow;
