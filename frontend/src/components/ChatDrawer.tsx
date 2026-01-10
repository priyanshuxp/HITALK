"use client";

import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import ChatBox from "./ChatBox";

export default function ChatDrawer() {
  return (
    <Drawer direction="right">
      <DrawerTrigger asChild>
  <Button
    size="icon"
    variant="secondary"
    className="rounded-full bg-white hover:bg-zinc-100"
  >
    <MessageSquare className="h-5 w-5 text-zinc-800" />
  </Button>
</DrawerTrigger>


      <DrawerContent className="h-full w-90 rounded-none">
        <DrawerHeader>
          <DrawerTitle>Chat</DrawerTitle>
        </DrawerHeader>
        <ChatBox />
      </DrawerContent>
    </Drawer>
  );
}
