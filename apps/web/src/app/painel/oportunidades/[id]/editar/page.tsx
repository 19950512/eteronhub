"use client";

import { EditOpportunity } from "../../../../../components/opportunities/opportunity-manager";
import { RequireRole } from "../../../../../lib/auth/require-role";

export default function EditProfessionalOpportunityPage(): JSX.Element {
  return (
    <RequireRole role="WORKER" redirectTo="/login">
      <EditOpportunity role="WORKER" />
    </RequireRole>
  );
}
