# Routes

TanStack Router generates the route tree from these files during Vite dev and build. Keep the provider and AppShell around the Outlet in __root.tsx so the renderer and app state survive navigation. Use typed links with internal paths like /wallet. Hash history handles the public URL. Do not edit routeTree.gen.ts manually.
