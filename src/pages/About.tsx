import { IonBackButton, IonButtons, IonContent, IonPage } from '@ionic/react';
import { SYMPTOM_IDS } from '../engine/index.ts';
import TopBar from '../components/TopBar';

export default function About() {
  return (
    <IonPage>
      <TopBar name="How it works" title="How It Works" start={<IonButtons slot="start"><IonBackButton defaultHref="/" /></IonButtons>} />
      <IonContent className="plain-content"><div className="wide about-page">
      <h1>How it works</h1>
      <p>Diagnex reads what you write and looks for {SYMPTOM_IDS.length} symptoms, including the ones you say you do not have. Then it does two separate things.</p>
      <h2>1. It checks for danger signs</h2>
      <p>A fixed list of rules looks for combinations that need help now or today, such as chest pain with sweating. The rules follow advice from the NHS and, for pulse, temperature and oxygen, the limits of the National Early Warning Score 2. They count more than anything else on the page.</p>
      <h2>2. It compares your symptoms with common conditions</h2>
      <p>A condition is shown only when its defining signs are present. "Fits well" means most of its typical signs are there and little is left unexplained. There are no percentages, because nobody could calculate them from a short list.</p>
      <h2>What it cannot do</h2>
      <ul><li>It is not a medical device and has not been tested on patients.</li><li>It does not examine you, and it does not know your history.</li><li>It covers common conditions and some dangerous ones. A missing condition means nothing.</li><li>It is made for people aged 12 and over.</li></ul>
      <h2>Your data</h2>
      <p>The check runs on your device. Nothing you type is sent anywhere, and nothing is kept unless you save it. The one exception is Find Care: it sends a rough location, or the place you type, to OpenStreetMap services, loads the map from them, and tells you before it does.</p>
      <h2>Sources</h2>
      <p>Symptoms and advice were compared with the pages of <a href="https://www.nhs.uk/conditions/">nhs.uk</a>, which are published under the Open Government Licence. The NHS has not reviewed Diagnex. Every result links to the pages it relies on.</p>
      </div></IonContent>
    </IonPage>
  );
}
