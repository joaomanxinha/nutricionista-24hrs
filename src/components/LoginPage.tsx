// src/components/LoginPage.tsx
import React from "react";
import AuthButtons from "./AuthButtons";

type Props = {
  onClose: () => void;
};

export default function LoginPage({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4">
      {/* backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      {/* modal */}
      <div className="relative bg-white dark:bg-gray-900 w-full max-w-md rounded-lg shadow-lg p-6 z-10">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-emerald-600">Entrar no Nutricionista 24hrs</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-md text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        <div className="mb-2">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Use sua conta Google ou email para acessar o aplicativo.
          </p>
        </div>

        <div className="mt-4">
          {/* Reutiliza seu AuthButtons (estilizado) */}
          <AuthButtons />
        </div>

        <div className="mt-4 text-xs text-gray-500">
          Ao entrar, seu perfil será salvo no banco e você poderá sincronizar métricas.
        </div>
      </div>
    </div>
  );
}
