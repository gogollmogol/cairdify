import { redirect } from "next/navigation";

export default function Home() {
  // Автоматично перекидаємо на сторінку авторизації
  redirect("/login");
}
