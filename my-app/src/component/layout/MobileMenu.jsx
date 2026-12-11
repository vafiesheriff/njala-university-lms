
import { Menu } from "lucide-react";

const MobileMenu = ({ onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open navigation"
      className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden"
    >
      <Menu size={24} />
    </button>
  );
};

export default MobileMenu;
