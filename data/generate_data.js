// JavaScript | Job Portal | Node.js | MongoDB 8.x

const fs = require("node:fs");
const path = require("node:path");
const { BSON, ObjectId } = require("mongodb");

const cities = ["Astana", "Almaty", "Shymkent", "Karaganda"];
const industries = ["IT", "finance", "retail", "education", "logistics"];
const roles = [
  { title: "Node.js Developer", skills: ["Node.js", "JavaScript", "MongoDB"] },
  { title: "Data Analyst", skills: ["Python", "SQL", "Excel"] },
  { title: "Frontend Developer", skills: ["JavaScript", "React", "CSS"] },
  { title: "QA Engineer", skills: ["Postman", "SQL", "Git"] }
];
const first_names = ["Aliya", "Dana", "Amina", "Dias", "Arman", "Nurlan"];
const last_names = [
  "Serikova", "Omarova", "Sadykova", "Iskakova", "Karimova",
  "Tulegenov", "Akhmetov", "Nurgaliyev", "Saparov", "Kassenov"
];

function make_id(collection_number, index) {
  const value = collection_number * 10000 + index;
  return new ObjectId(value.toString(16).padStart(24, "0"));
}

function add_days(date, days) {
  return new Date(date.getTime() + days * 86400000);
}

const start_date = new Date("2026-08-01T09:00:00Z");
const sizes = ["1-10", "11-50", "51-200", "201-1000"];
const companies = Array.from({ length: 24 }, (_, index) => {
  const number = index + 1;
  return {
    _id: make_id(1, index),
    name: `Steppe Studio ${number}`,
    industry: industries[index % industries.length],
    size: sizes[index % sizes.length],
    city: cities[index % cities.length],
    contactEmail: `hiring-${number}@example.com`,
    verified: index % 5 !== 0,
    createdAt: add_days(start_date, -60 - index)
  };
});

const candidates = Array.from({ length: 60 }, (_, index) => {
  const role = roles[index % roles.length];
  const created_at = add_days(start_date, -(index + 1));
  return {
    _id: make_id(2, index),
    fullName: `${first_names[index % first_names.length]} ${last_names[Math.floor(index / first_names.length)]}`,
    email: `candidate-${index + 1}@example.com`,
    city: cities[index % cities.length],
    headline: `Junior ${role.title}`,
    skills: role.skills,
    experience: [{
      company: "Steppe Training Lab",
      position: `${role.title} Intern`,
      from: add_days(created_at, -365),
      to: created_at
    }],
    education: [{ university: "Astana IT University", degree: "Bachelor", field: "IT", year: 2026 }],
    expectedSalary: 300000 + (index % 7) * 25000,
    visible: index % 10 !== 0,
    createdAt: created_at,
    updatedAt: add_days(created_at, 10)
  };
});

const applications = [];
const vacancies = Array.from({ length: 144 }, (_, index) => {
  const company = companies[index % companies.length];
  const role = roles[Math.floor(index / cities.length) % roles.length];
  const published_at = add_days(start_date, index);
  const vacancy = {
    _id: make_id(3, index),
    company: { _id: company._id, name: company.name, verified: company.verified },
    title: role.title,
    description: `Join the ${role.title.toLowerCase()} team and support client projects.`,
    city: company.city,
    workFormat: ["office", "hybrid", "remote"][index % 3],
    employmentType: "full-time",
    level: ["junior", "middle"][index % 2],
    salary: { min: 320000 + (index % 8) * 25000, max: 520000 + (index % 8) * 25000, currency: "KZT" },
    skills: role.skills,
    status: index >= 110 ? "open" : "closed",
    publishedAt: published_at,
    expiresAt: add_days(published_at, 45),
    stats: { applications: 0 }
  };

  // A few popular vacancies receive 12 applications, most receive 1 or 3.
  const popularity = index % 12;
  const application_count = popularity === 0 ? 12 : popularity < 5 ? 3 : 1;

  for (let offset = 0; offset < application_count; offset++) {
    const candidate = candidates[(index * 7 + offset * 11) % candidates.length];
    const applied_at = add_days(published_at, offset + 1);
    const interviewed = offset % 4 === 3;
    const updated_at = interviewed ? add_days(applied_at, 2) : applied_at;
    const status_history = [{ status: "submitted", at: applied_at }];
    const interviews = [];

    if (interviewed) {
      status_history.push({ status: "interview", at: updated_at });
      interviews.push({
        type: "technical",
        format: "online",
        scheduledAt: add_days(updated_at, 4),
        durationMin: 45,
        interviewer: "Hiring team",
        result: "pending"
      });
    }

    applications.push({
      _id: make_id(4, applications.length),
      vacancy: { _id: vacancy._id, title: vacancy.title },
      company: { _id: company._id, name: company.name },
      candidate: {
        _id: candidate._id, fullName: candidate.fullName, headline: candidate.headline,
        yearsExperience: 1.5, skills: candidate.skills
      },
      expectedSalary: candidate.expectedSalary,
      status: interviewed ? "interview" : "submitted",
      statusHistory: status_history,
      interviews,
      appliedAt: applied_at,
      updatedAt: updated_at
    });
    vacancy.stats.applications++;
    vacancy.stats.lastApplicationAt = applied_at;
  }

  return vacancy;
});

const output_dir = path.join(__dirname, "generated");
fs.mkdirSync(output_dir, { recursive: true });

for (const [name, documents] of Object.entries({ companies, candidates, vacancies, applications })) {
  const file = path.join(output_dir, `${name}.json`);
  fs.writeFileSync(file, BSON.EJSON.stringify(documents, null, 2, { relaxed: false }) + "\n");
  console.log(`${name}: ${documents.length} documents generated`);
}
