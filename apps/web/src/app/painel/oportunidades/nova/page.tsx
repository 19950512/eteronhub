"use client";

import { NewOpportunity } from "../../../../components/opportunities/opportunity-manager";
import { RequireRole } from "../../../../lib/auth/require-role";

export default function NewProfessionalOpportunityPage(): JSX.Element {
  return (
    <RequireRole role="WORKER" redirectTo="/login">
      <NewOpportunity role="WORKER" />
    </RequireRole>
  );
}
