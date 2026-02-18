import * as React from "react";
import { AppProviders } from "../AppProviders";
import DealsPage from "../deals/DealsPage";

export default function DealsIsland() {
  return (
    <AppProviders>
      <DealsPage />
    </AppProviders>
  );
}
