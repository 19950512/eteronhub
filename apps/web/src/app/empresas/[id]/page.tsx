import type { Metadata } from "next";
import { CompanyProfilePublic } from "../../../components/directory/profile-pages";

export const metadata: Metadata = { title: "Perfil da empresa" };

export default function Page(): JSX.Element {
  return <CompanyProfilePublic />;
}
