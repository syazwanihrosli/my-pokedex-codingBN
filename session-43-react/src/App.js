import React from "react";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import "./index.css";

export default function Root() {
  return React.createElement(BrowserRouter, null, React.createElement(App));
}