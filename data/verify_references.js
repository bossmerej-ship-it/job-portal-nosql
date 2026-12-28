// JavaScript | Job Portal | mongosh | MongoDB 8.x

function verify_reference(source, field, target) {
  const orphans = db.getCollection(source).aggregate([
    { $lookup: {
      from: target,
      localField: field,
      foreignField: "_id",
      as: "linked"
    } },
    { $match: { "linked.0": { $exists: false } } },
    { $count: "count" }
  ]).toArray();

  const count = orphans[0]?.count ?? 0;
  print(`${source}.${field} -> ${target}: ${count} broken references`);
  if (count > 0) throw Error("Generated data contains broken references.");
}

verify_reference("vacancies", "company._id", "companies");
verify_reference("applications", "company._id", "companies");
verify_reference("applications", "vacancy._id", "vacancies");
verify_reference("applications", "candidate._id", "candidates");
