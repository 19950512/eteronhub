import type { Metadata } from "next";
import { ProfessionalProfile } from "../../../components/directory/profile-pages";

export const metadata: Metadata = { title: "Perfil profissional" };

export default function Page(): JSX.Element {
  return <ProfessionalProfile />;
}
