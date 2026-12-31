import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { createHashRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { StyledEngineProvider, ThemeProvider } from "@mui/material/styles";
import { EditorProvider } from "./state/editor/editorContext";
import { NotesProvider } from "./state/notes/notesContext";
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

// The editor's useBlocker needs a data router.
const createRouter = () =>
  createHashRouter([{ path: "*", element: <AppContainer /> }]);

const App = () => {
  const [router] = useState(createRouter);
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
    const timer = setInterval(livenessCheck, FOUR_MINUTES);
    return () => clearInterval(timer);
  }, []);
  return (
    <Provider store={configureStore()}>
      <NotesProvider>
        <EditorProvider>
          <StyledEngineProvider injectFirst>
            <ThemeProvider theme={theme}>
              <RouterProvider router={router} />
            </ThemeProvider>
          </StyledEngineProvider>
        </EditorProvider>
      </NotesProvider>
    </Provider>
  );
};

export default App;
