import type { ModuleKey } from "../../../config/modules";

declare global {
  namespace Express {
    interface Request {
      params: Record<string, string>;
      auth?: {
        userId: string;
        username: string;
        guildIds: string[];
        moduleHints?: ModuleKey[];
      };
    }
  }
}

export {};
