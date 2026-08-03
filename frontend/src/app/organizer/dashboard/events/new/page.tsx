import { EventForm } from "../../_components/event-form";

export default function NewEventPage() {
  return (
    <div>
      <h2 className="text-lg font-semibold">Create Event</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Submitted events go through moderator review before appearing
        publicly.
      </p>
      <div className="mt-6">
        <EventForm mode="create" />
      </div>
    </div>
  );
}
