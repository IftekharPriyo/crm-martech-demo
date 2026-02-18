import * as React from "react";
import { AppProviders } from "../AppProviders";
import ContactsPage from "../contacts/ContactsPage";

export default function ContactsIsland() {
  return (
    <AppProviders>
      <ContactsPage />
    </AppProviders>
  );
}
