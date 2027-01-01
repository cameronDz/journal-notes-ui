const pages = [
  { name: "home", title: "Notes Overview" },
  { name: "view", title: "Notes List" },
  { name: "search", title: "Notes Card with Filters" },
  { name: "books", title: "Note Review - Books" },
  { name: "create-v2", title: "Note Review Creator" },
  { name: "edit-v2", title: "Note Review Editor" },
];

const findPage = (pathname: string) => {
  const name = pathname === "/" ? "home" : pathname.slice(1);
  return pages.find((page) => page.name === name);
};

export { findPage, pages };
