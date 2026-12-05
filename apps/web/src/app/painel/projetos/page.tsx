"use client";

import { ProjectManager } from "../../../components/projects/project-manager";
import { RequireRole } from "../../../lib/auth/require-role";

export default function WorkerProjectsRoute(): JSX.Element {
  return (
    <RequireRole role="WORKER" redirectTo="/login">
      <ProjectManager role="WORKER" />
    </RequireRole>
  );
}
