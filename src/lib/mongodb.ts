import { MongoClient, Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _mongoDb: Db | undefined;
}

// teste
const uri =
  process.env.MONGODB_URI ||
  "mongodb://erp:si1Z889Bxxmsoyio@mongodb.databases-production.svc.cluster.local/erp?tls=false&authMechanism=SCRAM-SHA-256&retrywrites=false&maxIdleTimeMS=120000";
const dbName = process.env.MONGODB_DB || "erp";

console.log(uri);

let clientPromise: Promise<MongoClient>;

if (!global._mongoClientPromise) {
  const client = new MongoClient(uri);
  global._mongoClientPromise = client.connect();
}

clientPromise = global._mongoClientPromise as Promise<MongoClient>;

export async function getDb(): Promise<Db> {
  if (!global._mongoDb) {
    const client = await clientPromise;
    global._mongoDb = client.db(dbName);
  }
  return global._mongoDb as Db;
}
