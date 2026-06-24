import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { text, quizCount, flashCount } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: "Текст лекції обов'язковий" },
        { status: 400 },
      );
    }

    const prompt = `Ти — експерт-викладач. Проаналізуй наступний текст і згенеруй навчальний матеріал українською мовою.
    Створи рівно ${quizCount} питань з варіантами відповідей (тип "quiz") та ${flashCount} питань на розгорнуту відповідь (тип "flashcard").
    
    Текст для аналізу:
    "${text}"
    
    Вимоги до формату:
    Поверни СУВОРО валідний JSON ОБ'ЄКТ з одним полем "cards", яке містить масив згенерованих об'єктів.
    Формат:
    {
      "cards": [
        {"type": "quiz", "question": "Текст питання", "options": ["Варіант 1", "Варіант 2", "Варіант 3", "Варіант 4"], "answer": "Правильний варіант"},
        {"type": "flashcard", "question": "Текст питання", "answer": "Правильна відповідь"}
      ]
    }`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      response_format: { type: "json_object" },
    });

    const responseContent =
      chatCompletion.choices[0]?.message?.content || '{"cards": []}';
    const generatedData = JSON.parse(responseContent);

    return NextResponse.json({ cards: generatedData.cards });
  } catch (error) {
    console.error("Помилка Groq API:", error);
    return NextResponse.json(
      { error: "Помилка генерації через ШІ-сервіс." },
      { status: 500 },
    );
  }
}
