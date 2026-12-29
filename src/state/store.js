// createStore still works in Redux 5, but is marked deprecated in favour of
// Redux Toolkit's configureStore. Moving to Redux Toolkit is out of scope, so
// it is imported by its legacy name on purpose.
import { legacy_createStore as createStore, applyMiddleware } from "redux";
import { thunk } from "redux-thunk";
import rootReducer from "./rootReducer";

const configureStore = () => {
  return createStore(rootReducer, applyMiddleware(thunk));
};

export { configureStore };
