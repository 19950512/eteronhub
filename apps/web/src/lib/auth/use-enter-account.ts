"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { AccountRole, login } from "../api/auth";
import { useAuth } from "./auth-context";

export const HOME_BY_ROLE: Record<AccountRole, string> = {
  COMPANY: "/empresa",
  WORKER: "/painel",
};

// why: quem acabou de se cadastrar vai direto para o painel; pedir a senha de novo
// na tela seguinte faz gente desistir. Se a entrada automática falhar, a conta já
// existe, então a pessoa cai no login com o aviso de cadastro concluído.
export function useEnterAfterSignup(): (
  role: AccountRole,
  credentials: { email: string; password: string },
) => Promise<void> {
  const auth = useAuth();
  const router = useRouter();
  const saveSession = auth.login;
  return useCallback(
    async (role, credentials) => {
      try {
        const result = await login({ role, ...credentials });
        if ("accessToken" in result) {
          saveSession(result.accessToken);
          router.push(HOME_BY_ROLE[role]);
          return;
        }
      } catch {
        router.push("/login?cadastro=concluido");
        return;
      }
      router.push("/login?cadastro=concluido");
    },
    [saveSession, router],
  );
}
