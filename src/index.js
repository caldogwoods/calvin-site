import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './theme.css';
import './tokens.css';
import './index.css';
import App from './App';
import { initDevPalette } from './components/PaletteSwitcher';
import reportWebVitals from './reportWebVitals';

// Development only: apply the palette picked with the palette picker or ?palette=
if (process.env.NODE_ENV === 'development') {
  initDevPalette();
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>,
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
