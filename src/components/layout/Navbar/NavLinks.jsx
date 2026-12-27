import { Link, useLocation } from "react-router-dom";

const links = [
  { title: "Home",        path: "/"                          },
  { title: "Shop All",    path: "/shop"                      },
  { title: "T-Shirts",    path: "/shop?category=T-Shirts",   exact: false },
  { title: "Hoodies",     path: "/shop?category=Hoodies",    exact: false },
  { title: "Trackpants",  path: "/shop?category=Trackpants", exact: false },
  { title: "New Arrivals",path: "/new-arrivals"              },
];

const NavLinks = ({ light = false }) => {
  const { pathname, search } = useLocation();
  const full = pathname + search;

  return (
    <nav className="flex items-center gap-7">
      {links.map((link) => {
        const active =
          link.path === "/"
            ? pathname === "/"
            : link.exact === false
            ? full === link.path           // exact match including query param
            : pathname.startsWith(link.path);

        return (
          <Link
            key={link.path}
            to={link.path}
            className={`relative text-[12px] font-semibold uppercase tracking-[0.12em] transition-all duration-300
              after:absolute after:-bottom-0.5 after:left-0 after:h-[1.5px] after:transition-all after:duration-300
              ${light
                ? active
                  ? "text-white after:w-full after:bg-white"
                  : "text-white/70 hover:text-white after:w-0 after:bg-white hover:after:w-full"
                : active
                  ? "text-gray-900 after:w-full after:bg-gray-900"
                  : "text-gray-500 hover:text-gray-900 after:w-0 after:bg-gray-900 hover:after:w-full"
              }`}
          >
            {link.title}
          </Link>
        );
      })}
    </nav>
  );
};

export default NavLinks;
