import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <Card className="w-95">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            Omegle Clone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            Talk to random strangers instantly.
          </p>

          <Link href="/chat">
            <Button className="w-full">Start Chat</Button>
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
