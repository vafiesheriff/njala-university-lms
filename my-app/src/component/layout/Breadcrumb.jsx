
import { Link, useLocation } from "react-router-dom";

const Breadcrumb = () => {
  const location = useLocation();

  const segments = location.pathname
    .split("/")
    .filter(Boolean);

  return (
    <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-gray-500">
      <Link to="/" className="hover:text-blue-700">
        Home
      </Link>

      {segments.map((segment, index) => {
        const path = "/" + segments.slice(0, index + 1).join("/");
        const isLast = index === segments.length - 1;

        const label = segment
          .replace(/-/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase());

        return (
          <span key={path} className="flex items-center gap-2">
            <span>/</span>

            {isLast ? (
              <span className="font-semibold text-gray-800">
                {label}
              </span>
            ) : (
              <Link to={path} className="hover:text-blue-700">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
