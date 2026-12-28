// JavaScript | Job Portal | Node.js | MongoDB 8.x

const fs = require("node:fs");
const path = require("node:path");
const { BSON, MongoClient } = require("mongodb");

async function main() {
  if (!process.env.MONGODB_URI) throw Error("Set MONGODB_URI in .env.");
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const database = client.db("job_portal_midterm");

    for (const name of ["candidates", "applications"]) {
      const file = path.join(__dirname, "generated", `${name}.json`);
      const documents = BSON.EJSON.parse(fs.readFileSync(file, "utf8"), { relaxed: false });
      const result = await database.collection(name).insertMany(documents);
      console.log(`${name}: ${result.insertedCount} documents inserted`);
    }
  } finally {
    await client.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
