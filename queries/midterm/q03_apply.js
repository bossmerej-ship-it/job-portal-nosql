// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 3. Can a candidate who has not applied submit an application?
const vacancy = db.vacancies.findOne({ status: "open" }, {}, { sort: { publishedAt: -1 } });
const applicant_ids = db.applications.distinct("candidate._id", { "vacancy._id": vacancy._id });
const candidate = db.candidates.findOne({ _id: { $nin: applicant_ids } }, {}, { sort: { _id: 1 } });
const now = new Date();

const result = db.applications.insertOne({
  vacancy: { _id: vacancy._id, title: vacancy.title },
  company: { _id: vacancy.company._id, name: vacancy.company.name },
  candidate: {
    _id: candidate._id, fullName: candidate.fullName, headline: candidate.headline,
    skills: candidate.skills, yearsExperience: Double(1)
  },
  status: "submitted",
  statusHistory: [{ status: "submitted", at: now }],
  interviews: [],
  appliedAt: now,
  updatedAt: now
}, { writeConcern: { w: "majority" } });

db.vacancies.updateOne(
  { _id: vacancy._id },
  { $inc: { "stats.applications": 1 }, $max: { "stats.lastApplicationAt": now } }
);
printjson({ insertedId: result.insertedId, candidate: candidate.fullName, status: "submitted" });
