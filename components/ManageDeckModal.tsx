"use client";

import { useState, useEffect } from "react";
import { X, Trash2, Edit2, Save, XCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Card = {
  id: number;
  card_type: "quiz" | "flashcard";
  question: string;
  options?: string[];
  answer: string;
};

interface ManageDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  deck: { id: number; title: string } | null;
}

export default function ManageDeckModal({
  isOpen,
  onClose,
  deck,
}: ManageDeckModalProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);

  // Стан для редагування
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQuestion, setEditQuestion] = useState("");
  const [editAnswer, setEditAnswer] = useState("");
  const [editOptions, setEditOptions] = useState(""); // Для тестів зберігатимемо через кому

  // Завантажуємо картки при відкритті
  useEffect(() => {
    if (!isOpen || !deck) return;
    const fetchCards = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("cards")
        .select("*")
        .eq("deck_id", deck.id)
        .order("id");
      if (data) setCards(data as Card[]);
      setLoading(false);
    };
    fetchCards();
  }, [isOpen, deck]);

  if (!isOpen || !deck) return null;

  // Видалення картки
  const handleDelete = async (id: number) => {
    if (!window.confirm("Видалити цю картку?")) return;
    const { error } = await supabase.from("cards").delete().eq("id", id);
    if (!error) {
      setCards(cards.filter((c) => c.id !== id));
    }
  };

  // Увімкнути режим редагування
  const startEditing = (card: Card) => {
    setEditingId(card.id);
    setEditQuestion(card.question);
    setEditAnswer(card.answer);
    setEditOptions(card.options ? card.options.join(", ") : "");
  };

  // Зберегти зміни
  const handleSave = async (id: number, type: string) => {
    const updatedOptions =
      type === "quiz" ? editOptions.split(",").map((s) => s.trim()) : null;

    const { error } = await supabase
      .from("cards")
      .update({
        question: editQuestion,
        answer: editAnswer,
        options: updatedOptions,
      })
      .eq("id", id);

    if (!error) {
      // Оновлюємо картинку локально
      setCards(
        cards.map((c) =>
          c.id === id
            ? {
                ...c,
                question: editQuestion,
                answer: editAnswer,
                options: updatedOptions || undefined,
              }
            : c,
        ),
      );
      setEditingId(null);
    } else {
      alert("Помилка збереження!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Шапка */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium text-gray-800">
            Управління картками: {deck.title}
          </h2>
          <button
            onClick={() => {
              setEditingId(null);
              onClose();
            }}
            className="p-1 hover:bg-gray-200 rounded text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Список карток */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <p className="text-center text-gray-500 py-10">Завантаження...</p>
          ) : cards.length === 0 ? (
            <p className="text-center text-gray-500 py-10">
              У цій темі ще немає карток.
            </p>
          ) : (
            cards.map((card, idx) => (
              <div
                key={card.id}
                className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm relative"
              >
                {/* РЕЖИМ РЕДАГУВАННЯ */}
                {editingId === card.id ? (
                  <div className="space-y-3">
                    <input
                      value={editQuestion}
                      onChange={(e) => setEditQuestion(e.target.value)}
                      className="w-full font-medium text-gray-900 border border-gray-300 p-2 rounded outline-none focus:border-blue-500"
                      placeholder="Питання"
                    />
                    <input
                      value={editAnswer}
                      onChange={(e) => setEditAnswer(e.target.value)}
                      className="w-full text-green-700 font-medium border border-gray-300 p-2 rounded outline-none focus:border-green-500"
                      placeholder="Правильна відповідь"
                    />
                    {card.card_type === "quiz" && (
                      <input
                        value={editOptions}
                        onChange={(e) => setEditOptions(e.target.value)}
                        className="w-full text-sm text-gray-600 border border-gray-300 p-2 rounded outline-none"
                        placeholder="Варіанти через кому (Варіант 1, Варіант 2...)"
                      />
                    )}
                    <div className="flex gap-2 justify-end mt-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded"
                      >
                        <XCircle size={16} /> Скасувати
                      </button>
                      <button
                        onClick={() => handleSave(card.id, card.card_type)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-white bg-green-600 hover:bg-green-700 rounded shadow-sm"
                      >
                        <Save size={16} /> Зберегти
                      </button>
                    </div>
                  </div>
                ) : (
                  // РЕЖИМ ЧИТАННЯ
                  <div className="pr-16">
                    <div className="absolute top-4 right-4 flex gap-1">
                      <button
                        onClick={() => startEditing(card)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                        title="Редагувати"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(card.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition"
                        title="Видалити"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <span className="text-xs font-bold text-gray-400 uppercase">
                      {card.card_type === "quiz" ? "Тест" : "Флеш-картка"} #
                      {idx + 1}
                    </span>
                    <h3 className="font-medium text-gray-900 mt-1 mb-2">
                      {card.question}
                    </h3>

                    {card.card_type === "quiz" && card.options && (
                      <ul className="text-sm text-gray-600 space-y-1 mb-2 list-disc pl-4">
                        {card.options.map((opt, i) => (
                          <li
                            key={i}
                            className={
                              opt === card.answer
                                ? "text-green-700 font-medium"
                                : ""
                            }
                          >
                            {opt}
                          </li>
                        ))}
                      </ul>
                    )}
                    {card.card_type === "flashcard" && (
                      <p className="text-sm text-green-700 bg-green-50 px-2 py-1 rounded inline-block">
                        Відповідь: {card.answer}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
