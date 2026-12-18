"use client";

import { OpportunityManager } from "../../../components/opportunities/opportunity-manager";
import { RequireRole } from "../../../lib/auth/require-role";

export default function ProfessionalOpportunitiesPage(): JSX.Element {
  return (
    <RequireRole role="WORKER" redirectTo="/login">
      <OpportunityManager role="WORKER" />
    </RequireRole>
  );
}
