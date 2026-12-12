// Routes (spec §4). /admin is a lazy, client-only chunk (M3) and is never prerendered.
import type { RouteRecord } from "vite-react-ssg";
import { Layout } from "./components/layout/Layout";
import { getProjects } from "./content/getContent";

export const routes: RouteRecord[] = [
  {
    path: "/",
    element: <Layout />,
    entry: "src/components/layout/Layout.tsx",
    children: [
      { index: true, lazy: () => import("./pages/Home").then((m) => ({ Component: m.default })) },
      { path: "projects", lazy: () => import("./pages/Projects").then((m) => ({ Component: m.default })) },
      {
        path: "projects/:slug",
        lazy: () => import("./pages/Project").then((m) => ({ Component: m.default })),
        getStaticPaths: () => getProjects().map((p) => `projects/${p.slug}`),
      },
      { path: "about", lazy: () => import("./pages/About").then((m) => ({ Component: m.default })) },
      { path: "contact", lazy: () => import("./pages/Contact").then((m) => ({ Component: m.default })) },
      { path: "privacy", lazy: () => import("./pages/Legal").then((m) => ({ Component: m.Privacy })) },
      { path: "terms", lazy: () => import("./pages/Legal").then((m) => ({ Component: m.Terms })) },
      { path: "404", lazy: () => import("./pages/NotFound").then((m) => ({ Component: m.default })) },
      { path: "*", lazy: () => import("./pages/NotFound").then((m) => ({ Component: m.default })) },
    ],
  },
];
