"use client";

import { EditOpportunity } from "../../../../../components/opportunities/opportunity-manager";
import { RequireRole } from "../../../../../lib/auth/require-role";

export default function EditCompanyOpportunityPage(): JSX.Element {
  return (
    <RequireRole role="COMPANY" redirectTo="/login">
      <EditOpportunity role="COMPANY" />
    </RequireRole>
  );
}
