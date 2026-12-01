"use client";

import dynamic from "next/dynamic";

// WebGL cannot render on the server, so the scene is loaded client-side only.
const DynamicCubeScene = dynamic(
  () => import("./CubeScene"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-sm text-neutral-500">
        Loading cube...
      </div>
    ),
  }
);

export default DynamicCubeScene;
