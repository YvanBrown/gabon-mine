import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import "mapbox-gl/dist/mapbox-gl.css";

document.documentElement.classList.add('dark')

createRoot(document.getElementById("root")!).render(<App />);
