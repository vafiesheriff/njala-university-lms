const StatusBadge = ({ status }) => {
  const styles = {
    active: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-blue-100 text-blue-700",
    rejected: "bg-red-100 text-red-700",
    inactive: "bg-gray-100 text-gray-700",
    published: "bg-purple-100 text-purple-700",
    draft: "bg-gray-100 text-gray-600",
  };

  const normalizedStatus = String(status || "unknown").toLowerCase();

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        styles[normalizedStatus] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
};

export default StatusBadge;