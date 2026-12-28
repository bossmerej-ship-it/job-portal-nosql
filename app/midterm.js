// JavaScript | Job Portal | Node.js | MongoDB 8.x

const { MongoClient } = require("mongodb");

async function main() {
  if (!process.env.MONGODB_URI) throw Error("Set MONGODB_URI in .env.");
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const database = client.db("job_portal_midterm");
    const applications = database.collection("applications");

    const vacancy = await database.collection("vacancies").findOne(
      { status: "open" },
      { sort: { publishedAt: -1 }, projection: { _id: 1 } }
    );

    if (!vacancy) {
      console.log("No open vacancies in the demo database.");
      return;
    }

    // Operation 4: read the newest submitted application for this vacancy.
    const application = await applications.findOne(
      { "vacancy._id": vacancy._id, status: "submitted" },
      { sort: { appliedAt: -1, _id: 1 } }
    );

    if (!application) {
      console.log("No submitted applications left for this vacancy.");
      return;
    }

    console.log("Read:", application.candidate.fullName, application.vacancy.title, application.status);

    // Operation 6: mark it viewed and keep the last ten history entries.
    const now = new Date(Math.max(Date.now(), application.updatedAt.getTime()));
    const updated_application = await applications.findOneAndUpdate(
      { _id: application._id, status: "submitted" },
      {
        $set: { status: "viewed", updatedAt: now },
        $push: { statusHistory: { $each: [{ status: "viewed", at: now }], $slice: -10 } }
      },
      { returnDocument: "after", writeConcern: { w: "majority" } }
    );

    if (!updated_application) {
      console.log("The application status changed before the update.");
      return;
    }

    console.log("Write:", updated_application._id.toString(), updated_application.status);
  } finally {
    await client.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
