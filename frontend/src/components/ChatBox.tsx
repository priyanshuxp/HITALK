"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ChatBox() {
  return (
    <div className="flex h-full flex-col bg-background p-3">
      {/* Messages */}
      <div className="flex-1 space-y-2 overflow-y-auto text-sm">
        <div className="text-muted-foreground">
          Stranger connected.
        </div>

        <div className="rounded-lg bg-muted p-2">
          Hi
        </div>

        <div className="ml-auto w-fit rounded-lg bg-primary p-2 text-primary-foreground">
          Hello
        </div>
      </div>

      {/* Input */}
      <div className="mt-3 flex gap-2">
        <Input placeholder="Type a message..." />
        <Button>Send</Button>
      </div>
    </div>
  );
}
