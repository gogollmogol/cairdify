"use client";

import { useState, useEffect } from "react";
// ДОДАНО: Edit2 і Trash2
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Edit2,
  Trash2,
} from "lucide-react";
import CreateModal from "./CreateModal";
import ScheduleModal from "./ScheduleModal";
import ManageDeckModal from "./ManageDeckModal"; // Нова модалка
import { supabase } from "@/lib/supabase";

type Deck = { id: number; title: string };
type Subject = { id: number; title: string; color: string; decks: Deck[] };

export default function Sidebar() {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [scheduleDeck, setScheduleDeck] = useState<{
    id: number;
    title: string;
  } | null>(null);
  // Стан для нової модалки управління
  const [manageDeck, setManageDeck] = useState<{
    id: number;
    title: string;
  } | null>(null);

  useEffect(() => {
    const fetchSubjects = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("subjects")
        .select("id, title, color, decks ( id, title )")
        .eq("user_id", user.id)
        .order("id", { ascending: true });
      if (data) setSubjects(data as Subject[]);
    };
    fetchSubjects();
  }, []);

  const handleSubjectCreated = (newSubject: any) =>
    setSubjects([...subjects, { ...newSubject, decks: [] }]);

  const handleDeckCreated = (subjectId: number, newDeck: any) => {
    setSubjects(
      subjects.map((sub) =>
        sub.id === subjectId ? { ...sub, decks: [...sub.decks, newDeck] } : sub,
      ),
    );
    setExpandedId(subjectId);
  };

  // ВИДАЛЕННЯ ПРЕДМЕТУ
  const handleDeleteSubject = async (
    e: React.MouseEvent,
    id: number,
    title: string,
  ) => {
    e.stopPropagation();
    if (
      !window.confirm(
        `Видалити предмет "${title}"? Всі його теми та картки будуть назавжди знищені!`,
      )
    )
      return;

    const { error } = await supabase.from("subjects").delete().eq("id", id);
    if (!error) {
      setSubjects(subjects.filter((s) => s.id !== id));
      if (expandedId === id) setExpandedId(null);
    }
  };

  // ВИДАЛЕННЯ ТЕМИ
  const handleDeleteDeck = async (
    e: React.MouseEvent,
    subjectId: number,
    deckId: number,
    title: string,
  ) => {
    e.stopPropagation();
    if (!window.confirm(`Видалити тему "${title}"?`)) return;

    const { error } = await supabase.from("decks").delete().eq("id", deckId);
    if (!error) {
      setSubjects(
        subjects.map((sub) =>
          sub.id === subjectId
            ? { ...sub, decks: sub.decks.filter((d) => d.id !== deckId) }
            : sub,
        ),
      );
    }
  };

  return (
    <>
      <aside className="w-64 border-r border-gray-200 bg-white flex flex-col h-full shrink-0">
        <div className="p-4">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-full font-medium transition-colors shadow-sm mb-6 w-max"
          >
            <Plus size={20} /> Додати
          </button>
          <h3 className="text-sm font-semibold text-gray-800 mb-2 px-2">
            Предмети
          </h3>

          <div className="space-y-1 overflow-y-auto pb-10">
            {subjects.length === 0 && (
              <p className="text-xs text-gray-400 px-2">Немає предметів</p>
            )}

            {subjects.map((subject) => {
              const isExpanded = expandedId === subject.id;

              return (
                <div key={subject.id}>
                  {/* ПРЕДМЕТ */}
                  <div
                    className="flex items-center justify-between px-2 py-1.5 hover:bg-gray-100 rounded cursor-pointer group"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : subject.id)
                    }
                  >
                    <div className="flex items-center gap-2 truncate">
                      {isExpanded ? (
                        <ChevronDown
                          size={16}
                          className="text-gray-500 shrink-0"
                        />
                      ) : (
                        <ChevronRight
                          size={16}
                          className="text-gray-500 shrink-0"
                        />
                      )}
                      <div
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: subject.color }}
                      />
                      <span className="text-sm text-gray-700 font-medium truncate">
                        {subject.title}
                      </span>
                    </div>
                    {/* Кнопка видалення предмету */}
                    <button
                      onClick={(e) =>
                        handleDeleteSubject(e, subject.id, subject.title)
                      }
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 p-1 transition-all"
                      title="Видалити предмет"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* ТЕМИ (ДЕКИ) */}
                  {isExpanded && subject.decks.length > 0 && (
                    <div className="ml-9 mt-1 mb-2 space-y-1 border-l border-gray-200 pl-2">
                      {subject.decks.map((deck) => (
                        <div
                          key={deck.id}
                          className="flex items-center justify-between text-xs text-gray-600 hover:bg-gray-100 py-1.5 px-2 rounded cursor-pointer group"
                        >
                          <span className="truncate w-24">{deck.title}</span>

                          {/* Панель інструментів для теми */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-100">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setManageDeck({
                                  id: deck.id,
                                  title: deck.title,
                                });
                              }}
                              className="text-gray-400 hover:text-green-600 p-1"
                              title="Управління картками"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setScheduleDeck({
                                  id: deck.id,
                                  title: deck.title,
                                });
                              }}
                              className="text-gray-400 hover:text-[#1a73e8] p-1"
                              title="Розклад"
                            >
                              <CalendarIcon size={14} />
                            </button>
                            <button
                              onClick={(e) =>
                                handleDeleteDeck(
                                  e,
                                  subject.id,
                                  deck.id,
                                  deck.title,
                                )
                              }
                              className="text-gray-400 hover:text-red-500 p-1"
                              title="Видалити тему"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      <CreateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        subjects={subjects}
        onSubjectCreated={handleSubjectCreated}
        onDeckCreated={handleDeckCreated}
      />
      <ScheduleModal
        isOpen={!!scheduleDeck}
        onClose={() => setScheduleDeck(null)}
        deck={scheduleDeck}
      />

      {/* Наша нова модалка */}
      <ManageDeckModal
        isOpen={!!manageDeck}
        onClose={() => setManageDeck(null)}
        deck={manageDeck}
      />
    </>
  );
}
