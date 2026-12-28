// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 1. Which open Node.js jobs in Astana have a salary range that overlaps our budget?
const jobs = db.vacancies.find(
  {
    $and: [
      { status: "open", city: "Astana", skills: { $in: ["Node.js"] } },
      { "salary.currency": "KZT", "salary.max": { $gt: 450000 }, "salary.min": { $lte: 500000 } }
    ]
  },
  { _id: 0, title: 1, "company.name": 1, salary: 1 }
).sort({ publishedAt: -1, _id: 1 }).limit(3).toArray();

printjson(jobs);
