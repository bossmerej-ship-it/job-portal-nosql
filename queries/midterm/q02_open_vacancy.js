// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 2. What are the latest vacancy details and the employer's contact?
const vacancy = db.vacancies.findOne({ status: "open" }, {}, { sort: { publishedAt: -1 } });
const employer = db.companies.findOne(
  { _id: vacancy.company._id },
  { _id: 0, contactEmail: 1 }
);

printjson({ title: vacancy.title, company: vacancy.company.name,
  applications: vacancy.stats.applications, contact: employer.contactEmail });
