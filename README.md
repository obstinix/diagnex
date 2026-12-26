# Diagnex

<img src="assets/logo/diagnex-light.svg" alt="" width="56">

Diagnex answers one question about symptoms: how soon should this be seen? It looks for danger signs, asks a few questions, and shows common conditions that fit. It runs entirely in the browser.

[Open Diagnex](https://diagnex.pages.dev/) | [Demo video](https://github.com/obstinix/diagnex/releases/download/v2.0.0/diagnex-demo.mp4)

> **Diagnex is not a medical device and has not been tested on patients.** It gives general information and does not replace a doctor. In an emergency, call your local emergency number.

![A result: make an appointment with a doctor](assets/screenshots/result.png)

## What it does

- **Reads plain English**, including what you do *not* have: "throbbing headache, no fever". It shows what it understood, and you can correct it.
- **Checks danger signs first.** 41 rules, such as chest pain with sweating, override everything else and appear while you type.
- **Takes readings**: temperature in Celsius or Fahrenheit, pulse and oxygen level.
- **Asks up to six questions** that matter most for what you described.
- **Explains itself.** Each condition lists the signs that fit, the ones not mentioned and the ones you denied, with a link to its source. There are no percentages.
- **Says when it does not know.**
- **Finds care nearby** in OpenStreetMap, by location or by place name.
- **Makes a summary** to copy, print or save for a doctor.
- **Works offline** after the first visit.

## How a result is made

```mermaid
flowchart TD
  T[Your words] --> S[Symptoms, each yes or no]
  Q[Questions and readings] --> S
  S --> R{Danger rules}
  R -- emergency --> E[Get help now]
  R -- today --> D[Advice today]
  R -- none --> C[Compare with conditions]
  C --> A[Appointment, home care, or not enough information]
```

A condition is shown only if its defining signs are present. Typical signs count more than possible ones, and a typical sign you deny, or a symptom the condition does not explain, counts against it.

| File | Contents |
|---|---|
| `src/engine/symptoms.ts` | Symptoms, everyday words for them, and the questions |
| `src/engine/rules.ts` | Danger rules with sources |
| `src/engine/conditions.ts` | 62 conditions with their signs and sources |
| `src/engine/index.ts` | Reading text, matching, and choosing questions |
| `src/care.ts` | OpenStreetMap search |

## Medical sources

Conditions and most rules follow pages of [nhs.uk](https://www.nhs.uk/conditions/), published under the [Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The limits for pulse, temperature and oxygen come from the Royal College of Physicians' [National Early Warning Score 2](https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/). Neither organisation has reviewed this project.

`npm run sources` downloads each page and reports any sign that the page does not mention. How strongly a sign counts is a judgement made for this project, not a published figure.

## Privacy

The check sends nothing. Your details and saved checks stay in the browser's storage, and one button erases them. Find care sends your position, rounded to about 1 km, to an Overpass server, or the place you type to Nominatim. The page says so before you press the button.

## Run and test it

You need Node.js 24 or later.

```bash
npm install
npm run dev
```

```bash
npx playwright install chromium
npm test
```

The engine tests cover phrases, negation, every condition, the limits of every reading, and 20,000 random people. The browser tests cover the whole flow, saved and damaged data, offline use, the care search, accessibility (axe) and widths from 320 to 1280 px.

## Limits

- English only, for people aged 12 and over.
- It covers common conditions and some dangerous ones. If something is missing from the list, that means nothing.
- It can misread a sentence. Check the list of symptoms it shows.
- OpenStreetMap is kept by volunteers. Opening hours and phone numbers can be missing or out of date.

## Licence

[Eclipse Public License 2.0](LICENSE)
