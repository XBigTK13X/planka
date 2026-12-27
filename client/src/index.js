/*!
 * Copyright (c) 2024 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

import React from 'react';
import ReactDOM from 'react-dom/client';

import store from './store'
import history from './history'
import Root from './components/common/Root'
import Config from './constants/Config'

import './i18n'

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(React.createElement(Root, { store, history }))

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${Config.BASE_PATH}/sw.js`, { scope: `${Config.BASE_PATH}/` })
      .catch(() => {})
  })
}
