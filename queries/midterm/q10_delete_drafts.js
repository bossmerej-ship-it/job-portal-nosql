// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 9. Can the recruiter remove the two unused demo drafts?
const drafts = db.vacancies.find({
  title: { $in: ["Midterm Demo: Support Developer", "Midterm Demo: Software Tester"] },
  status: "draft",
  "stats.applications": 0
}, { _id: 1 }).toArray();

const ids = drafts.map(draft => draft._id);
const referenced_ids = db.applications.distinct("vacancy._id", { "vacancy._id": { $in: ids } });
const unused_ids = ids.filter(id => !referenced_ids.some(reference => reference.equals(id)));
const result = db.vacancies.deleteMany({ _id: { $in: unused_ids }, status: "draft" });
printjson({ deletedDrafts: result.deletedCount });
