import { useMemo, useState } from "react";
import { listAnnouncements } from "../services/announcements";

export default function useAnnouncements() {
  const [announcements] = useState(() => listAnnouncements());
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [readIds, setReadIds] = useState([]);

  const filteredAnnouncements = useMemo(() => {
    const query = search.trim().toLowerCase();

    return announcements.filter((announcement) => {
      const matchesSearch =
        `${announcement.title} ${announcement.message} ${announcement.author}`
          .toLowerCase()
          .includes(query);
      const matchesCategory =
        category === "All" || announcement.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [announcements, category, search]);

  const markAsRead = (id) => {
    setReadIds((current) =>
      current.includes(id) ? current : [...current, id]
    );
  };

  return {
    announcements,
    category,
    filteredAnnouncements,
    markAsRead,
    readIds,
    search,
    setCategory,
    setSearch,
    unreadCount: announcements.length - readIds.length,
  };
}
