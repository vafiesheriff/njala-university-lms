import {
  AlertTriangle,
  CalendarDays,
  CheckCheck,
  Megaphone,
} from "lucide-react";
import { formatDate } from "../utils/formatDate";

export default function AnnouncementCard({
  announcement,
  isRead,
  onMarkAsRead,
}) {
  return (
    <article
      className={`rounded-xl border bg-white p-5 shadow-sm ${
        !isRead ? "border-l-4 border-l-blue-700" : ""
      }`}
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <div className="flex gap-3">
          <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
            <Megaphone size={23} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-bold text-slate-900">{announcement.title}</h2>
              {!isRead && (
                <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800">
                  New
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {announcement.category} · {announcement.author}
            </p>
          </div>
        </div>

        {announcement.priority === "Important" && (
          <span className="flex h-fit items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            <AlertTriangle size={14} />
            Important
          </span>
        )}
      </div>

      <p className="mt-4 text-sm leading-7 text-slate-600">
        {announcement.message}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <span className="flex items-center gap-2 text-xs text-slate-500">
          <CalendarDays size={15} />
          {formatDate(announcement.date)}
        </span>
        <button
          type="button"
          onClick={() => onMarkAsRead(announcement.id)}
          disabled={isRead}
          className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-default disabled:opacity-50"
        >
          <CheckCheck size={16} />
          {isRead ? "Read" : "Mark as read"}
        </button>
      </div>
    </article>
  );
}
