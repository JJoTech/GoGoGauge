import { registerRootComponent } from 'expo';

import App from './App';
import { registerOffline } from './src/offline';

registerRootComponent(App);
registerOffline();
