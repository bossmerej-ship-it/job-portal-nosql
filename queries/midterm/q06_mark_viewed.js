// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 6. Can the recruiter mark the newest submitted application as viewed?
const application = db.applications.findOne(
  { status: "submitted" }, {}, { sort: { appliedAt: -1, _id: 1 } }
);
const now = new Date(Math.max(Date.now(), application.updatedAt.getTime()));
const result = db.applications.updateOne(
  { _id: application._id, status: "submitted" },
  {
    $set: { status: "viewed", updatedAt: now },
    $push: { statusHistory: { $each: [{ status: "viewed", at: now }], $slice: -10 } }
  }
);

printjson({ modified: result.modifiedCount, status: db.applications.findOne({ _id: application._id }).status });
