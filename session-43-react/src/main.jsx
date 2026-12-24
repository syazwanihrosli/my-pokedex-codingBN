import { createRoot } from "react-dom/client";
import Root from "./App.js";

createRoot(document.querySelector("#root")).render(<Root />);

if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}


// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import App from './App.jsx'
// import "./index.css";


// createRoot(document.getElementById('root')).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// )
