import type { AuthSession } from "./auth";

export type AppEnv = {
  Variables: {
    requestId: string;
    user: AuthSession["user"] | null;
    session: AuthSession["session"] | null;
  };
};
