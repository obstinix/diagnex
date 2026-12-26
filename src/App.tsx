import { Redirect, Route } from 'react-router-dom';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { medkitOutline, pulseOutline, timeOutline, locationOutline, personOutline } from 'ionicons/icons';
import Home from './pages/Home';
import Results from './pages/Results';
import History from './pages/History';
import DoctorFinder from './pages/DoctorFinder';
import Profile from './pages/Profile';
import Landing from './pages/Landing';
import ChatBot from './components/ChatBot';
import About from './pages/About';
import { SessionProvider } from './session';

import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import './theme/variables.css';
import './theme/app.css';
import './theme/screens.css';
import './theme/motion.css';

// One look on every device, as in the original on the web.
setupIonicReact({ mode: 'md' });

const App: React.FC = () => (
  <IonApp>
    <SessionProvider>
    <IonReactRouter>
      <IonTabs>
        <IonRouterOutlet>
          <Route exact path="/"><Landing /></Route>
          <Route exact path="/home"><Home /></Route>
          <Route exact path="/results"><Results /></Route>
          <Route exact path="/history"><History /></Route>
          <Route exact path="/doctors"><DoctorFinder /></Route>
          <Route exact path="/profile"><Profile /></Route>
          <Route exact path="/about"><About /></Route>
          <Route><Redirect to="/" /></Route>
        </IonRouterOutlet>
        <nav slot="bottom" aria-label="Main"><IonTabBar>
          <IonTabButton tab="home" href="/home">
            <IonIcon aria-hidden="true" icon={medkitOutline} />
            <IonLabel>Home</IonLabel>
          </IonTabButton>
          <IonTabButton tab="results" href="/results">
            <IonIcon aria-hidden="true" icon={pulseOutline} />
            <IonLabel>Results</IonLabel>
          </IonTabButton>
          <IonTabButton tab="history" href="/history">
            <IonIcon aria-hidden="true" icon={timeOutline} />
            <IonLabel>History</IonLabel>
          </IonTabButton>
          <IonTabButton tab="doctors" href="/doctors">
            <IonIcon aria-hidden="true" icon={locationOutline} />
            <IonLabel>Find Care</IonLabel>
          </IonTabButton>
          <IonTabButton tab="profile" href="/profile">
            <IonIcon aria-hidden="true" icon={personOutline} />
            <IonLabel>Profile</IonLabel>
          </IonTabButton>
        </IonTabBar></nav>
      </IonTabs>
      <ChatBot />
    </IonReactRouter>
    </SessionProvider>
  </IonApp>
);

export default App;
