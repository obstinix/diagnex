import { Redirect, Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import Home from './pages/Home';
import Results from './pages/Results';
import History from './pages/History';
import DoctorFinder from './pages/DoctorFinder';
import Profile from './pages/Profile';
import Landing from './pages/Landing';
import Nav from './components/Nav';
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
import './theme/nav.css';

// One look on every device, as in the original on the web.
setupIonicReact({ mode: 'md' });

const App: React.FC = () => (
  <IonApp>
    <SessionProvider>
    <IonReactRouter>
      <Nav />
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
      <ChatBot />
    </IonReactRouter>
    </SessionProvider>
  </IonApp>
);

export default App;
