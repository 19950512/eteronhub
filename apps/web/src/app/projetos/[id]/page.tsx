import type { Metadata } from "next";
import { ProjectDetail } from "../../../components/directory/profile-pages";

export const metadata: Metadata = { title: "Projeto" };

export default function Page(): JSX.Element {
  return <ProjectDetail />;
}
