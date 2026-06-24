import Sidebar from "@/components/Sidebar";
import { Settings, UserCircle } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen w-full flex flex-col bg-white text-gray-900 font-sans overflow-hidden">
      {/* Верхня панель (Header) */}
      <header className="h-16 border-b border-gray-200 flex items-center justify-between px-6 shrink-0 bg-white z-10">
        <div className="text-2xl font-bold tracking-tight">Cairdify</div>

        {/* Іконки справа */}
        <div className="flex items-center gap-4 text-gray-500">
          <button className="hover:bg-gray-100 p-2 rounded-full transition-colors">
            <Settings size={24} />
          </button>
          <button className="hover:bg-gray-100 p-1 rounded-full transition-colors">
            <UserCircle
              size={32}
              className="text-gray-300 bg-gray-100 rounded-full"
            />
          </button>
        </div>
      </header>

      {/* Основна частина (Сайдбар + Контент) */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        {/* Тут буде рендеритись календар або тести (children) */}
        <main className="flex-1 bg-gray-50 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
