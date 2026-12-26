<div align="center">

<img src="assets/logo/diagnex-light.svg" alt="The Diagnex logo: two petals forming a heart" width="150">

# Diagnex

### Know what your body is telling you

[![Live demo](https://img.shields.io/badge/Live_demo-diagnex.pages.dev-E85A5A?style=for-the-badge&labelColor=1A1A1A)](https://diagnex.pages.dev/)
[![Tests](https://img.shields.io/github/actions/workflow/status/obstinix/diagnex/ci.yml?branch=main&style=for-the-badge&label=tests&labelColor=1A1A1A)](https://github.com/obstinix/diagnex/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/License-EPL--2.0-B93037?style=for-the-badge&labelColor=1A1A1A)](LICENSE)

[![React 19.3.1](https://img.shields.io/badge/React-19.3.1-087EA4?style=for-the-badge&logo=react&logoColor=white&labelColor=1A1A1A)](https://react.dev)
[![TypeScript 7.1.2](https://img.shields.io/badge/TypeScript-7.1.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=1A1A1A)](https://www.typescriptlang.org)
[![Ionic 8.8.4](https://img.shields.io/badge/Ionic-8.8.4-3880FF?style=for-the-badge&logo=ionic&logoColor=white&labelColor=1A1A1A)](https://ionicframework.com)
[![Vite 8.4.6](https://img.shields.io/badge/Vite-8.4.6-646CFF?style=for-the-badge&logo=vite&logoColor=white&labelColor=1A1A1A)](https://vite.dev)
[![Chart.js 4.5.1](https://img.shields.io/badge/Chart.js-4.5.1-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white&labelColor=1A1A1A)](https://www.chartjs.org)
[![jsPDF 4.2.1](https://img.shields.io/badge/jsPDF-4.2.1-B93037?style=for-the-badge&labelColor=1A1A1A)](https://github.com/parallax/jsPDF)
[![Leaflet 1.9.4](https://img.shields.io/badge/Leaflet-1.9.4-199900?style=for-the-badge&logo=leaflet&logoColor=white&labelColor=1A1A1A)](https://leafletjs.com)
[![Playwright 1.66.1](https://img.shields.io/badge/Playwright-1.66.1-2EAD33?style=for-the-badge&labelColor=1A1A1A)](https://playwright.dev)
[![axe-core 4.14.1](https://img.shields.io/badge/axe--core-4.14.1-663399?style=for-the-badge&labelColor=1A1A1A)](https://github.com/dequelabs/axe-core)
[![Node.js 22.23+](https://img.shields.io/badge/Node.js-22.23%2B-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=1A1A1A)](https://nodejs.org)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white&labelColor=1A1A1A)](https://pages.cloudflare.com)

**A private symptom checker that runs entirely in the browser.**<br>
It looks for danger signs first, then shows how soon to get help and which conditions fit.

**[Try it](https://diagnex.pages.dev/)** · **[Watch the demo in 4K](https://diagnex.pages.dev/diagnex-demo-4k.mp4)** · **[Read the research](#3-research-background)** · **[Report a bug](https://github.com/obstinix/diagnex/issues/new)**

<a href="https://diagnex.pages.dev/diagnex-demo-4k.mp4"><img src="assets/screenshots/demo.webp" alt="A recording of Diagnex: a card is turned, a symptom is chosen on the body map, a headache is checked, and typing chest pain brings up an emergency warning at once. Select it to watch in 4K." width="100%"></a>

<sub>Select the recording to watch it in 4K (3840 × 2160).</sub>

</div>

> [!IMPORTANT]
> Diagnex is not a medical device and has not been tested on patients. It gives general information and does not replace a doctor. In an emergency, call your local emergency number.

---

## Contents

1. [Overview](#1-overview)
2. [Why it exists](#2-why-it-exists)
3. [Research background](#3-research-background)
4. [Features](#4-features)
5. [Conditions by body system](#5-conditions-by-body-system)
   - [Nose, throat, ears and lungs](#51-nose-throat-ears-and-lungs)
   - [Heart and circulation](#52-heart-and-circulation)
   - [Head and nerves](#53-head-and-nerves)
   - [Mind and sleep](#54-mind-and-sleep)
   - [Stomach, bowels and liver](#55-stomach-bowels-and-liver)
   - [Kidneys, bladder and periods](#56-kidneys-bladder-and-periods)
   - [Hormones, fluids and heat](#57-hormones-fluids-and-heat)
   - [Infections with fever or rash](#58-infections-with-fever-or-rash)
   - [Skin and eyes](#59-skin-and-eyes)
   - [Back, joints and muscles](#510-back-joints-and-muscles)
6. [Readings](#6-readings)
7. [How the engine works](#7-how-the-engine-works)
8. [Formal model](#8-formal-model)
9. [Danger rules](#9-danger-rules)
10. [Evaluation](#10-evaluation)
11. [PDF report](#11-pdf-report)
12. [Find Care](#12-find-care)
13. [Architecture](#13-architecture)
14. [Tech stack and versions](#14-tech-stack-and-versions)
15. [Getting started](#15-getting-started)
16. [Project structure](#16-project-structure)
17. [Using the app](#17-using-the-app)
18. [Privacy](#18-privacy)
19. [Tests and accessibility](#19-tests-and-accessibility)
20. [Limits](#20-limits)
21. [Contributing](#21-contributing)
22. [License](#22-license)
23. [Medical disclaimer](#23-medical-disclaimer)
24. [References](#24-references)

---

## 1. Overview

Diagnex answers one question about symptoms: **how soon should this be seen?** You describe what you feel in plain English, tap it, or point to it on a body map. The answer is one of four levels, from "monitor at home" to "get emergency help now", or an honest "not enough information".

It works in two separate steps. First, 41 fixed danger rules look for combinations that need help now or today. Only then are the symptoms compared with 62 conditions. Every rule and every condition links to the page it is based on.

There is no server, no account, no analytics and no AI. The whole engine is about 440 lines of TypeScript that anybody can read.

<img src="assets/screenshots/landing.webp" alt="The landing page, with the headline Know what your body is telling you and a sample result" width="900">

## 2. Why it exists

Searching the web for a symptom often leads to a page about the worst case, or to a tool that wants an account and sends what you type to a server. Diagnex was built around four choices:

| Choice | What it means here |
|---|---|
| **Urgency before names** | The first thing on a result is how soon to get help. Condition names come after it. |
| **Danger signs are rules, not scores** | A danger rule cannot be outweighed by anything else on the page. |
| **No made-up numbers** | A condition "fits well" or "fits in part". There is no percentage, because nobody could calculate one from a short list of symptoms. |
| **Nothing leaves the device during a check** | It also works without a connection after the first visit. |

## 3. Research background

This section summarises what published studies say about symptom checkers, and what Diagnex does about each finding. The figures come from the papers' abstracts, found through PubMed. Full details are in the [references](#24-references).

### What is known about symptom checkers

| Study | Material | Main findings |
|---|---|---|
| Semigran et al., 2015 [[1]](#24-references) | 23 tools, 45 patient vignettes | Right diagnosis listed first in 34% of evaluations. Suitable triage advice in 57%: 80% for emergencies, 33% for self-care. |
| Chambers et al., 2019 [[2]](#24-references) | Systematic review, 27 studies | Evidence on patient safety was weak. Diagnostic accuracy was generally low. |
| Schmieding et al., 2022 [[3]](#24-references) | 22 tools, the same 45 vignettes | Median triage accuracy 55.8%, close to 59.1% in 2015. The newer tools missed more than 40% of emergencies. |
| Wallace et al., 2022 [[4]](#24-references) | Systematic review, 10 studies | The first diagnosis was right in 19 to 37.9%. Triage accuracy ranged from 48.8 to 90.1%. |
| Fraser et al., 2022 [[5]](#24-references) | One tool, 40 emergency department patients | At least two of three physicians judged 14% of its triage advice (5 of 37) unsafe and too risky. |

Two conclusions matter most here. Naming the right condition is harder than judging urgency, and the most serious error is a missed emergency.

### From findings to design

| Finding | Decision in Diagnex |
|---|---|
| Diagnoses are often wrong [[1]](#24-references) [[4]](#24-references) | Urgency is the headline. Conditions come second, with the reasons for and against each. |
| Newer tools miss emergencies [[3]](#24-references) | Danger signs are 41 separate rules that run first. No score can outweigh them. |
| Evidence on safety is weak [[2]](#24-references) | No accuracy is claimed. The code, the rules and their sources are open to inspection. |
| Early warning scores use vital signs to find patients at risk [[6]](#24-references) | Temperature, pulse and oxygen use published single-reading limits. |
| Simple negation rules work well on clinical text [[7]](#24-references) | "No fever" is recognised with regular expressions of limited reach, not a language model. |
| People read words such as "likely" very differently [[8]](#24-references) [[9]](#24-references) | Results describe fit with a typical pattern, not a probability, and always list the signs behind it. |
| Health apps commonly share user data [[10]](#24-references) [[11]](#24-references) | There is no server to share with. A check sends nothing. |
| Health anxiety goes along with searching for health information online [[12]](#24-references) | Calm wording, no list of rare diseases, and advice to ask a doctor when worried. |

These papers did not study Diagnex. They explain its design, but they are not evidence that it works.

## 4. Features

| Feature | What it does |
|---|---|
| **Plain English input** | Understands 116 symptoms and everyday words for them, including what you do *not* have: "throbbing headache, no fever". It shows what it understood, and you can correct it. |
| **Body map** | A slide of its own, on the front page and in the check. Tap an area of a front or back view to see its symptoms. The chips and a search do the same job. |
| **Instant danger warnings** | Appear while you type, with your country's emergency number or a crisis helpline. No animation delays them. |
| **Readings** | Temperature in °C or °F, resting pulse and oxygen level, coloured by published limits. |
| **Follow-up questions** | Up to six, danger signs first. Each answer can change the result. |
| **Explained results** | Every condition lists the signs you have, the typical ones you did not mention, and the ones you denied. |
| **Charts** | How closely each condition fits, which parts of the body your symptoms belong to, and the urgency level. |
| **PDF report** | One click, made on the device, for you or your doctor. |
| **Find Care** | Hospitals, clinics, doctors and pharmacies on a map with matching cards. |
| **History** | Saved checks on a timeline. Compare any two, and see temperature, pulse and oxygen over time. |
| **Emergency card** | Blood type, allergies, medicines and a contact, to share, save as a picture or print. |
| **Guide** | A small assistant that explains the app and passes symptoms to the check. It follows fixed rules and is not an AI. |
| **Cards you can turn** | Grab a card with the mouse, or swipe it sideways, and it rotates in 3D. The sample card and the emergency card also turn with the arrow keys. |
| **Works offline** | Everything except Find Care, including the PDF. |

<img src="assets/screenshots/phones.webp" alt="Four phone screens: a danger warning while typing, an emergency result with a call button, a calmer result, and the guide" width="900">

<img src="assets/screenshots/front-body.webp" alt="The second slide of the front page: a body map with the tummy selected and two symptoms chosen" width="900">

## 5. Conditions by body system

Diagnex compares symptoms with 62 conditions. The tables below come from [`conditions.ts`](src/engine/conditions.ts) and show up to five of the strongest signs for each. "Usual care" is what the condition normally calls for. A danger rule can always ask for more.

Heart attack, stroke, meningitis, sepsis, a blood clot in the lungs and other emergencies are not in this list on purpose. They are handled by the [danger rules](#9-danger-rules), which do not wait for a match.

### 5.1 Nose, throat, ears and lungs

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Common cold** | runny or blocked nose, sore throat, sneezing, cough | At home | [NHS](https://www.nhs.uk/conditions/common-cold/) |
| **Flu** | high temperature, aching muscles, tiredness, headache, cough | At home | [NHS](https://www.nhs.uk/conditions/flu/) |
| **COVID-19** | loss of smell or taste, high temperature, cough, tiredness, aching muscles | At home | [NHS](https://www.nhs.uk/conditions/covid-19/) |
| **Hay fever** | sneezing, itchy, watering eyes, runny or blocked nose | At home | [NHS](https://www.nhs.uk/conditions/hay-fever/) |
| **Sinusitis** | pain or pressure in the cheeks or forehead, runny or blocked nose, headache, loss of smell or taste | At home | [NHS](https://www.nhs.uk/conditions/sinusitis-sinus-infection/) |
| **Tonsillitis** | sore throat, white spots at the back of the throat, high temperature, swollen glands | See a doctor soon | [NHS](https://www.nhs.uk/conditions/tonsillitis/) |
| **A sore throat by itself** | sore throat | At home | [NHS](https://www.nhs.uk/symptoms/sore-throat/) |
| **A cough by itself** | cough | At home | [NHS](https://www.nhs.uk/symptoms/cough/) |
| **Ear infection** | earache, dulled hearing, or fluid from the ear | At home | [NHS](https://www.nhs.uk/conditions/ear-infections/) |
| **Chest infection** | cough, coughing up phlegm, high temperature, shortness of breath | See a doctor soon | [NHS](https://www.nhs.uk/conditions/chest-infection/) |
| **Pneumonia** | cough, shortness of breath, high temperature, chest pain, pain that is worse when breathing in | Seek care today | [NHS](https://www.nhs.uk/conditions/pneumonia/) |
| **Asthma** | wheezing, shortness of breath, cough | See a doctor soon | [NHS](https://www.nhs.uk/conditions/asthma/) |
| **COPD** | shortness of breath, coughing up phlegm, cough | See a doctor soon | [NHS](https://www.nhs.uk/conditions/chronic-obstructive-pulmonary-disease-copd/) |
| **Tuberculosis (TB)** | cough, night sweats, weight loss without trying, coughing up blood | See a doctor soon | [NHS](https://www.nhs.uk/conditions/tuberculosis-tb/) |

### 5.2 Heart and circulation

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Angina** | chest pain, brought on by activity and eased by rest | Seek care today | [NHS](https://www.nhs.uk/conditions/angina/) |
| **Blood clot in the leg (DVT)** | pain and swelling in one leg, hot, painful, swollen skin | Seek care today | [NHS](https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/) |
| **Iron deficiency anaemia** | tiredness, pale skin, shortness of breath, heavy periods | See a doctor soon | [NHS](https://www.nhs.uk/conditions/iron-deficiency-anaemia/) |

### 5.3 Head and nerves

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Tension headache** | headache, pressure on both sides of the head | At home | [NHS](https://www.nhs.uk/conditions/tension-headaches/) |
| **Migraine** | headache, throbbing pain on one side of the head, feeling sick, light hurts the eyes, zigzag lines or flashing lights | See a doctor soon | [NHS](https://www.nhs.uk/conditions/migraine/) |
| **Cluster headache** | severe pain around one eye, headache, itchy, watering eyes, red or sticky eyes | See a doctor soon | [NHS](https://www.nhs.uk/conditions/cluster-headaches/) |
| **Vertigo** | dizziness or the room spinning | See a doctor soon | [NHS](https://www.nhs.uk/conditions/vertigo/) |
| **Carpal tunnel syndrome** | tingling or numb fingers, weak thumb or grip | At home | [NHS](https://www.nhs.uk/conditions/carpal-tunnel-syndrome/) |
| **Sciatica** | pain shooting down one leg | At home | [NHS](https://www.nhs.uk/conditions/sciatica/) |

### 5.4 Mind and sleep

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Depression** | low mood or loss of interest, tiredness, trouble sleeping | See a doctor soon | [NHS](https://www.nhs.uk/mental-health/conditions/depression-in-adults/symptoms/) |
| **Generalised anxiety** | worry that is hard to control, trouble sleeping | See a doctor soon | [NHS](https://www.nhs.uk/mental-health/conditions/generalised-anxiety-disorder-gad/) |
| **Panic attack** | sudden attacks of fear, racing or fluttering heart, sudden sweating | See a doctor soon | [NHS](https://www.nhs.uk/mental-health/conditions/panic-disorder/) |
| **Insomnia** | trouble sleeping, tiredness | At home | [NHS](https://www.nhs.uk/conditions/insomnia/) |

### 5.5 Stomach, bowels and liver

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Stomach bug or food poisoning** | diarrhoea, being sick | At home | [NHS](https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/) |
| **Heartburn and acid reflux** | burning feeling rising in the chest, worse after eating | At home | [NHS](https://www.nhs.uk/conditions/heartburn-and-acid-reflux/) |
| **Irritable bowel syndrome (IBS)** | tummy pain, bloating, diarrhoea, constipation | See a doctor soon | [NHS](https://www.nhs.uk/conditions/irritable-bowel-syndrome-ibs/symptoms/) |
| **Constipation** | constipation | At home | [NHS](https://www.nhs.uk/conditions/constipation/) |
| **Piles (haemorrhoids)** | itchy bottom, or lumps around it, blood in poo | At home | [NHS](https://www.nhs.uk/conditions/piles-haemorrhoids/) |
| **Gallstones** | pain in the upper right of the tummy, tummy pain | See a doctor soon | [NHS](https://www.nhs.uk/conditions/gallstones/) |
| **Appendicitis** | pain moving to the lower right of the tummy, tummy pain, loss of appetite | Seek care today | [NHS](https://www.nhs.uk/conditions/appendicitis/) |
| **Hepatitis** | yellow skin or eyes, dark, strong pee | Seek care today | [NHS](https://www.nhs.uk/conditions/hepatitis/) |

### 5.6 Kidneys, bladder and periods

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Urinary tract infection (UTI)** | pain or burning when peeing, peeing more often, dark, strong pee | See a doctor soon | [NHS](https://www.nhs.uk/conditions/urinary-tract-infections-utis/) |
| **Kidney infection** | pain in the side or back under the ribs, high temperature, shivering or chills, pain or burning when peeing | Seek care today | [NHS](https://www.nhs.uk/conditions/kidney-infection/) |
| **Kidney stones** | pain in the side or back under the ribs, blood in pee | Seek care today | [NHS](https://www.nhs.uk/conditions/kidney-stones/) |
| **Period pain** | cramps around a period, tummy pain | At home | [NHS](https://www.nhs.uk/symptoms/period-pain/) |
| **Endometriosis** | cramps around a period, heavy periods | See a doctor soon | [NHS](https://www.nhs.uk/conditions/endometriosis/) |
| **Menopause or perimenopause** | hot flushes, periods changed or stopped | See a doctor soon | [NHS](https://www.nhs.uk/conditions/menopause-and-perimenopause/symptoms/) |

### 5.7 Hormones, fluids and heat

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Diabetes** | unusual thirst, peeing more often, tiredness, weight loss without trying | See a doctor soon | [NHS](https://www.nhs.uk/conditions/type-2-diabetes/symptoms/) |
| **Underactive thyroid** | tiredness, weight gain, feeling the cold | See a doctor soon | [NHS](https://www.nhs.uk/conditions/underactive-thyroid-hypothyroidism/) |
| **Overactive thyroid** | weight loss without trying, feeling the heat, racing or fluttering heart, trembling hands | See a doctor soon | [NHS](https://www.nhs.uk/conditions/overactive-thyroid-hyperthyroidism/symptoms/) |
| **Dehydration** | unusual thirst, dark, strong pee | At home | [NHS](https://www.nhs.uk/conditions/dehydration/) |
| **Heat exhaustion** | got very hot, or exercised in heat, dizziness or the room spinning, headache, feeling sick, sudden sweating | At home | [NHS](https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/) |

### 5.8 Infections with fever or rash

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Malaria** | travel to a tropical area, high temperature, shivering or chills | Seek care today | [NHS](https://www.nhs.uk/conditions/malaria/) |
| **Dengue** | travel to a tropical area, high temperature, headache, aching muscles, painful joints | Seek care today | [NHS](https://www.nhs.uk/conditions/dengue/) |
| **Typhoid fever** | travel to a tropical area, high temperature, tummy pain, constipation | Seek care today | [NHS](https://www.nhs.uk/conditions/typhoid-fever/) |
| **Measles** | rash, high temperature, red or sticky eyes, runny or blocked nose, cough | Seek care today | [NHS](https://www.nhs.uk/conditions/measles/) |
| **Chickenpox** | blisters, rash, itching | See a doctor soon | [NHS](https://www.nhs.uk/conditions/chickenpox/) |
| **Shingles** | painful rash on one side of the body, rash, blisters | Seek care today | [NHS](https://www.nhs.uk/conditions/shingles/) |

### 5.9 Skin and eyes

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Atopic eczema** | itching, dry, cracked skin | See a doctor soon | [NHS](https://www.nhs.uk/conditions/atopic-eczema/) |
| **Contact dermatitis** | started after touching something, itching, blisters, dry, cracked skin | At home | [NHS](https://www.nhs.uk/conditions/contact-dermatitis/symptoms/) |
| **Psoriasis** | raised patches with scales, dry, cracked skin | See a doctor soon | [NHS](https://www.nhs.uk/conditions/psoriasis/) |
| **Hives** | raised, itchy welts, itching | At home | [NHS](https://www.nhs.uk/conditions/hives/) |
| **Scabies** | itching that is worse at night, itching, rash | See a doctor soon | [NHS](https://www.nhs.uk/conditions/scabies/) |
| **Cellulitis** | hot, painful, swollen skin | Seek care today | [NHS](https://www.nhs.uk/conditions/cellulitis/) |
| **Conjunctivitis** | red or sticky eyes, itchy, watering eyes | At home | [NHS](https://www.nhs.uk/conditions/conjunctivitis/) |

### 5.10 Back, joints and muscles

| Condition | Main signs it looks for | Usual care | Source |
|---|---|---|---|
| **Back pain** | back pain | At home | [NHS](https://www.nhs.uk/conditions/back-pain/) |
| **Gout** | sudden severe pain in one joint, often the big toe, hot, swollen joint, painful joints | See a doctor soon | [NHS](https://www.nhs.uk/conditions/gout/) |
| **Osteoarthritis** | painful joints, stiff joints | See a doctor soon | [NHS](https://www.nhs.uk/conditions/osteoarthritis/symptoms/) |

## 6. Readings

Readings are optional. They count as facts: a thermometer beats "I feel hot", in both directions.

| Reading | Accepted | Usual range | Seek care today | Emergency |
|---|---|---|---|---|
| **Temperature** | 30 to 43 °C, or 86 to 109 °F | 36.1 to 37.9 °C | 39.1 °C or more | 35 °C or less |
| **Resting pulse** | 20 to 250 per minute | 51 to 90 | 111 to 130 | 40 or less, 131 or more |
| **Oxygen level** | 50 to 100% | 96% or more | 92 to 94% | 91% or less |

Values between these are shown as "slightly outside". A temperature of 38 °C or more counts as the symptom "high temperature". The limits follow the Royal College of Physicians' [National Early Warning Score 2](https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/).

## 7. How the engine works

```mermaid
flowchart TD
  T["Your words"] --> S["Symptoms, each yes or no"]
  B["Chips, body map, questions"] --> S
  V["Temperature, pulse, oxygen"] --> S
  S --> R{"41 danger rules"}
  V --> R
  R -- "emergency" --> E["Get Emergency Help Now"]
  R -- "today" --> D["Seek Care Today"]
  R -- "none" --> C["Compare with 62 conditions"]
  C --> D
  C --> A["See a Doctor Soon"]
  C --> H["Monitor at Home"]
  S -- "no symptoms" --> U["Not Enough Information"]
```

**1. Reading.** Each symptom has a set of everyday phrases. "No fever or cough" marks both as absent. "But", a full stop or a comma ends the reach of a "no". If a text says both yes and no, yes wins, because missing a symptom is worse.

```mermaid
flowchart LR
  A["Throbbing headache and<br>I feel sick. No fever."] --> B["Split where a no loses its reach:<br>full stop, comma, but, and"]
  B --> C["Find phrases for<br>116 symptoms"]
  C --> D{"A no before it,<br>at most 7 words away?"}
  D -- "yes" --> E["Absent:<br>high temperature"]
  D -- "no" --> F["Present: headache,<br>throbbing pain, feeling sick"]
```

The approach follows the idea of NegEx, a published algorithm of regular expressions with limited reach. In clinical notes it reached a specificity of 94.5% and a sensitivity of 77.8% [[7]](#24-references). Those figures belong to NegEx and hospital text, not to Diagnex.

**2. Danger rules.** All 41 are checked before anything else. If one fires, it sets the level.

**3. Matching.** Each condition has signs with a strength, and some signs it cannot do without.

| Step | Rule |
|---|---|
| Must have | At least one sign from each required group, or the condition is not considered |
| Adds | The strength of every sign you have |
| Subtracts | 0.8 of the strength of every typical sign you said no to |
| Also subtracts | 0.6 for each of your symptoms the condition does not explain |
| **Fits well** | At least 80% of the typical pattern, enough evidence, and at most one unexplained symptom |
| **Fits in part** | At least 40% of the typical pattern |
| Shown | At most five, and only those reasonably close to the best |

**4. Level.** Without a danger rule, the level comes from the best match and any others that fit well. Symptoms that last longer than three weeks, or weight loss without trying, are never "monitor at home". Symptoms that match nothing lead to "see a doctor soon", not to reassurance.

**5. Your own rating.** A pain level of 8 or more, or "severe", can raise the advice by one step, up to "seek care today". It never lowers it. This is done in [`adapter.ts`](src/adapter.ts), outside the engine.

<img src="assets/screenshots/questions.webp" alt="A few questions first: danger signs of a headache with Yes, No and Not sure" width="900">

**6. Questions.** Danger signs related to what you mentioned come first. The rest are the signs that best separate the likely conditions.

If the engine ever fails, the page says that it has no answer. It never falls back to a reassuring level.

> How strongly a sign counts is a judgement made for this project. It is not a published figure, and no accuracy is claimed.

<img src="assets/screenshots/result.webp" alt="A result: See a Doctor Soon, with readings and charts" width="900">

## 8. Formal model

This is the matching step written out. It follows [`index.ts`](src/engine/index.ts).

Let $`w_c(s) \in \{1, 2, 3\}`$ be the strength of sign $`s`$ for condition $`c`$. Let $`P`$ be the symptoms a person has and $`D`$ the ones they said no to. Signs with strength 2 or 3 are called typical.

```math
S(c) = \sum_{s \in P} w_c(s) \;-\; 0.8 \sum_{\substack{s \in D \\ w_c(s) \ge 2}} w_c(s)
\qquad
T(c) = \sum_{w_c(s) \ge 2} w_c(s)
\qquad
r(c) = \frac{S(c)}{T(c)}
```

$`S`$ is the evidence, $`T`$ the whole typical pattern, and $`r`$ the share of that pattern which was described. With $`U(c)`$ as the number of symptoms the condition does not explain (a general symptom that a more specific one already implies is not counted), conditions are ordered by

```math
F(c) = S(c) - 0.6 \, U(c)
```

| Decision | Condition |
|---|---|
| Considered | Every required group has a sign in $`P`$, and age and sex fit |
| Shown | $`S(c) \ge 2.5`$ and $`r(c) \ge 0.4`$, and $`F(c)`$ is at least 45% of the best one, at most five |
| Fits well | $`r(c) \ge 0.8`$, at least 5 points of positive evidence, and $`U(c) \le 1`$ |
| Fits in part | Shown, but not "fits well" |

**Worked example.** "Throbbing headache and I feel sick. No fever.", then yes to "Do bright lights bother you?" and no to a sudden, extreme headache. For migraine, headache and throbbing pain count 3 each, feeling sick and light hurting the eyes 2 each. The typical pattern adds up to 12. So

```math
S = 10, \quad T = 12, \quad r = \tfrac{10}{12} \approx 0.83, \quad U = 0
```

which is "fits well". High temperature is not a sign of migraine, so denying it changes nothing. No danger rule fires, and the result is "See a Doctor Soon".

**The level.** Danger rules decide first. Without one, the level is the most urgent usual care among the best match and all conditions that fit well. If nothing matches, it is "soon". Symptoms that last longer than three weeks, or weight loss without trying, turn "at home" into "soon". A person's own rating $`q`$ (pain of 8 or more, or "severe") is applied last:

```math
\text{level} = \max\bigl(\ell,\; \min(\ell + [q],\; \text{today})\bigr)
```

It can only stay the same or rise, and never passes "today" by itself. A level of "not enough information" stays as it is.

**Why these numbers?** The strengths and thresholds were set by hand so that every condition can be reached and comes first when its main signs are present. They were not learned from patient data, and they are the weakest part of the model.

## 9. Danger rules

19 rules lead to "Get Emergency Help Now" and 22 to "Seek Care Today". This is the text people see.

### Emergency

| Danger sign | Source |
|---|---|
| Chest pain with sweating, sickness, faintness or breathlessness, or pain that spreads or feels like squeezing, can be a heart attack. | [NHS](https://www.nhs.uk/symptoms/chest-pain/) |
| A dropped face, weakness on one side, slurred speech or sudden loss of vision can be a stroke, even if it has stopped. | [NHS](https://www.nhs.uk/conditions/stroke/symptoms/) |
| Severe difficulty breathing needs help now. | [NHS](https://www.nhs.uk/symptoms/shortness-of-breath/) |
| Blue, grey or very pale lips or skin mean the body may be short of oxygen. | [NHS](https://www.nhs.uk/conditions/sepsis/) |
| Swelling of the lips, tongue or throat, or a rash with trouble breathing, can be a severe allergic reaction. | [NHS](https://www.nhs.uk/conditions/anaphylaxis/) |
| A rash that does not fade under a glass, or a stiff neck with a high temperature or headache, can be meningitis or sepsis. | [NHS](https://www.nhs.uk/conditions/meningitis/) |
| New confusion or being very hard to wake needs help now. | [NHS](https://www.nhs.uk/conditions/sepsis/) |
| A fit needs emergency care, unless it is known epilepsy with a care plan. | [NHS](https://www.nhs.uk/symptoms/headaches/) |
| A sudden, extremely painful headache, or a headache with loss of vision or after a head injury, must be checked at once. | [NHS](https://www.nhs.uk/symptoms/headaches/) |
| Sudden breathlessness with a swollen, painful leg, fainting or a racing heart can be a blood clot in the lungs. | [NHS](https://www.nhs.uk/conditions/pulmonary-embolism/) |
| Numbness around the genitals, loss of bladder or bowel control, or weakness in both legs can mean pressure on the nerves of the spine. | [NHS](https://www.nhs.uk/conditions/back-pain/) |
| Vomiting blood, or black and sticky poo, can mean bleeding inside. | [NHS](https://www.nhs.uk/symptoms/stomach-ache/) |
| Sudden, severe tummy pain needs emergency care. | [NHS](https://www.nhs.uk/symptoms/stomach-ache/) |
| Tummy pain or bleeding with faintness or shoulder pain in pregnancy can be an ectopic pregnancy. | [NHS](https://www.nhs.uk/conditions/ectopic-pregnancy/symptoms/) |
| A very high temperature, confusion, or fast breathing after heat can be heatstroke. | [NHS](https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/) |
| A racing or fluttering heart with chest pain, breathlessness or faintness needs emergency care. | [NHS](https://www.nhs.uk/symptoms/heart-palpitations/) |
| An oxygen level of 91% or less is dangerously low. If the reading looks wrong, warm your finger and measure again. | [NEWS2](https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/) |
| A resting pulse of 131 or more, or 40 or less, needs an urgent check. | [NEWS2](https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/) |
| A body temperature of 35°C or less is hypothermia, or a sign of severe infection. | [NEWS2](https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/) |

### Today

<details>
<summary>Show the 22 rules for the same day</summary>

| Danger sign | Source |
|---|---|
| New chest pain should be checked today, even when it is mild. If it does not go away, call an ambulance. | [NHS](https://www.nhs.uk/symptoms/chest-pain/) |
| Coughing up blood needs an urgent check. | [NHS](https://www.nhs.uk/symptoms/cough/) |
| Being more short of breath than usual needs a check today. | [NHS](https://www.nhs.uk/symptoms/shortness-of-breath/) |
| Pain and swelling in one leg can be a blood clot. | [NHS](https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/) |
| A headache with vomiting or eye problems needs a check today. | [NHS](https://www.nhs.uk/symptoms/headaches/) |
| Sudden changes in vision need a check today. If sight is suddenly lost, call an ambulance. | [NHS](https://www.nhs.uk/conditions/stroke/symptoms/) |
| Fainting without a clear reason needs a check. | [NHS](https://www.nhs.uk/symptoms/heart-palpitations/) |
| Tummy pain that moves to the lower right can be appendicitis. It gets worse quickly. | [NHS](https://www.nhs.uk/conditions/appendicitis/) |
| Bloody diarrhoea, or blood in poo with tummy pain, needs a check today. | [NHS](https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/) |
| If you cannot keep fluids down, you can become seriously dehydrated. | [NHS](https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/) |
| Vomiting for more than 2 days, or diarrhoea for more than 7, needs a check. | [NHS](https://www.nhs.uk/symptoms/diarrhoea-and-vomiting/) |
| Yellow skin or eyes needs a check today. | [NHS](https://www.nhs.uk/conditions/hepatitis/) |
| Pain under the ribs at the side or back with a high temperature or shivering can be a kidney infection. | [NHS](https://www.nhs.uk/conditions/kidney-infection/) |
| Not being able to pee needs a check today. | [NHS](https://www.nhs.uk/conditions/kidney-infection/) |
| In pregnancy, tummy pain, bleeding, a high temperature or a urine infection should be checked today. | [NHS](https://www.nhs.uk/symptoms/stomach-ache/) |
| A high temperature after travel to a tropical area must be tested for malaria the same day. | [NHS](https://www.nhs.uk/conditions/malaria/) |
| A high temperature that lasts more than 3 days, or is very high, needs advice. | [NHS](https://www.nhs.uk/symptoms/fever-in-adults/) |
| Red eyes with changes in vision or strong sensitivity to light need a check today. | [NHS](https://www.nhs.uk/conditions/conjunctivitis/) |
| Skin that is hot, painful and swollen can be a spreading infection. | [NHS](https://www.nhs.uk/conditions/cellulitis/) |
| A painful rash on one side can be shingles. Medicine helps most in the first 3 days. | [NHS](https://www.nhs.uk/conditions/shingles/) |
| An oxygen level of 92 to 94% is lower than expected. Ask for advice today, unless a doctor has set you a lower target. | [NEWS2](https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/) |
| A resting pulse of 111 to 130 is fast. Rest for 10 minutes and measure again. If it stays fast, get advice today. | [NEWS2](https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/) |

</details>

### Thoughts of suicide or self-harm

These open their own page: a crisis helpline and the emergency number, without charts or condition names. Helplines are built in for India, the United Kingdom and the United States. Everybody else gets a link to [findahelpline.com](https://findahelpline.com).

<img src="assets/screenshots/danger.webp" alt="A danger warning under the header, shown while chest pain and sweating are typed" width="900">

## 10. Evaluation

### What has been measured

These figures describe the engine itself. Run `npm run stats` to reproduce them.

| Measure | Value |
|---|---|
| Knowledge base | 116 symptoms with 335 word patterns, 62 conditions, 353 links between them |
| Signs per condition | 5.7 on average, from 1 to 12 |
| Danger rules | 41, from 25 different source pages |
| Coverage | Conditions use 95 of the symptoms, danger rules 58, and either of them 115. The remaining one, thoughts of self-harm, has its own path. |
| One symptom alone | 16 lead to an emergency, 12 to "today", 69 to "soon", 18 to "at home", 1 to "not enough information" |
| Every pair of symptoms (6,670) | 1,758 emergency, 1,113 today, 2,557 soon, 1,242 at home |
| Time for one check | About 0.2 ms (median, on a desktop computer) |
| Main script | About 224 KB compressed. Charts, map and PDF load later. |

The single-symptom row shows the bias on purpose: 97 of 116 symptoms lead to a professional. Studies found the same caution in other symptom checkers [[1]](#24-references) [[2]](#24-references). Its price is that some people are sent to a doctor who did not need one.

### What must always hold

The tests check these properties over many inputs, not just examples:

| Property | How it is checked |
|---|---|
| More symptoms never mean less urgency | 20,000 random people |
| Every condition can be reached, and comes first when all its main signs are present | All 62 conditions |
| A pain or severity rating never lowers a level | Every symptom with 12 combinations of ratings |
| Limits sit exactly where the source puts them | Values on both sides of each limit |
| A broken engine never produces a level | Deliberate failures |
| "Fits well" always has a longer bar than "fits in part" | All 62 conditions |
| Every rule and condition agrees with its source page | `npm run sources` downloads the pages and compares |

### What has not been measured

**Diagnostic and triage accuracy are unknown.** Nobody has tested Diagnex on patients or on independent vignettes. The tests show that it does what it was designed to do, not that the design is right.

| Threat to validity | Consequence |
|---|---|
| Strengths were set by one developer | They may not reflect how often signs occur |
| No clinician has reviewed the rules | A source may have been read too narrowly or too broadly |
| Phrases were written, not collected | Real people will use words it does not know |
| The early warning score was built for adults in hospital | At home, single readings can be less reliable |

**A sensible next step** would be the set of 45 vignettes used in two of the studies above [[1]](#24-references) [[3]](#24-references). Diagnex could then be compared with published results. Somebody who did not write the rules should enter them.

## 11. PDF report

<img src="assets/screenshots/report.webp" alt="The first two pages of a sample report" width="900">

The report is drawn in the browser with jsPDF, using the app's own fonts. A short check fills three pages.

| Part | Contents |
|---|---|
| **Header** | Date and time, urgency level with its reason, emergency number when it matters |
| **Patient** | Name, age, sex at birth, blood type, allergies, medicines, long-term conditions, emergency contact |
| **Symptoms** | Present, denied, how long, pain, and the person's own words |
| **Readings** | Values and how they compare with the usual range |
| **Charts** | Urgency level, and symptoms by part of the body |
| **Conditions** | How well each fits, and why |
| **For the visit** | What to do, danger signs to watch for, questions to ask the doctor |
| **Sources** | Every page the result relies on, and the disclaimer |

Text the fonts cannot draw, such as a name in Hindi, is drawn by the browser and placed in the report as a picture.

## 12. Find Care

<img src="assets/screenshots/care.webp" alt="Find Care: a map of Pune with pins, and cards with distance, opening hours and directions. The places are examples." width="900">

*The places in this picture are examples.*

1. Press "Use my location", or type a place.
2. Diagnex looks within 5 km, then 15, then 40, until it finds enough.
3. Pins and cards match: choose one and the other is highlighted.
4. Cards show distance, phone number, opening hours and directions when OpenStreetMap has them.

Nothing is sent until you press a button, and the page lists what goes where:

| Service | Receives | When |
|---|---|---|
| `overpass-api.de`, then `overpass.private.coffee` if it does not answer | Your position, rounded to about 1 km | You search |
| `nominatim.openstreetmap.org` | The place you typed | You press Search |
| `tile.openstreetmap.org` | Which map area is shown | A result is shown |

These are free public services with fair-use policies for [maps](https://operations.osmfoundation.org/policies/tiles/) and [searches](https://operations.osmfoundation.org/policies/nominatim/). They can be busy or refuse a request, and the page then says so. If you run your own copy with many visitors, use your own provider.

## 13. Architecture

### Modules

```mermaid
flowchart LR
  subgraph Browser
    P["Pages"] --> X["session.tsx<br>the current check"]
    X --> A["adapter.ts<br>levels, bars, radar"]
    A --> E["engine/<br>reading, rules, matching"]
    G["guide.ts"] --> E
    P -. "when needed" .-> CH["Charts"]
    P -. "when needed" .-> PDF["PDF report"]
    P -. "when needed" .-> M["Map"]
    P --> ST["store.ts<br>localStorage"]
    SW["sw.js<br>offline copy"]
  end
  P -- "only in Find Care" --> OSM["OpenStreetMap services"]
```

### System context

```mermaid
flowchart TB
  U(["Person"]) --> D["Diagnex<br>in the browser"]
  CF["Cloudflare Pages<br>static files only"] -- "first visit and updates" --> D
  D <--> LS[("localStorage<br>profile, saved checks")]
  D <--> CA[("Offline copy<br>of the app")]
  D -- "place name" --> NO["Nominatim"]
  D -- "position, rounded to 1 km" --> OV["Overpass"]
  D -- "map area" --> TI["OpenStreetMap tiles"]
  D -- "PDF, picture, text" --> DR(["Doctor or family"])
```

The three OpenStreetMap services are contacted only in Find Care. The person decides whether anything is shared.

### One check, step by step

```mermaid
sequenceDiagram
  actor P as Person
  participant H as Check page
  participant S as session.tsx
  participant A as adapter.ts
  participant E as engine
  P->>H: types or taps
  H->>S: change
  S->>E: read(text)
  E-->>S: symptoms, yes and no
  S->>A: check(answers, readings, person, ratings)
  A->>E: assess()
  E-->>A: level, rules, matches
  A-->>S: view, or an error without a level
  alt emergency
    S-->>H: warning at once
  else otherwise
    P->>H: Analyze Symptoms
    H->>E: questions()
    E-->>H: up to six, danger signs first
    P->>H: answers
  end
  H->>P: Results
```

This runs again on every key press. It takes a fraction of a millisecond, so a warning does not wait for a button.

### States of a check

```mermaid
stateDiagram-v2
  [*] --> Entering
  Entering --> Warning: danger rule fires
  Warning --> Entering: symptom removed
  Warning --> Results: Show what to do
  Entering --> Problem: age or reading missing or wrong
  Problem --> Entering: corrected
  Entering --> Questions: Analyze Symptoms
  Questions --> Results: See My Results
  Entering --> Results: nothing left to ask
  Results --> Results: follow-up answered
  Results --> Saved: person saves it
  Results --> Entering: Start New Analysis
  Saved --> [*]
```

### Stored data

```mermaid
erDiagram
  PROFILE {
    string name
    string age
    string sex
    string country
    string bloodType
    string conditions
    string medicines
    string allergies
    string contact
  }
  SAVED_CHECK {
    string id
    string at
    string level
    list symptoms
    list matches
    string summary
  }
  READINGS {
    number temperature
    number pulse
    number oxygen
  }
  DRAFT {
    string text
    map answers
    string days
    number pain
    string severity
  }
  PERSON {
    string age
    string sex
  }
  SAVED_CHECK ||--o| READINGS : has
  SAVED_CHECK ||--o| DRAFT : "can be reopened from"
  SAVED_CHECK ||--o| PERSON : "was made for"
```

There are two keys in `localStorage`: `diagnex.profile` and `diagnex.history`. Data from the first version (`diagnex_profile`, `diagnex_history`) is still read.

### Offline use and updates

```mermaid
sequenceDiagram
  participant B as Browser
  participant W as sw.js
  participant N as Cloudflare Pages
  B->>N: first visit
  N-->>B: page and scripts
  B->>W: install
  W->>N: fetch every file of this version
  alt every answer is what it should be
    W->>W: keep the copy, remove older ones
  else a page came back instead of a script
    W->>W: give up, try again next visit
  end
  Note over B,W: later
  B->>W: open the app
  W->>N: ask for the newest page
  alt online
    N-->>B: newest page
  else offline
    W-->>B: saved page and files
  end
```

### From change to live site

```mermaid
flowchart LR
  G["Push to main"] --> CI["GitHub Actions"]
  CI --> T1["Install and audit"] --> T2["Unit tests"] --> T3["Browser tests"]
  G --> CP["Cloudflare Pages"] --> BU["Type check and build"] --> LI["diagnex.pages.dev"]
```

Tests and deployment start at the same time. A failing test does not stop a deployment, so run `npm test` before you push.

### Design notes

- **The engine knows nothing about the screen.** It takes answers, readings and a person, and returns a result. The tests run it without a browser.
- **The current check lives in memory.** It is gone when the tab closes, unless you save it.
- **Charts, map and PDF code** load the first time they are needed. The main script is about 220 KB compressed.
- **If a chart or the map fails**, only that part is replaced. The advice stays on the page.

## 14. Tech stack and versions

**In the app**

| Technology | Version | Used for |
|---|---|---|
| [React](https://react.dev) | 19.3.1 | Interface |
| [React Router](https://v5.reactrouter.com) | 5.3.4 | Page addresses |
| [Ionic React](https://ionicframework.com) | 8.8.4 | Page changes, slider and other controls |
| [Ionicons](https://ionic.io/ionicons) | 8.0.13 | Icons |
| [Chart.js](https://www.chartjs.org) | 4.5.1 | Bars, radar and gauge |
| [react-chartjs-2](https://react-chartjs-2.js.org) | 5.3.1 | Chart.js in React |
| [jsPDF](https://github.com/parallax/jsPDF) | 4.2.1 | PDF report |
| [Leaflet](https://leafletjs.com) | 1.9.4 | Map |
| [Cormorant Garamond](https://fontsource.org/fonts/cormorant-garamond), [Plus Jakarta Sans](https://fontsource.org/fonts/plus-jakarta-sans), [JetBrains Mono](https://fontsource.org/fonts/jetbrains-mono) | 6.0.0 | Bundled fonts, from Fontsource |

**To build and test it**

| Technology | Version | Used for |
|---|---|---|
| [TypeScript](https://www.typescriptlang.org) | 7.1.2 | Types, in strict mode |
| [Vite](https://vite.dev) | 8.4.6 | Development server and builds |
| [Playwright](https://playwright.dev) | 1.66.1 | Browser tests |
| [axe-core](https://github.com/dequelabs/axe-core) | 4.14.1 | Accessibility tests |
| [Node.js](https://nodejs.org) | 22.23 or later, 24 in CI | Builds, scripts and unit tests |
| [GitHub Actions](https://github.com/features/actions) | | Runs every test on each push to `main` |
| [Cloudflare Pages](https://pages.cloudflare.com) | | Hosts the static files |

Every dependency is pinned to an exact version. The medical engine uses none of them: it is plain TypeScript.

| Colour | Value | Use |
|---|---|---|
| Coral | `#E85A5A` | Header, main buttons, logo |
| Blush | `#FFF5F7` | Background |
| Petal | `#FADADD` | Pills and soft areas |
| Green, amber, orange, red | `#10B981` `#F59E0B` `#F97316` `#EF4444` | At home, doctor soon, today, emergency |

## 15. Getting started

You need [Node.js](https://nodejs.org) 22.23 or later. CI uses version 24.

```bash
git clone https://github.com/obstinix/diagnex.git
cd diagnex
npm ci
npm run dev
```

Vite prints the local address, usually `http://localhost:5173`. There are no environment variables or keys.

| Command | Does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Checks types and writes the site to `dist/` |
| `npm run preview` | Serves that build locally, with offline support |
| `npm test` | Runs unit and browser tests |
| `npm run sources` | Downloads every source page and reports signs it does not mention |
| `npm run stats` | Measures the engine and prints the figures in this README |
| `npm run icons` | Redraws the logo files and icons |

Before the first `npm test`, install the test browser:

```bash
npx playwright install chromium
```

**To deploy**, serve `dist/` from the root of a domain. On Cloudflare Pages the build command is `npm run build` and the output folder is `dist`. The addresses in [`public/_redirects`](public/_redirects) must all lead to the start page.

## 16. Project structure

```text
diagnex/
├── src/
│   ├── engine/              Medical logic, without any interface
│   │   ├── symptoms.ts      116 symptoms, everyday words and questions
│   │   ├── rules.ts         41 danger rules with sources
│   │   ├── conditions.ts    62 conditions with signs and sources
│   │   └── index.ts         Reading, matching, levels and questions
│   ├── adapter.ts           Turns engine results into levels, bars and charts
│   ├── session.tsx          The check in progress
│   ├── store.ts             Saved profile and history, also from older versions
│   ├── guide.ts             Topics and danger handling of the guide
│   ├── care.ts              OpenStreetMap searches
│   ├── summary.ts           Plain text summary for copy and share
│   ├── motion.ts            Turning cards and the reduced-motion check
│   ├── sw.js                Offline copy
│   ├── pages/               Landing, Home, Results, History, DoctorFinder, Profile, About
│   ├── components/          Body map, chips, charts, map, guide, emergency card and more
│   ├── report/              PDF report and its fonts
│   └── theme/               Colours, layout and motion
├── tests/                   Unit tests: engine, adapter, guide, README
├── e2e/                     Browser tests
├── scripts/                 Source checker, statistics, icons, PDF fonts
├── public/                  Icons, manifest, 404 page, 4K recording
└── assets/                  Logo and README pictures
```

## 17. Using the app

### A check

1. Open **Check**. Tap symptoms, switch to the **Body map** slide and point to them, or write a sentence. The front page has the same body map, and takes your choices along. "You have" and "You do not have" show what was understood. Tap an entry to correct it.
2. Enter your age. Sex at birth, duration, pain and readings are optional, and make the result more useful.
3. Press **Analyze Symptoms** and answer the questions. "Not sure" is a fine answer.
4. Read the level first, then the reasons.

<img src="assets/screenshots/home.webp" alt="The check with its body map slide: the chest is selected and its symptoms are listed" width="900">

### Saving and comparing

The **+** button on Results saves, copies or shares a check. Nothing is saved unless you ask. In **History**, tick "Compare" on two checks to see which symptoms are new, gone or still there. Up to 50 checks are kept.

<img src="assets/screenshots/history.webp" alt="History: a timeline of three checks, a comparison of two, and readings over time" width="900">

### Emergency card

Fill in **Profile**, and the card is ready to share, save as a picture or print.

<img src="assets/screenshots/profile.webp" alt="Profile with an emergency card showing blood type, allergies, medicines and a contact" width="900">

*All people in these pictures are invented.*

## 18. Privacy

- During a check, nothing you enter is sent anywhere.
- Your profile and the checks you save stay in this browser's `localStorage`. They are not encrypted, so anyone who can use this browser can read them.
- "Erase everything" in Profile deletes all of it.
- Only [Find Care](#12-find-care) talks to other services. Like any website, those services and the web host can see your internet address.
- There are no cookies, analytics, ads or fonts loaded from elsewhere.

## 19. Tests and accessibility

`npm test` covers:

- **Engine:** phrases, negation, every condition, the limits of every reading, and 20,000 random people. For them, more symptoms must never mean less urgency.
- **Honesty:** pain never lowers a level, a broken engine never gives one, bars agree with their words, and the numbers on the landing page and in this README are true.
- **Browser:** the whole flow, danger warnings, helplines, damaged and old saved data, offline use, the PDF, the map, and keyboard-only use.
- **Accessibility:** axe finds no violation on the tested screens, and nothing is wider than the screen from 320 to 1280 px.

Diagnex also supports reduced motion and Windows high-contrast mode. It has not yet been tested with a real screen reader.

## 20. Limits

- English only, for people aged 12 and over.
- It covers common conditions and some dangerous ones. If something is missing from the list, that means nothing.
- It can misread a sentence. Check what it understood.
- It does not examine you, and it does not use your medical history in its reasoning. Medicines, allergies and long-term conditions appear only in the report and on the emergency card.
- Emergency numbers are built in for India, the United Kingdom, the United States and the European Union. Elsewhere it says "your local emergency number".
- OpenStreetMap is kept by volunteers. Phone numbers and opening hours can be missing or out of date.

## 21. Contributing

Bug reports and pull requests are welcome.

- **A wrong or worrying result?** [Open an issue](https://github.com/obstinix/diagnex/issues/new) with the words you typed and what you expected. Please leave out personal details.
- **Changing medical content?** Link the source, follow its wording, add a test, and run `npm run sources`.
- **Never weaken a danger rule** without a source that supports it.
- Run `npm test` before you open a pull request.

## 22. License

[Eclipse Public License 2.0](LICENSE).

Medical content follows pages of [nhs.uk](https://www.nhs.uk/conditions/), published under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The bundled fonts use the SIL Open Font License.

## 23. Medical disclaimer

Diagnex gives general information only. It is not a medical device, it has not been clinically validated, and it does not diagnose. Neither the NHS nor the Royal College of Physicians has reviewed it. Do not delay getting help because of something you read here. If you are worried, ask a doctor, whatever the app says. In an emergency, call your local emergency number.

## 24. References

Studies were found through [PubMed](https://pubmed.ncbi.nlm.nih.gov/). The figures quoted above come from their abstracts.

1. Semigran HL, Linder JA, Gidengil C, Mehrotra A. Evaluation of symptom checkers for self diagnosis and triage: audit study. *BMJ*. 2015;351:h3480. [doi:10.1136/bmj.h3480](https://doi.org/10.1136/bmj.h3480)
2. Chambers D, Cantrell AJ, Johnson M, et al. Digital and online symptom checkers and health assessment/triage services for urgent health problems: systematic review. *BMJ Open*. 2019;9(8):e027743. [doi:10.1136/bmjopen-2018-027743](https://doi.org/10.1136/bmjopen-2018-027743)
3. Schmieding ML, Kopka M, Schmidt K, et al. Triage accuracy of symptom checker apps: 5-year follow-up evaluation. *J Med Internet Res*. 2022;24(5):e31810. [doi:10.2196/31810](https://doi.org/10.2196/31810)
4. Wallace W, Chan C, Chidambaram S, et al. The diagnostic and triage accuracy of digital and online symptom checker tools: a systematic review. *NPJ Digit Med*. 2022;5(1):118. [doi:10.1038/s41746-022-00667-w](https://doi.org/10.1038/s41746-022-00667-w)
5. Fraser HSF, Cohan G, Koehler C, et al. Evaluation of diagnostic and triage accuracy and usability of a symptom checker in an emergency department: observational study. *JMIR Mhealth Uhealth*. 2022;10(9):e38364. [doi:10.2196/38364](https://doi.org/10.2196/38364)
6. Smith GB, Prytherch DR, Meredith P, Schmidt PE, Featherstone PI. The ability of the National Early Warning Score (NEWS) to discriminate patients at risk of early cardiac arrest, unanticipated intensive care unit admission, and death. *Resuscitation*. 2013;84(4):465-70. [doi:10.1016/j.resuscitation.2012.12.016](https://doi.org/10.1016/j.resuscitation.2012.12.016)
7. Chapman WW, Bridewell W, Hanbury P, Cooper GF, Buchanan BG. A simple algorithm for identifying negated findings and diseases in discharge summaries. *J Biomed Inform*. 2001;34(5):301-10. [doi:10.1006/jbin.2001.1029](https://doi.org/10.1006/jbin.2001.1029)
8. Wiles MD, Duffy A, Neill K. The numerical translation of verbal probability expressions by patients and clinicians in the context of peri-operative risk communication. *Anaesthesia*. 2020;75 Suppl 1:e39-e45. [doi:10.1111/anae.14871](https://doi.org/10.1111/anae.14871)
9. Shou Y, Lee LH, Yeo JE, Smithson M. Communicating certainty via verbal probability phrases: comparing health contexts with no context. *BMC Prim Care*. 2025;26(1):14. [doi:10.1186/s12875-024-02687-9](https://doi.org/10.1186/s12875-024-02687-9)
10. Grundy Q, Chiu K, Held F, et al. Data sharing practices of medicines related apps and the mobile ecosystem: traffic, content, and network analysis. *BMJ*. 2019;364:l920. [doi:10.1136/bmj.l920](https://doi.org/10.1136/bmj.l920)
11. Tangari G, Ikram M, Ijaz K, Kaafar MA, Berkovsky S. Mobile health and privacy: cross sectional study. *BMJ*. 2021;373:n1248. [doi:10.1136/bmj.n1248](https://doi.org/10.1136/bmj.n1248)
12. McMullan RD, Berle D, Arnáez S, Starcevic V. The relationships between health anxiety, online health information seeking, and cyberchondria: systematic review and meta-analysis. *J Affect Disord*. 2019;245:270-278. [doi:10.1016/j.jad.2018.11.037](https://doi.org/10.1016/j.jad.2018.11.037)

**Medical sources.** [NHS Health A to Z](https://www.nhs.uk/conditions/), and the Royal College of Physicians' [National Early Warning Score 2](https://www.rcp.ac.uk/improving-care/resources/national-early-warning-score-news-2/). Each rule and condition above links to its own page.
