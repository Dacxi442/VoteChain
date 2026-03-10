/* eslint-disable react/display-name */
// eslint-disable-next-line no-unused-vars
import React, { Suspense } from "react";

const Loadable = (Component) => (props) =>
(
  <Suspense>
    <Component {...props} />
  </Suspense>
);

export default Loadable;
