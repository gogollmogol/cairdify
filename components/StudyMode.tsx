"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";

type Card = {
  id: number;
  card_type: "quiz" | "flashcard";
  question: string;
  options?: string[];
  answer: string;
};

interface StudyModeProps {
  deckId: number;
  eventDate?: string;
  onClose: () => void;
}

export default function StudyMode({
  deckId,
  eventDate,
  onClose,
}: StudyModeProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false); // Для флеш-карток
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({}); // Зберігаємо відповіді тестів
  const [isFinished, setIsFinished] = useState(false);

  // Завантажуємо картки з бази
  useEffect(() => {
    const fetchCards = async () => {
      const { data, error } = await supabase
        .from("cards")
        .select("*")
        .eq("deck_id", deckId)
        .order("id", { ascending: true });

      if (data) setCards(data as Card[]);
      setLoading(false);
    };
    fetchCards();
  }, [deckId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full text-gray-500">
        Завантаження карток...
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-4">
        <h2 className="text-xl">У цій темі ще немає карток!</h2>
        <button
          onClick={onClose}
          className="bg-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 text-black"
        >
          Повернутися до календаря
        </button>
      </div>
    );
  }

  // ==========================================
  // НОВА ФУНКЦІЯ: Завершення тесту і запис у базу
  // ==========================================
  const handleFinishTest = async () => {
    setIsFinished(true);

    // Визначення цільової дати: дата з календаря або поточна дата
    const targetDate = eventDate || new Date().toISOString().split("T")[0];

    // Запит поточного списку виконаних дат для цієї колоди
    const { data: deck } = await supabase
      .from("decks")
      .select("completed_dates")
      .eq("id", deckId)
      .single();

    if (deck) {
      const currentCompleted = deck.completed_dates || [];
      if (!currentCompleted.includes(targetDate)) {
        // Запобігання дублюванню записів
        await supabase
          .from("decks")
          .update({ completed_dates: [...currentCompleted, targetDate] }) // Записуємо targetDate
          .eq("id", deckId);
      }
    }
  };

  // --- ЛОГІКА ФІНАЛЬНОГО ЕКРАНУ ---
  if (isFinished) {
    const quizCards = cards.filter((c) => c.card_type === "quiz");
    const correctAnswersCount = quizCards.filter(
      (c) => userAnswers[c.id] === c.answer,
    ).length;

    return (
      <div className="max-w-2xl mx-auto mt-10 bg-white p-8 rounded-xl border border-gray-200 shadow-sm text-center">
        <CheckCircle2 size={64} className="mx-auto text-green-500 mb-4" />
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Тренування завершено!
        </h2>
        <p className="text-gray-600 mb-6">
          Ви переглянули всі картки цієї теми.
        </p>

        {quizCards.length > 0 && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-8">
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              Ваш результат у тестах:
            </h3>
            <div className="text-4xl font-black text-[#1a73e8]">
              {correctAnswersCount} / {quizCards.length}
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Флеш-картки не оцінюються балами
            </p>
          </div>
        )}

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => {
              setIsFinished(false);
              setCurrentIndex(0);
              setUserAnswers({});
            }}
            className="flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium rounded-lg transition"
          >
            <RotateCcw size={18} /> Спробувати ще раз
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-[#1a73e8] hover:bg-blue-700 text-white font-medium rounded-lg transition"
          >
            Повернутися в розклад
          </button>
        </div>
      </div>
    );
  }

  // --- ЛОГІКА ПОТОЧНОГО ПИТАННЯ ---
  const card = cards[currentIndex];
  const progress = ((currentIndex + 1) / cards.length) * 100;

  const handleNext = () => {
    setIsFlipped(false); // Скидаємо переворот картки
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleSelectOption = (option: string) => {
    setUserAnswers({ ...userAnswers, [card.id]: option });
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-full bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden relative">
      {/* Шапка: Прогрес і кнопка закрити */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex-1">
          <div className="flex justify-between text-sm font-medium text-gray-600 mb-1">
            <span>Прогрес</span>
            <span>
              {currentIndex + 1} з {cards.length}
            </span>
          </div>
          {/* Смуга прогресу */}
          <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
            <div
              className="bg-[#1a73e8] h-2 transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="ml-6 p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-full transition"
          title="Закрити"
        >
          <X size={24} />
        </button>
      </div>

      {/* Зона картки (Зі скролом, щоб довгі тексти не ламали дизайн) */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-gray-50/50 overflow-y-auto min-h-0">
        {card.card_type === "flashcard" ? (
          // === ДИЗАЙН ФЛЕШ-КАРТКИ З 3D АНІМАЦІЄЮ ===
          <div
            className="relative w-full max-w-lg h-80 cursor-pointer [perspective:1000px]"
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <div
              className={`w-full h-full duration-500 [transform-style:preserve-3d] ${isFlipped ? "[transform:rotateY(180deg)]" : ""}`}
            >
              {/* Лицьова сторона */}
              <div className="absolute w-full h-full [backface-visibility:hidden] flex items-center justify-center bg-white border-2 border-gray-200 rounded-2xl shadow-sm p-8 text-center hover:border-gray-300 transition">
                <div>
                  <span className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                    Флеш-картка • Питання
                  </span>
                  <h2 className="text-2xl font-medium text-gray-900">
                    {card.question}
                  </h2>
                  <span className="absolute bottom-4 left-0 right-0 text-sm text-gray-400">
                    Натисніть, щоб перевернути
                  </span>
                </div>
              </div>

              {/* Зворотна сторона */}
              <div className="absolute w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] flex items-center justify-center bg-[#f0fdf4] border-2 border-[#bbf7d0] rounded-2xl shadow-sm p-8 text-center">
                <div>
                  <span className="block text-xs font-bold text-green-600 uppercase tracking-widest mb-4">
                    Відповідь
                  </span>
                  <p className="text-2xl text-green-900 font-medium">
                    {card.answer}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          // === ДИЗАЙН ТЕСТОВОГО ПИТАННЯ ===
          <div className="w-full max-w-xl">
            <span className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 text-center">
              Тест
            </span>
            <h2 className="text-2xl font-medium text-gray-900 text-center mb-8">
              {card.question}
            </h2>

            <div className="flex flex-col gap-3">
              {card.options?.map((opt, i) => {
                const isSelected = userAnswers[card.id] === opt;
                return (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${
                      isSelected
                        ? "border-[#1a73e8] bg-blue-50 text-[#1a73e8]"
                        : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? "border-[#1a73e8]" : "border-gray-300"}`}
                      >
                        {isSelected && (
                          <div className="w-2.5 h-2.5 bg-[#1a73e8] rounded-full" />
                        )}
                      </div>
                      <span className="font-medium text-lg">{opt}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Нижня панель: Навігація */}
      <div className="p-4 border-t border-gray-200 bg-white flex justify-between items-center">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="flex items-center gap-1 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md disabled:opacity-30 disabled:cursor-not-allowed transition"
        >
          <ChevronLeft size={20} /> Попереднє
        </button>

        {currentIndex === cards.length - 1 ? (
          <button
            onClick={handleFinishTest} // ТУТ ТЕПЕР НОВА ФУНКЦІЯ
            className="flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md shadow-sm transition"
          >
            <CheckCircle2 size={20} /> Завершити тест
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="flex items-center gap-1 px-6 py-2 bg-[#1a73e8] hover:bg-blue-700 text-white font-medium rounded-md shadow-sm transition"
          >
            {card.card_type === "quiz" && !userAnswers[card.id]
              ? "Пропустити"
              : "Далі"}{" "}
            <ChevronRight size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
