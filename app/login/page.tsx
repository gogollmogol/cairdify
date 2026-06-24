"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isLogin) {
        // Логіка ВХОДУ
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        // Якщо успішно, перекидаємо на головну
        router.push("/dashboard");
      } else {
        // Логіка РЕЄСТРАЦІЇ
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;

        alert("Успішна реєстрація! Тепер ви можете увійти.");
        setIsLogin(true); // Перемикаємо на форму входу
      }
    } catch (err: any) {
      setError(err.message || "Сталася помилка");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Верхня панель (Header) у стилі Google */}
      <header className="bg-white border-b border-gray-300 p-4 flex items-center">
        <div className="text-xl font-medium text-gray-700 tracking-wide">
          Cairdify
        </div>
      </header>

      {/* Центральна частина з формою */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white p-8 border border-gray-300 rounded shadow-sm w-full max-w-md">
          <h1 className="text-2xl font-normal text-gray-800 text-center mb-6">
            {isLogin ? "Вхід" : "Створити акаунт"}
          </h1>

          <form onSubmit={handleAuth} className="space-y-5">
            {/* Повідомлення про помилку */}
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded text-sm border border-red-200">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-black"
                placeholder="Enter email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Пароль
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-black"
                placeholder="Enter password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1a73e8] hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors disabled:opacity-50"
            >
              {loading
                ? "Зачекайте..."
                : isLogin
                  ? "Увійти"
                  : "Зареєструватися"}
            </button>
          </form>

          {/* Перемикач Вхід/Реєстрація */}
          <div className="mt-6 text-center text-sm text-gray-600">
            {isLogin ? "Немає акаунту? " : "Вже є акаунт? "}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-[#1a73e8] hover:underline font-medium focus:outline-none"
            >
              {isLogin ? "Створити акаунт" : "Увійти"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
