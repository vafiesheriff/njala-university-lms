import { Bell, Filter, Search } from "lucide-react";
import useAnnouncements from "../../hooks/useAnnouncements";
import AnnouncementCard from "../../shared/AnnouncementCard";

export default function Announcements() {
  const {
    announcements,
    category,
    filteredAnnouncements,
    markAsRead,
    readIds,
    search,
    setCategory,
    setSearch,
    unreadCount,
  } = useAnnouncements();

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-blue-700">
              STUDENT PORTAL / UPDATES
            </p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
              Announcements
            </h1>
            <p className="mt-2 text-slate-500">
              Important notices from lecturers and the department.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3">
            <Bell className="text-blue-700" size={20} />
            <span className="text-sm font-semibold">{unreadCount} unread</span>
          </div>
        </header>

        <section
          aria-label="Announcement summary"
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total announcements</p>
            <p className="mt-2 text-3xl font-bold">{announcements.length}</p>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Unread announcements</p>
            <p className="mt-2 text-3xl font-bold text-blue-700">
              {unreadCount}
            </p>
          </div>
        </section>

        <section
          aria-label="Filter announcements"
          className="flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row"
        >
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-3 text-slate-400"
              size={19}
            />
            <input
              type="search"
              aria-label="Search announcements"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search announcements..."
              className="w-full rounded-lg border py-2.5 pl-10 pr-3 outline-none focus:border-blue-600"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-slate-500" />
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="rounded-lg border px-4 py-2.5 outline-none focus:border-blue-600"
            >
              <option value="All">All categories</option>
              <option value="General">General</option>
              <option value="Academic">Academic</option>
              <option value="Timetable">Timetable</option>
            </select>
          </div>
        </section>

        <section aria-label="Announcement list" className="space-y-4">
          {filteredAnnouncements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              isRead={readIds.includes(announcement.id)}
              onMarkAsRead={markAsRead}
            />
          ))}

          {filteredAnnouncements.length === 0 && (
            <div className="rounded-xl border bg-white p-10 text-center text-slate-500">
              No announcements found.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
