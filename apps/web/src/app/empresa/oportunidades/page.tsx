"use client";

import { OpportunityManager } from "../../../components/opportunities/opportunity-manager";
import { RequireRole } from "../../../lib/auth/require-role";

export default function CompanyOpportunitiesPage(): JSX.Element {
  return (
    <RequireRole role="COMPANY" redirectTo="/login">
      <OpportunityManager role="COMPANY" />
    </RequireRole>
  );
}
