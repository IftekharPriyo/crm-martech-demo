import * as React from "react";
import { AppProviders } from "../AppProviders";
import AttributionPage from "../attribution/AttributionPage";

export default function AttributionIsland() {
  return (
    <AppProviders>
      <AttributionPage />
    </AppProviders>
  );
}
