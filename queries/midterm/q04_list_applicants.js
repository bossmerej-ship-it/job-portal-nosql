// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 4. Who recently applied for the latest open vacancy and has not withdrawn?
const vacancy = db.vacancies.findOne({ status: "open" }, {}, { sort: { publishedAt: -1 } });
const applicants = db.applications.find(
  { "vacancy._id": vacancy._id, status: { $ne: "withdrawn" } },
  { _id: 0, "candidate.fullName": 1, status: 1 }
).sort({ appliedAt: -1, _id: 1 }).limit(3).toArray();

printjson(applicants);
