// import React from 'react'
// import ReactDOM from 'react-dom/client'
// import App from './App.jsx'
// import './index.css'

// eslint-disable-next-line no-unused-vars
import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')).render(
  <Suspense>
    <BrowserRouter basename='/VoteChain-Admin'>
      <App />
    </BrowserRouter>
  </Suspense>,
)
