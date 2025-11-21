import { getDb } from "@/lib/mongodb";

export async function loadOperations() {
  const db = await getDb();
  return db.collection("operations").find().toArray();
}
