// JavaScript | Job Portal | mongosh | MongoDB 8.x
// A3 operation 10 support. How do we keep employer names consistent after a company rename?
const company = db.companies.findOne({ name: { $in: ["Steppe Studio 1", "Steppe Tech"] } });
const new_name = "Steppe Tech";
const company_result = db.companies.updateOne({ _id: company._id }, { $set: { name: new_name } });
const filter = { "company._id": company._id };
const update = { $set: { "company.name": new_name } };
const vacancies_result = db.vacancies.updateMany(filter, update);
const applications_result = db.applications.updateMany(filter, update);

printjson({
  company: company_result.modifiedCount,
  vacancies: vacancies_result.modifiedCount,
  applications: applications_result.modifiedCount
});
