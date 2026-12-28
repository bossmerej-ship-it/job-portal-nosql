// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 5. Which applications of this candidate are still active?
const candidate = db.candidates.findOne({ email: "candidate-1@example.com" });
const applications = db.applications.find(
  {
    "candidate._id": candidate._id,
    $nor: [{ status: "rejected" }, { status: "withdrawn" }]
  },
  { _id: 0, "vacancy.title": 1, status: 1 }
).sort({ appliedAt: -1, _id: 1 }).limit(3).toArray();

printjson(applications);
