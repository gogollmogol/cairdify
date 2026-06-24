"use client";

import { useState } from "react";
import { X, Calendar as CalendarIcon, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  deck: { id: number; title: string } | null;
}

export default function ScheduleModal({
  isOpen,
  onClose,
  deck,
}: ScheduleModalProps) {
  // Режими: 'interval' (кожні X днів) або 'custom' (вибрати дати руками)
  const [mode, setMode] = useState<"interval" | "custom">("interval");

  // Стан для Інтервалу
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0],
  ); // Сьогодні
  const [intervalDays, setIntervalDays] = useState(3);
  const [repetitions, setRepetitions] = useState(5);

  // Стан для Кастомних дат
  const [customDates, setCustomDates] = useState<string[]>([]);
  const [newDate, setNewDate] = useState("");

  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen || !deck) return null;

  // Додавання однієї дати в список "Вручну"
  const handleAddCustomDate = () => {
    if (newDate && !customDates.includes(newDate)) {
      // Сортуємо дати по зростанню
      const updated = [...customDates, newDate].sort();
      setCustomDates(updated);
      setNewDate("");
    }
  };

  // Видалення дати зі списку
  const handleRemoveCustomDate = (dateToRemove: string) => {
    setCustomDates(customDates.filter((d) => d !== dateToRemove));
  };

  // ГОЛОВНА ФУНКЦІЯ: Збереження розкладу в БД
  const handleSaveSchedule = async () => {
    setIsSaving(true);
    let datesToSave: string[] = [];

    if (mode === "interval") {
      // Генеруємо масив дат автоматично
      let current = new Date(startDate);
      for (let i = 0; i < repetitions; i++) {
        datesToSave.push(current.toISOString().split("T")[0]);
        current.setDate(current.getDate() + intervalDays); // Додаємо дні
      }
    } else {
      // Беремо ті дати, що юзер наклікав
      datesToSave = customDates;
    }

    // Зберігаємо в Supabase (оновлюємо поле review_dates у конкретної колоди)
    const { error } = await supabase
      .from("decks")
      .update({ review_dates: datesToSave })
      .eq("id", deck.id);

    setIsSaving(false);

    if (error) {
      alert("Помилка збереження розкладу!");
      console.error(error);
    } else {
      alert("Розклад успішно збережено!");
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
        {/* Шапка */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-2">
            <CalendarIcon size={20} className="text-gray-600" />
            <h2 className="text-lg font-medium text-gray-800">
              Розклад: {deck.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-200 rounded text-gray-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          {/* Перемикач режимів */}
          <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
            <button
              onClick={() => setMode("interval")}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${mode === "interval" ? "bg-white shadow-sm text-black" : "text-gray-500 hover:text-gray-700"}`}
            >
              Інтервал
            </button>
            <button
              onClick={() => setMode("custom")}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${mode === "custom" ? "bg-white shadow-sm text-black" : "text-gray-500 hover:text-gray-700"}`}
            >
              Кастомні дати
            </button>
          </div>

          {/* КОНТЕНТ: Режим "Інтервал" */}
          {mode === "interval" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">
                  Почати з дати
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-md p-2 text-black outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm text-gray-600 mb-1">
                    Кожні (днів)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={intervalDays}
                    onChange={(e) => setIntervalDays(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-md p-2 text-black outline-none"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm text-gray-600 mb-1">
                    К-сть повторень
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={repetitions}
                    onChange={(e) => setRepetitions(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-md p-2 text-black outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* КОНТЕНТ: Режим "Кастомні дати" */}
          {mode === "custom" && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-md p-2 text-black outline-none"
                />
                <button
                  onClick={handleAddCustomDate}
                  className="bg-gray-100 hover:bg-gray-200 px-3 rounded-md border border-gray-300 text-gray-700 flex items-center justify-center"
                >
                  <Plus size={20} />
                </button>
              </div>

              {/* Список доданих дат */}
              <div className="max-h-40 overflow-y-auto space-y-2 border border-gray-100 p-2 rounded-md bg-gray-50">
                {customDates.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-2">
                    Дати не обрані
                  </p>
                )}
                {customDates.map((d, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center bg-white p-2 rounded border border-gray-200 shadow-sm text-sm text-gray-700"
                  >
                    <span>
                      Повторення {i + 1}:{" "}
                      <strong className="text-black">{d}</strong>
                    </span>
                    <button
                      onClick={() => handleRemoveCustomDate(d)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Кнопка збереження */}
          <button
            onClick={handleSaveSchedule}
            disabled={
              isSaving || (mode === "custom" && customDates.length === 0)
            }
            className="mt-6 w-full bg-[#1a73e8] hover:bg-blue-700 text-white font-medium py-2.5 rounded-md transition-colors disabled:opacity-50"
          >
            {isSaving ? "Збереження..." : "Зберегти розклад"}
          </button>
        </div>
      </div>
    </div>
  );
}
