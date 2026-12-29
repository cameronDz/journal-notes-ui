/* global setInterval */
import React, { useEffect } from "react";
import { Provider } from "react-redux";
import { HashRouter } from "react-router-dom";
import { StyledEngineProvider, ThemeProvider } from "@mui/material/styles";
import { configureStore } from "./state/store";
import {
  authApiBaseUrl,
  authApiEndpointLiveness,
  baseApiUrl,
  baseApiLiveness,
} from "./libs/apiConfig";
import { theme } from "./libs/theme";
import AppContainer from "./sections/appContainer";

const FOUR_MINUTES = 240_000;

const App = () => {
  useEffect(() => {
    const livenessCheck = () => {
      window.fetch(`${authApiBaseUrl}/${authApiEndpointLiveness}`, {
        method: "POST",
      });
      window.fetch(`${baseApiUrl}/${baseApiLiveness}`, {
        method: "GET",
      });
    };
    livenessCheck();
    setInterval(livenessCheck, FOUR_MINUTES);
  }, []);
  return (
    <Provider store={configureStore()}>
      <HashRouter>
        <StyledEngineProvider injectFirst>
          <ThemeProvider theme={theme}>
            <AppContainer />
          </ThemeProvider>
        </StyledEngineProvider>
      </HashRouter>
    </Provider>
  );
};

export default App;
