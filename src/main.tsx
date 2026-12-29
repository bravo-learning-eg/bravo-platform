import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from './instinct';
import { App } from './App';
import './style.css';
import { installCairo } from './fonts';

installCairo();

createRoot(document.getElementById('root')!).render(<FileRouter><App /></FileRouter>);
