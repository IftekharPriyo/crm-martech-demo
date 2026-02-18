import * as React from "react";
import { AppProviders } from "../AppProviders";
import CampaignsPage from "../campaigns/CampaignsPage";

export default function CampaignsIsland() {
  return (
    <AppProviders>
      <CampaignsPage />
    </AppProviders>
  );
}
