"use client";

import { NewOpportunity } from "../../../../components/opportunities/opportunity-manager";
import { RequireRole } from "../../../../lib/auth/require-role";

export default function NewCompanyOpportunityPage(): JSX.Element {
  return (
    <RequireRole role="COMPANY" redirectTo="/login">
      <NewOpportunity role="COMPANY" />
    </RequireRole>
  );
}
