"use client";

import { Trash2, Plus } from "lucide-react";
import { Bullet, emptyBullet } from "@/types/resume";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AIRewritePopover, AIBulletsDialog } from "@/components/ai/ai-panels";

export function BulletList({
  bullets,
  roleContext,
  onChange,
}: {
  bullets: Bullet[];
  roleContext?: string;
  onChange: (bullets: Bullet[]) => void;
}) {
  function updateBullet(id: string, text: string) {
    onChange(bullets.map((b) => (b.id === id ? { ...b, text } : b)));
  }

  function removeBullet(id: string) {
    onChange(bullets.filter((b) => b.id !== id));
  }

  function addBullet(text = "") {
    onChange([...bullets, emptyBullet(text)]);
  }

  return (
    <div className="space-y-2">
      {bullets.map((bullet) => (
        <div key={bullet.id} className="group flex items-start gap-1">
          <span className="mt-3 h-1 w-1 shrink-0 rounded-full bg-muted-foreground/60" />
          <Textarea
            value={bullet.text}
            onChange={(e) => updateBullet(bullet.id, e.target.value)}
            placeholder="Led a project that improved something measurable…"
            className="min-h-[40px] resize-none border-transparent bg-transparent shadow-none focus-visible:border-input focus-visible:bg-card"
            rows={Math.max(1, Math.ceil(bullet.text.length / 70))}
          />
          <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
            <AIRewritePopover
              bulletText={bullet.text}
              roleContext={roleContext}
              onAccept={(text) => updateBullet(bullet.id, text)}
            />
            <Button
              variant="ghost"
              size="iconSm"
              onClick={() => removeBullet(bullet.id)}
              aria-label="Delete bullet"
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ))}
      <div className="flex items-center gap-2 pl-3">
        <Button variant="ghost" size="sm" onClick={() => addBullet()} className="text-muted-foreground">
          <Plus className="h-3.5 w-3.5" />
          Add bullet
        </Button>
        <AIBulletsDialog roleContext={roleContext} onAdd={(text) => addBullet(text)} />
      </div>
    </div>
  );
}
