import { useCallback, useEffect, useState } from "react";

type Route = { path: "list" } | { path: "create" } | { path: "character"; id: string };

function parseHash(): Route {
  const hash = window.location.hash.slice(1);
  if (hash.startsWith("/character/")) {
    const id = hash.replace("/character/", "");
    if (id) return { path: "character", id };
  }
  if (hash === "/create") return { path: "create" };
  return { path: "list" };
}

function routeToHash(route: Route): string {
  switch (route.path) {
    case "list":
      return "#/";
    case "create":
      return "#/create";
    case "character":
      return `#/character/${route.id}`;
  }
}

export function useRouter() {
  const [route, setRoute] = useState<Route>(parseHash);

  useEffect(() => {
    const handleHashChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const navigate = useCallback((newRoute: Route) => {
    window.location.hash = routeToHash(newRoute);
  }, []);

  return { route, navigate };
}
