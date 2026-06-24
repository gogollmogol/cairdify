"use client";

import { useState } from "react";
import CalendarWidget from "@/components/CalendarWidget";
import StudyMode from "@/components/StudyMode";

export default function DashboardPage() {
  const [studyDeckId, setStudyDeckId] = useState<number | null>(null);
  const [studyDate, setStudyDate] = useState<string | null>(null); // Зберігаємо дату кліку

  return (
    <div className="h-[calc(100vh-8rem)]">
      {studyDeckId ? (
        <StudyMode
          deckId={studyDeckId}
          eventDate={studyDate || undefined} // Передаємо дату в компонент
          onClose={() => {
            setStudyDeckId(null);
            setStudyDate(null); // Очищаємо при закритті
          }}
        />
      ) : (
        <CalendarWidget
          onStartStudy={(id, date) => {
            setStudyDeckId(id);
            setStudyDate(date); // Зберігаємо, коли клікнули на календар
          }}
        />
      )}
    </div>
  );
}
