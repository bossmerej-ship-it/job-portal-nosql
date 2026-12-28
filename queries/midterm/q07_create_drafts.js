// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 9. Can the recruiter save two unpublished vacancies together?
const company = db.companies.findOne({ name: "Steppe Studio 1" });
const draft = {
  company: { _id: company._id, name: company.name, verified: company.verified },
  description: "Draft vacancy for the recruitment demo.",
  city: company.city,
  workFormat: "hybrid",
  employmentType: "full-time",
  level: "junior",
  skills: ["JavaScript", "Git", "SQL"],
  status: "draft",
  stats: { applications: 0 }
};

const result = db.vacancies.insertMany([
  { ...draft, title: "Midterm Demo: Support Developer" },
  { ...draft, title: "Midterm Demo: Software Tester" }
]);
printjson(result);
