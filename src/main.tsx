import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import './styles/lobby.css';
import './styles/landscape.css';
import './styles/board3d.css';
import './styles/card-fx.css';
import './styles/character.css';
import './styles/vfx.css';
import './styles/match.css';
import { App } from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
