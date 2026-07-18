"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { restrictToVerticalAxis, restrictToParentElement } from "@dnd-kit/modifiers";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, GripVertical, User } from "lucide-react";
import { SECTION_LABELS, SectionKey } from "@/types/resume";
import { useResumeStore } from "@/store/resume-store";
import { cn } from "@/lib/utils";
import {
  CertificationsEditor,
  ContactEditor,
  EducationEditor,
  ExperienceEditor,
  ProjectsEditor,
  SkillsEditor,
  SummaryEditor,
} from "./section-editors";

const SECTION_COMPONENTS: Record<SectionKey, React.ComponentType> = {
  summary: SummaryEditor,
  experience: ExperienceEditor,
  education: EducationEditor,
  skills: SkillsEditor,
  projects: ProjectsEditor,
  certifications: CertificationsEditor,
};

const SECTION_HINTS: Partial<Record<SectionKey, string>> = {
  summary: "The first thing recruiters read",
  experience: "Weighted most by ATS ranking",
  skills: "Your keyword match block",
};

function SortableSection({
  sectionKey,
  isOpen,
  onToggle,
}: {
  sectionKey: SectionKey;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: sectionKey });

  const Editor = SECTION_COMPONENTS[sectionKey];

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "rounded-xl border bg-card shadow-sm transition-shadow",
        isDragging && "z-10 shadow-float ring-1 ring-primary/30"
      )}
    >
      <div className="flex items-center gap-1 px-3 py-2.5">
        <button
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${SECTION_LABELS[sectionKey]}`}
          className="cursor-grab rounded p-1 text-muted-foreground/50 transition-colors hover:bg-secondary hover:text-muted-foreground active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <button
          onClick={onToggle}
          className="flex flex-1 items-center justify-between gap-2 rounded px-1 py-0.5 text-left"
        >
          <span className="flex items-baseline gap-2">
            <span className="font-display text-[15px] font-semibold">
              {SECTION_LABELS[sectionKey]}
            </span>
            {SECTION_HINTS[sectionKey] && (
              <span className="hidden text-[11px] text-muted-foreground sm:inline">
                {SECTION_HINTS[sectionKey]}
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="border-t px-4 py-4">
              <Editor />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function EditorPanel() {
  const sectionOrder = useResumeStore((s) => s.resume.sectionOrder);
  const setSectionOrder = useResumeStore((s) => s.setSectionOrder);
  const [openSections, setOpenSections] = useState<Set<SectionKey>>(
    () => new Set<SectionKey>(["summary", "experience"])
  );
  const [contactOpen, setContactOpen] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = sectionOrder.indexOf(active.id as SectionKey);
    const to = sectionOrder.indexOf(over.id as SectionKey);
    setSectionOrder(arrayMove(sectionOrder, from, to));
  }

  function toggle(key: SectionKey) {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <div className="scrollbar-thin h-full space-y-3 overflow-y-auto px-4 py-5 sm:px-6">
      {/* Contact stays pinned at the top — ATS parsers expect contact info first. */}
      <div className="rounded-xl border bg-card shadow-sm">
        <button
          onClick={() => setContactOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
        >
          <span className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-display text-[15px] font-semibold">Contact</span>
            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              Always first — parsers expect it there
            </span>
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-200",
              contactOpen && "rotate-180"
            )}
          />
        </button>
        <AnimatePresence initial={false}>
          {contactOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div className="border-t px-4 py-4">
                <ContactEditor />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToVerticalAxis, restrictToParentElement]}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={sectionOrder} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {sectionOrder.map((key) => (
              <SortableSection
                key={key}
                sectionKey={key}
                isOpen={openSections.has(key)}
                onToggle={() => toggle(key)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <div className="h-10" />
    </div>
  );
}
