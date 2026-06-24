"use client";

import { useState } from "react";
import { X, UploadCloud, Trash2, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase"; // Підключаємо БД сюди!

type Card = {
  id: number;
  type: "quiz" | "flashcard";
  question: string;
  options?: string[];
  answer: string;
};
type Subject = { id: number; title: string; color: string };

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  // Сайдбар просто чекає, коли ми йому передамо готові дані для оновлення UI
  onSubjectCreated: (newSubject: any) => void;
  onDeckCreated: (subjectId: number, newDeck: any) => void;
}

export default function CreateModal({
  isOpen,
  onClose,
  subjects,
  onSubjectCreated,
  onDeckCreated,
}: CreateModalProps) {
  const [activeTab, setActiveTab] = useState<"subject" | "material">("subject");
  const [subjectName, setSubjectName] = useState("");

  const [step, setStep] = useState<"input" | "loading" | "review" | "saving">(
    "input",
  );
  const [selectedSubject, setSelectedSubject] = useState("");
  const [topicName, setTopicName] = useState("");
  const [text, setText] = useState("");
  const [quizCount, setQuizCount] = useState(3);
  const [flashCount, setFlashCount] = useState(2);
  const [generatedCards, setGeneratedCards] = useState<Card[]>([]);

  if (!isOpen) return null;

  // 1. ЗБЕРЕЖЕННЯ ПРЕДМЕТУ В БД
  const handleCreateSubject = async () => {
    if (!subjectName.trim()) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const color = "#" + Math.floor(Math.random() * 16777215).toString(16);

    const { data, error } = await supabase
      .from("subjects")
      .insert([{ user_id: user.id, title: subjectName, color }])
      .select()
      .single();

    if (data) {
      onSubjectCreated(data); // Кажемо сайдбару оновитись
      setSubjectName("");
      onClose();
    }
  };

  // Фейкова генерація (потім підключимо Ollama)
  // Справжня генерація через Ollama API
  const handleGenerate = async () => {
    if (!topicName || !text || !selectedSubject)
      return alert("Заповніть всі поля (предмет, тема, текст)!");

    setStep("loading"); // Вмикаємо крутилку завантаження

    try {
      // Відправляємо текст на наш бекенд
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: text,
          quizCount: quizCount,
          flashCount: flashCount,
        }),
      });

      // ОНОВЛЕНИЙ БЛОК: Читаємо справжню помилку від сервера
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Помилка відповіді від сервера");
      }

      const data = await response.json();

      // ШІ повернув масив без ID, тому ми самі додамо їм тимчасові ID для рендерингу
      const cardsWithIds = data.cards.map((card: any, index: number) => ({
        ...card,
        id: index + 1,
      }));

      setGeneratedCards(cardsWithIds);
      setStep("review"); // Переходимо на екран перевірки карток
    } catch (error) {
      console.error(error);
      // Безпечно дістаємо текст помилки для TypeScript
      const errorMessage =
        error instanceof Error ? error.message : "Невідома помилка";

      alert(`Не вдалося згенерувати: ${errorMessage}`);
      setStep("input"); // Повертаємо назад до вводу
    }
  };

  // 2. ЗБЕРЕЖЕННЯ КОЛОДИ ТА КАРТОК В БД
  const handleSaveDeck = async () => {
    setStep("saving"); // Показуємо, що йде збереження

    const { data: deck, error: deckError } = await supabase
      .from("decks")
      .insert([{ subject_id: Number(selectedSubject), title: topicName }])
      .select()
      .single();

    if (deck) {
      const cardsToInsert = generatedCards.map((c) => ({
        deck_id: deck.id,
        card_type: c.type,
        question: c.question,
        answer: c.answer,
        options: c.options || null,
      }));

      await supabase.from("cards").insert(cardsToInsert);

      onDeckCreated(Number(selectedSubject), {
        id: deck.id,
        title: deck.title,
      });

      // Скидаємо все і закриваємо
      setStep("input");
      setTopicName("");
      setText("");
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        {/* Шапка */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab("subject")}
              className={`text-lg font-medium pb-1 ${activeTab === "subject" ? "text-black border-b-2 border-black" : "text-gray-400 hover:text-gray-600"}`}
            >
              Новий предмет
            </button>
            <button
              onClick={() => setActiveTab("material")}
              className={`text-lg font-medium pb-1 ${activeTab === "material" ? "text-black border-b-2 border-black" : "text-gray-400 hover:text-gray-600"}`}
            >
              Створення матеріалу
            </button>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Вкладка: Предмет */}
        {activeTab === "subject" && (
          <div className="p-6 flex flex-col gap-4">
            <label className="text-sm font-medium text-gray-700">
              Введіть назву предмету
            </label>
            <input
              type="text"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
              className="w-full bg-gray-200 p-3 rounded-md text-gray-800 outline-none focus:ring-2 focus:ring-gray-400"
            />
            <button
              onClick={handleCreateSubject}
              className="mt-2 w-full bg-[#A3A3A3] hover:bg-gray-500 text-white font-medium py-3 rounded-md transition-colors"
            >
              Додати
            </button>
          </div>
        )}

        {/* Вкладка: Матеріал */}
        {activeTab === "material" && (
          <div className="p-6 overflow-y-auto">
            {step === "input" && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-gray-700">
                    Виберіть предмет
                  </label>
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="border border-gray-300 rounded p-1.5 outline-none w-48 text-sm text-black"
                  >
                    <option value="" disabled>
                      Оберіть...
                    </option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">
                    Назва теми
                  </label>
                  <input
                    type="text"
                    value={topicName}
                    onChange={(e) => setTopicName(e.target.value)}
                    className="w-full bg-gray-200 p-2.5 rounded-md text-gray-800 outline-none"
                  />
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-sm text-gray-700 mb-1 block">
                      К-сть тестів
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={quizCount}
                      onChange={(e) => setQuizCount(Number(e.target.value))}
                      className="w-full bg-gray-200 p-2 rounded text-black outline-none"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-sm text-gray-700 mb-1 block">
                      К-сть карток
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={flashCount}
                      onChange={(e) => setFlashCount(Number(e.target.value))}
                      className="w-full bg-gray-200 p-2 rounded text-black outline-none"
                    />
                  </div>
                </div>
                <div className="mt-2 border-2 border-dashed border-gray-400 bg-gray-200 rounded-lg p-8 flex flex-col items-center justify-center text-center">
                  <UploadCloud size={40} className="text-gray-700 mb-2" />
                  <span className="text-sm text-gray-800 font-medium mb-4">
                    Вставте текст лекції або перетягніть файл
                  </span>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="w-full h-24 p-2 text-sm bg-white border border-gray-300 rounded outline-none text-black resize-none"
                    placeholder="Вставте ваш текст сюди..."
                  />
                </div>
                <button
                  onClick={handleGenerate}
                  className="mt-4 w-full bg-[#D4D4D4] hover:bg-gray-400 text-black font-semibold py-3 rounded-md transition-colors"
                >
                  Згенерувати
                </button>
              </div>
            )}

            {step === "loading" && (
              <div className="py-20 flex flex-col items-center justify-center text-gray-600">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mb-4"></div>
                <p>ШІ аналізує текст та генерує матеріали...</p>
              </div>
            )}

            {step === "saving" && (
              <div className="py-20 flex flex-col items-center justify-center text-gray-600">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-800 mb-4"></div>
                <p>Зберігаємо матеріали у базу даних...</p>
              </div>
            )}

            {step === "review" && (
              <div className="flex flex-col gap-4">
                <h3 className="font-medium text-gray-800">
                  Згенеровані тести та флеш-картки
                </h3>
                <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
                  {generatedCards.map((card, idx) => (
                    <div
                      key={card.id}
                      className="bg-[#E5E5E5] p-4 rounded-lg relative"
                    >
                      <button
                        onClick={() =>
                          setGeneratedCards(
                            generatedCards.filter((c) => c.id !== card.id),
                          )
                        }
                        className="absolute top-4 right-4 text-gray-600 hover:text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                      <h4 className="font-bold text-gray-900 mb-2">
                        {card.type === "quiz"
                          ? `Тест ${idx + 1}`
                          : "Питання на розгорнуту відповідь"}
                      </h4>
                      <p className="text-sm text-gray-800 mb-3">
                        {card.question}
                      </p>
                      {card.type === "quiz" && card.options && (
                        <div className="space-y-1">
                          {card.options.map((opt, i) => (
                            <div
                              key={i}
                              className="flex items-center gap-2 text-sm text-gray-700"
                            >
                              <input
                                type="radio"
                                checked={opt === card.answer}
                                readOnly
                                className="w-3 h-3"
                              />
                              <span
                                className={
                                  opt === card.answer ? "font-medium" : ""
                                }
                              >
                                {opt}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      {card.type === "flashcard" && (
                        <p className="text-sm text-green-700 bg-white/50 p-2 rounded mt-2">
                          Відповідь: {card.answer}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex flex-col gap-2 mt-4">
                  <button
                    onClick={handleSaveDeck}
                    className="w-full bg-[#A3A3A3] hover:bg-gray-500 text-white font-semibold py-3 rounded-md transition-colors"
                  >
                    Готово
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
