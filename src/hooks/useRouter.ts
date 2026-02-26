import { useCallback, useEffect, useState } from "react";

export type CharacterModalRoute =
  | { type: "item"; itemId: string }
  | { type: "add-item"; list: "weapons" | "backpack" | "special" }
  | { type: "settings" }
  | { type: "character-edit" }
  | { type: "attribute"; attribute: "cs" | "ep" }
  | { type: "skill"; skillId: string };

type Route = { path: "list" } | { path: "create" } | { path: "character"; id: string; modal?: CharacterModalRoute };

function parseHash(): Route {
  const hash = window.location.hash.slice(1);
  if (hash.startsWith("/character/")) {
    const parts = hash.split("/").filter(Boolean);
    const id = parts[1];
    if (id) {
      if (parts[2] === "settings") return { path: "character", id, modal: { type: "settings" } };
      if (parts[2] === "edit") return { path: "character", id, modal: { type: "character-edit" } };
      if (parts[2] === "attribute" && (parts[3] === "cs" || parts[3] === "ep")) {
        return { path: "character", id, modal: { type: "attribute", attribute: parts[3] } };
      }
      if (parts[2] === "skill" && parts[3]) return { path: "character", id, modal: { type: "skill", skillId: parts[3] } };
      if (parts[2] === "item" && parts[3] === "new" && (parts[4] === "weapons" || parts[4] === "backpack" || parts[4] === "special")) {
        return { path: "character", id, modal: { type: "add-item", list: parts[4] } };
      }
      if (parts[2] === "item" && parts[3]) return { path: "character", id, modal: { type: "item", itemId: parts[3] } };
      return { path: "character", id };
    }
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
      if (!route.modal) return `#/character/${route.id}`;
      if (route.modal.type === "settings") return `#/character/${route.id}/settings`;
      if (route.modal.type === "character-edit") return `#/character/${route.id}/edit`;
      if (route.modal.type === "attribute") return `#/character/${route.id}/attribute/${route.modal.attribute}`;
      if (route.modal.type === "skill") return `#/character/${route.id}/skill/${route.modal.skillId}`;
      if (route.modal.type === "add-item") return `#/character/${route.id}/item/new/${route.modal.list}`;
      return `#/character/${route.id}/item/${route.modal.itemId}`;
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
