import mongoose from "mongoose";

declare global {
  // eslint-disable-next-line no-var
  var __mongooseConnectionPromise__: Promise<typeof mongoose> | undefined;
}

export async function connectDatabase(connectionString: string) {
  if (!global.__mongooseConnectionPromise__) {
    global.__mongooseConnectionPromise__ = mongoose.connect(connectionString, {
      maxPoolSize: 10
    });
  }

  return global.__mongooseConnectionPromise__;
}

