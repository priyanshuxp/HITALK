// src/app/page.tsx
import { ChatRoom } from "../components/ChatRoom";

export default function Home() {
  return (
    <main className="flex justify-center items-center h-screen">
      <ChatRoom />
    </main>
  );
}
