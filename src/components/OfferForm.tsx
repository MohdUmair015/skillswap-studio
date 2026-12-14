import { addDays } from "date-fns";
import { AnimatePresence, motion } from "motion/react";
import { Check, Clock3, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { CategoryArtwork } from "./CategoryArtwork";
import { CreditToken } from "./Brand";
import {
  CATEGORIES,
  type Category,
  type Duration,
  type Level,
  type OfferInput,
} from "@/lib/skillswap/types";
import { useSkillSwap } from "@/lib/skillswap/store";
import { cn } from "@/lib/utils";

function toLocalInput(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export function OfferForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addOffer } = useSkillSwap();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("Programming");
  const [level, setLevel] = useState<Level>("Beginner");
  const [duration, setDuration] = useState<Duration>(60);
  const [cost, setCost] = useState(2);
  const [description, setDescription] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);
  const min = toLocalInput(addDays(new Date(), 0));
  const max = toLocalInput(addDays(new Date(), 7));

  useEffect(() => {
    if (open) {
      setTitle("");
      setDescription("");
      setSlots([toLocalInput(addDays(new Date(), 1))]);
      setError("");
      setCreated(false);
    }
  }, [open]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const input: OfferInput = {
      title,
      category,
      level,
      duration,
      cost,
      description,
      slots: slots.map((slot) => (slot ? new Date(slot).toISOString() : "")),
    };
    const result = addOffer(input);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setCreated(true);
    setError("");
    toast.success("Your skill offer is now live in the marketplace");
  }

  const field =
    "mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 text-xs font-medium outline-none transition-colors focus:border-primary";
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onClose();
      }}
    >
      <DialogContent className="max-h-[92vh] w-[calc(100%-24px)] max-w-[860px] overflow-y-auto rounded-[26px] border-border bg-card p-0 text-card-foreground">
        <div className="border-b border-border bg-secondary px-6 py-6 sm:px-8">
          <DialogTitle className="font-display text-2xl font-semibold tracking-[-0.04em]">
            Share what you know.
          </DialogTitle>
          <DialogDescription className="mt-2 text-xs leading-5">
            Create a useful peer session and choose when you are available. You earn credits only
            after completing a booking.
          </DialogDescription>
        </div>
        {created ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 text-center sm:p-12"
          >
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-lime text-forest">
              <Check className="size-9" />
            </span>
            <h3 className="mt-6 font-display text-2xl font-semibold">
              Your offer is ready to meet the community.
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              It now appears in your skill offers and in Explore. Incoming bookings will arrive here
              on Mentor Desk.
            </p>
            <button
              onClick={onClose}
              className="mt-7 min-h-12 rounded-xl bg-primary px-6 text-xs font-bold text-primary-foreground"
            >
              Back to Mentor Desk
            </button>
          </motion.div>
        ) : (
          <form onSubmit={submit} className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_250px]">
            <div>
              <div>
                <label htmlFor="offer-title" className="text-xs font-bold">
                  Skill title
                </label>
                <input
                  id="offer-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Practical Python for Beginners"
                  className={field}
                  required
                />
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="offer-category" className="text-xs font-bold">
                    Category
                  </label>
                  <select
                    id="offer-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value as Category)}
                    className={field}
                  >
                    {CATEGORIES.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="offer-level" className="text-xs font-bold">
                    Difficulty level
                  </label>
                  <select
                    id="offer-level"
                    value={level}
                    onChange={(event) => setLevel(event.target.value as Level)}
                    className={field}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="offer-duration" className="text-xs font-bold">
                    Duration
                  </label>
                  <select
                    id="offer-duration"
                    value={duration}
                    onChange={(event) => setDuration(Number(event.target.value) as Duration)}
                    className={field}
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="offer-cost" className="text-xs font-bold">
                    Credit cost · 1–5
                  </label>
                  <input
                    id="offer-cost"
                    type="number"
                    min={1}
                    max={5}
                    step={1}
                    value={cost}
                    onChange={(event) => setCost(Number(event.target.value))}
                    className={field}
                    required
                  />
                </div>
              </div>
              <div className="mt-5">
                <label htmlFor="offer-description" className="text-xs font-bold">
                  What will learners take away?
                </label>
                <textarea
                  id="offer-description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Describe the session in a sentence or two…"
                  rows={3}
                  className="mt-2 w-full resize-none rounded-xl border border-border bg-background p-3 text-xs leading-5 outline-none focus:border-primary"
                />
              </div>
              <fieldset className="mt-6">
                <legend className="text-xs font-bold">Future time slots · next seven days</legend>
                <div className="mt-3 space-y-3">
                  <AnimatePresence initial={false}>
                    {slots.map((slot, index) => (
                      <motion.div
                        layout
                        key={index}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-2"
                      >
                        <label className="flex-1">
                          <span className="sr-only">Time slot {index + 1}</span>
                          <input
                            type="datetime-local"
                            min={min}
                            max={max}
                            value={slot}
                            onChange={(event) =>
                              setSlots((current) =>
                                current.map((item, itemIndex) =>
                                  itemIndex === index ? event.target.value : item,
                                ),
                              )
                            }
                            className={cn(field, "mt-0")}
                            required
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setSlots((current) =>
                              current.filter((_, itemIndex) => itemIndex !== index),
                            )
                          }
                          className="grid size-11 shrink-0 place-items-center rounded-xl border border-border text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Remove time slot ${index + 1}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSlots((current) => [
                      ...current,
                      toLocalInput(addDays(new Date(), Math.min(7, current.length + 1))),
                    ])
                  }
                  className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-dashed border-border px-3 text-xs font-bold hover:bg-secondary"
                >
                  <Plus className="size-4" />
                  Add another slot
                </button>
              </fieldset>
              {error && (
                <p
                  role="alert"
                  className="mt-5 rounded-xl bg-destructive/10 p-4 text-xs font-semibold leading-5 text-destructive"
                >
                  {error}
                </p>
              )}
              <button
                type="submit"
                className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-6 text-xs font-bold text-primary-foreground hover:bg-lime hover:text-forest"
              >
                Publish skill offer <Check className="size-4" />
              </button>
            </div>
            <aside className="max-lg:hidden">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Live card preview
              </p>
              <div className="mt-3 overflow-hidden rounded-[20px] border border-border bg-background shadow-lg">
                <div className="h-36 bg-secondary">
                  <CategoryArtwork category={category} />
                </div>
                <div className="p-4">
                  <p className="text-[10px] font-semibold text-muted-foreground">
                    {category} · {level}
                  </p>
                  <h3 className="mt-2 min-h-10 font-display text-lg font-semibold leading-5">
                    {title || "Your skill title"}
                  </h3>
                  <div className="mt-4 flex items-center justify-between text-[10px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3" />
                      {duration} min
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-foreground">
                      <CreditToken className="size-4 text-lime" />
                      {cost} credits
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-[10px] leading-5 text-muted-foreground">
                Choose at least one real future slot. You can publish several times to offer
                different skills.
              </p>
            </aside>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
