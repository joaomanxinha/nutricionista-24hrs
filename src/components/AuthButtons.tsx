// src/components/AuthButtons.tsx
import React, { useState } from "react";
import useAuth from "../hooks/useAuth";
import { signInWithGoogle, signInWithEmail, signUpWithEmail, logout } from "../services/auth";

export default function AuthButtons(): JSX.Element {
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleGoogle = async () => {
    try {
      setBusy(true);
      await signInWithGoogle();
      setError(null);
    } catch (e: any) {
      setError(e?.message || "Erro ao entrar com Google");
    } finally { setBusy(false); }
  };

  const handleEmail = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setBusy(true);
      if (mode === "signIn") await signInWithEmail(email, password);
      else await signUpWithEmail(email, password);
      setError(null);
    } catch (e: any) {
      setError(e?.message || "Erro no login");
    } finally { setBusy(false); }
  };

  if (loading) return <div className="px-3">Carregando...</div>;

  if (user) {
    return (
      <div className="flex items-center gap-3">
        {user.photoURL ? (
          <img src={user.photoURL} alt="avatar" className="w-8 h-8 rounded-full" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-emerald-200 flex items-center justify-center text-emerald-700 font-semibold">
            {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="text-sm text-gray-700 dark:text-gray-200 mr-2">
          <div className="font-medium">{user.displayName || user.email}</div>
        </div>
        <button
          onClick={() => logout()}
          className="px-3 py-1 rounded-md bg-red-500 text-white text-sm hover:bg-red-600"
        >
          Sair
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xs">
      <div className="flex flex-col gap-2">
        <button
          onClick={handleGoogle}
          disabled={busy}
          className="w-full px-3 py-2 rounded-md bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-medium"
        >
          {busy ? "Aguarde..." : "Entrar com Google"}
        </button>

        <div className="border-t border-gray-200 dark:border-gray-700 my-2" />

        <form onSubmit={handleEmail} className="flex flex-col gap-2">
          <label className="text-sm text-gray-600 dark:text-gray-300">Email</label>
          <input
            className="px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
            placeholder="seu@email.com"
          />
          <label className="text-sm text-gray-600 dark:text-gray-300">Senha</label>
          <input
            className="px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
            placeholder="*****"
          />

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={busy}
              className="mt-1 px-3 py-2 rounded-md bg-emerald-500 hover:bg-emerald-600 text-white text-sm"
            >
              {mode === "signIn" ? (busy ? "Entrando..." : "Entrar") : (busy ? "Criando..." : "Criar conta")}
            </button>

            <button
              type="button"
              onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
              className="mt-1 px-2 py-2 rounded-md bg-gray-100 dark:bg-gray-700 text-sm"
            >
              {mode === "signIn" ? "Quero criar uma conta" : "Voltar ao login"}
            </button>
          </div>
        </form>

        {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
      </div>
    </div>
  );
}

