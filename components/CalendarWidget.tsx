"use client";

import { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import { supabase } from "@/lib/supabase";

type CalendarEvent = {
  title: string;
  date: string;
  backgroundColor: string;
  borderColor: string;
  classNames: string[]; // Додали поле для CSS класів
  extendedProps: { deckId: number };
};

export default function CalendarWidget({
  onStartStudy,
}: {
  onStartStudy: (deckId: number, date: string) => void;
}) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    const fetchCalendarData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // ДОДАЛИ completed_dates У ЗАПИТ
      const { data, error } = await supabase
        .from("subjects")
        .select("color, decks ( id, title, review_dates, completed_dates )")
        .eq("user_id", user.id);

      if (error) return;

      const calendarEvents: CalendarEvent[] = [];

      data.forEach((subject) => {
        subject.decks.forEach((deck) => {
          if (deck.review_dates && Array.isArray(deck.review_dates)) {
            // Отримуємо масив завершених дат (або порожній масив, якщо їх ще немає)
            const completedDates = Array.isArray(deck.completed_dates)
              ? deck.completed_dates
              : [];

            deck.review_dates.forEach((dateStr) => {
              // Перевіряємо, чи є ця дата у списку завершених
              const isCompleted = completedDates.includes(dateStr);

              calendarEvents.push({
                title: deck.title,
                date: dateStr,
                backgroundColor: subject.color,
                borderColor: subject.color,
                // Якщо завершено -> вішаємо спеціальний CSS клас "event-completed"
                classNames: isCompleted ? ["event-completed"] : [],
                extendedProps: { deckId: deck.id },
              });
            });
          }
        });
      });

      setEvents(calendarEvents);
    };

    fetchCalendarData();
  }, []);

  const handleEventClick = (info: any) => {
    const deckId = info.event.extendedProps.deckId;
    const clickedDate = info.event.startStr; // Отримуємо дату з календаря (напр. '2026-05-23')
    onStartStudy(deckId, clickedDate); // Передаємо і ID, і дату!
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-full">
      <style>{`
        .fc-theme-standard td, .fc-theme-standard th { border-color: #E5E7EB; }
        .fc .fc-toolbar-title { font-size: 1.25rem; font-weight: 600; color: #1F2937; }
        .fc .fc-button-primary { background-color: white; color: #374151; border-color: #D1D5DB; }
        .fc .fc-button-primary:hover { background-color: #F3F4F6; border-color: #D1D5DB; color: #111827; }
        .fc .fc-button-primary:disabled { background-color: #F9FAFB; border-color: #E5E7EB; color: #9CA3AF; }
        .fc .fc-daygrid-day-number { color: #374151; padding: 4px 8px; }
        .fc .fc-col-header-cell-cushion { color: #4B5563; font-weight: 500; padding: 8px 0; }
        .fc-event { border-radius: 4px; padding: 2px 4px; font-size: 0.75rem; font-weight: 500; border: none; cursor: pointer; transition: all 0.2s; } 
        
        /* === МАГІЯ ДЛЯ ВИКОНАНИХ ЗАВДАНЬ === */
        .event-completed {
          opacity: 0.4 !important; /* Робить плашку напівпрозорою */
          filter: grayscale(80%); /* Забирає яскравість кольору */
          text-decoration: line-through; /* Закреслює текст */
        }
        .event-completed:hover {
          opacity: 0.6 !important;
        }
      `}</style>

      <FullCalendar
        plugins={[dayGridPlugin]}
        initialView="dayGridMonth"
        events={events}
        locale="uk"
        firstDay={1}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "",
        }}
        height="100%"
        eventClick={handleEventClick}
      />
    </div>
  );
}
