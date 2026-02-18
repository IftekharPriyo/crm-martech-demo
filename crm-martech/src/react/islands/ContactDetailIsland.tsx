import * as React from "react";
import { AppProviders } from "../AppProviders";
import ContactDetailPage from "../contacts/ContactDetailPage";

export default function ContactDetailIsland({ id }: { id: string }) {
  return (
    <AppProviders>
      <ContactDetailPage id={id} />
    </AppProviders>
  );
}
