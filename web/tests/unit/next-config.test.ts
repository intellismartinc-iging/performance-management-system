import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from "next/constants";
import { describe, expect, it } from "vitest";
import config from "../../next.config";

describe("next.config, who may call a server action", () => {
  // A dev tunnel serves the dev server on a public host and passes its own address as the origin.
  it("accepts the localhost origin in development, so that a dev tunnel can log in", () => {
    expect(config(PHASE_DEVELOPMENT_SERVER).experimental?.serverActions?.allowedOrigins).toEqual(["localhost:3000"]);
  });

  it.each([PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER])("accepts no other origin in %s", (phase) => {
    expect(config(phase).experimental?.serverActions?.allowedOrigins).toBeUndefined();
  });

  it("keeps the rest of the settings in every phase", () => {
    for (const phase of [PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD]) {
      expect(config(phase).experimental?.serverActions?.bodySizeLimit).toBe("4mb");
      expect(config(phase).cacheComponents).toBe(true);
    }
  });
});
