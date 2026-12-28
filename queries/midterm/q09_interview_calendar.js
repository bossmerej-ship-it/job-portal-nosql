// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 8. Which pending technical or final interviews of at least 30 minutes are scheduled this week?
const company = db.companies.findOne({ name: "Steppe Studio 13" });
const interviews = db.applications.aggregate([
  { $match: { "company._id": company._id } },
  { $unwind: "$interviews" },
  { $match: {
    $or: [{ "interviews.type": "technical" }, { "interviews.type": "final" }],
    "interviews.durationMin": { $not: { $lt: 30 } },
    "interviews.result": "pending",
    "interviews.scheduledAt": {
      $gte: ISODate("2026-12-15T00:00:00Z"),
      $lt: ISODate("2026-12-22T00:00:00Z")
    }
  } },
  { $sort: { "interviews.scheduledAt": 1, _id: 1 } },
  { $limit: 3 },
  { $project: { _id: 0, employer: "$company.name", time: "$interviews.scheduledAt" } }
]).toArray();

printjson(interviews);
