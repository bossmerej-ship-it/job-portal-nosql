// mongosh, Job Portal, MongoDB, Assignment 3
// Run against a database populated with the four documents in data/samples.

const vacancy_id = ObjectId("676a20000000000000000001");
const candidate_id = ObjectId("676a30000000000000000001");

// Operation 1: search by skill, city, and maximum advertised salary in KZT.
printjson(db.vacancies.find(
  {
    status: "open",
    city: "Astana",
    skills: "Node.js",
    "salary.currency": "KZT",
    "salary.max": { $gte: 450000 }
  },
  { title: 1, "company.name": 1, salary: 1, publishedAt: 1 }
).sort({ publishedAt: -1 }).limit(20).toArray());

// Operation 2: read the vacancy, company snapshot, and applicant count.
printjson(db.vacancies.findOne({ _id: vacancy_id }));

// Operation 5: read the candidate's applications and their current statuses.
printjson(db.applications.find(
  { "candidate._id": candidate_id },
  { "vacancy.title": 1, "company.name": 1, status: 1, appliedAt: 1 }
).sort({ appliedAt: -1 }).toArray());

// Operation 4: list applicants for a vacancy, newest first.
printjson(db.applications.find(
  { "vacancy._id": vacancy_id, status: { $ne: "withdrawn" } },
  { _id: 0, "candidate.fullName": 1, "candidate.headline": 1, "candidate.skills": 1, status: 1, appliedAt: 1 }
).sort({ appliedAt: -1 }).limit(20).toArray());

// Operation 8: list the company's pending interviews for one week.
const company_id = ObjectId("676a10000000000000000001");

printjson(db.applications.aggregate([
  { $match: { "company._id": company_id } },
  { $unwind: "$interviews" },
  { $match: {
    "interviews.result": "pending",
    "interviews.scheduledAt": {
      $gte: ISODate("2026-12-28T00:00:00Z"),
      $lt: ISODate("2027-01-04T00:00:00Z")
    }
  } },
  { $sort: { "interviews.scheduledAt": 1 } },
  { $project: {
    _id: 0,
    candidate: "$candidate.fullName",
    vacancy: "$vacancy.title",
    time: "$interviews.scheduledAt",
    interviewer: "$interviews.interviewer"
  } }
]).toArray());
