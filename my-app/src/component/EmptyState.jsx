import { Inbox } from "lucide-react";

const EmptyState = ({
  title = "No records found",
  description = "There is currently no information to display.",
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
      <Inbox size={40} className="text-gray-400" />

      <h3 className="mt-3 font-semibold text-gray-800">
        {title}
      </h3>

      <p className="mt-1 text-sm text-gray-500">
        {description}
      </p>
    </div>
  );
};

export default EmptyState;