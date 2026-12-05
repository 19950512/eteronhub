"use client";

import { ProjectManager } from "../../../components/projects/project-manager";
import { RequireRole } from "../../../lib/auth/require-role";

export default function CompanyProjectsRoute(): JSX.Element {
  return (
    <RequireRole role="COMPANY" redirectTo="/login">
      <ProjectManager role="COMPANY" />
    </RequireRole>
  );
}
