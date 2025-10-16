import { MongoClient, Db } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var _mongoDb: Db | undefined;
}

const isProd = process.env.NODE_ENV === "production";
const fallbackK8sUri =
  "mongodb://erp:si1Z889Bxxmsoyio@mongodb.databases-production.svc.cluster.local/erp?tls=false&authMechanism=SCRAM-SHA-256&retrywrites=false&maxIdleTimeMS=120000";

const localDefaultUri =
  process.env.MONGODB_LOCAL_URI ||
  "mongodb://localhost:27017/erp";

const resolvedUri =
  process.env.MONGODB_URI ||
  (isProd ? fallbackK8sUri : localDefaultUri);

const dbName = process.env.MONGODB_DB || "erp";

if (!process.env.MONGODB_URI) {
  console.log(`[mongodb] Usando URI padrão (${isProd ? "k8s" : "local"}): ${resolvedUri}`);
}

let clientPromise: Promise<MongoClient>;

if (!global._mongoClientPromise) {
  const client = new MongoClient(resolvedUri);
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
