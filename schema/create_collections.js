// JavaScript | Job Portal | mongosh | MongoDB 8.x

const object_id = { bsonType: "objectId" };
const date = { bsonType: "date" };
const text = { bsonType: "string", minLength: 1 };
const city = text;
const email = { bsonType: "string", pattern: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$" };
const positive_integer = { bsonType: "number", multipleOf: 1, minimum: 1 };
const application_status = {
  enum: ["submitted", "viewed", "interview", "offer", "hired", "rejected", "withdrawn"]
};

function document_schema(required, properties) {
  return { bsonType: "object", required, properties, additionalProperties: false };
}

function skill_list(min_items, max_items) {
  return {
    bsonType: "array", minItems: min_items, maxItems: max_items,
    uniqueItems: true, items: text
  };
}

const companies = document_schema(
  ["_id", "name", "industry", "size", "city", "contactEmail", "verified", "createdAt"],
  {
    _id: object_id,
    name: { bsonType: "string", minLength: 2, maxLength: 100 },
    industry: { enum: ["IT", "finance", "retail", "education", "logistics", "other"] },
    size: { enum: ["1-10", "11-50", "51-200", "201-1000", "1000+"] },
    city,
    description: { bsonType: "string", maxLength: 3000 },
    website: { bsonType: "string", pattern: "^https?://[^\\s/]+(?:[/?#][^\\s]*)?$" },
    contactEmail: email,
    verified: { bsonType: "bool" },
    createdAt: date
  }
);

const vacancies = document_schema(
  ["_id", "company", "title", "description", "city", "workFormat",
    "employmentType", "level", "skills", "status", "stats"],
  {
    _id: object_id,
    company: document_schema(["_id", "name", "verified"], {
      _id: object_id, name: text, verified: { bsonType: "bool" }
    }),
    title: { bsonType: "string", minLength: 3, maxLength: 120 },
    description: { bsonType: "string", maxLength: 5000 },
    city,
    workFormat: { enum: ["office", "remote", "hybrid"] },
    employmentType: { enum: ["full-time", "part-time", "internship", "contract"] },
    level: { enum: ["intern", "junior", "middle", "senior", "lead"] },
    salary: document_schema(["min", "max", "currency"], {
      min: positive_integer, max: positive_integer, currency: { enum: ["KZT", "USD"] }
    }),
    skills: skill_list(3, 15),
    status: { enum: ["draft", "open", "closed"] },
    publishedAt: date,
    expiresAt: date,
    stats: document_schema(["applications"], {
      applications: { bsonType: "number", multipleOf: 1, minimum: 0 },
      lastApplicationAt: date
    })
  }
);

const candidates = document_schema(
  ["_id", "fullName", "email", "city", "headline", "skills", "experience",
    "education", "visible", "createdAt", "updatedAt"],
  {
    _id: object_id,
    fullName: { bsonType: "string", minLength: 2, maxLength: 100 },
    email,
    phone: { bsonType: "string", pattern: "^\\+[0-9][0-9 ()-]*[0-9]$" },
    city,
    headline: { bsonType: "string", maxLength: 120 },
    skills: skill_list(0, 30),
    experience: {
      bsonType: "array",
      maxItems: 15,
      items: document_schema(["company", "position", "from", "to"], {
        company: text, position: text, from: date,
        to: { bsonType: ["date", "null"] }, description: { bsonType: "string" }
      })
    },
    education: {
      bsonType: "array",
      maxItems: 5,
      items: document_schema(["university", "degree", "field", "year"], {
        university: text, degree: text, field: text,
        year: { bsonType: "number", multipleOf: 1, minimum: 1960, maximum: 2040 }
      })
    },
    expectedSalary: positive_integer,
    visible: { bsonType: "bool" },
    createdAt: date,
    updatedAt: date
  }
);

const applications = document_schema(
  ["_id", "vacancy", "company", "candidate", "status", "statusHistory",
    "interviews", "appliedAt", "updatedAt"],
  {
    _id: object_id,
    vacancy: document_schema(["_id", "title"], { _id: object_id, title: text }),
    company: document_schema(["_id", "name"], { _id: object_id, name: text }),
    candidate: document_schema(["_id", "fullName", "headline", "yearsExperience", "skills"], {
      _id: object_id,
      fullName: text,
      headline: { bsonType: "string", maxLength: 120 },
      yearsExperience: { bsonType: "double", minimum: 0 },
      skills: skill_list(0, 30)
    }),
    coverLetter: { bsonType: "string", maxLength: 2000 },
    expectedSalary: positive_integer,
    status: application_status,
    statusHistory: {
      bsonType: "array",
      minItems: 1,
      maxItems: 10,
      items: document_schema(["status", "at"], { status: application_status, at: date })
    },
    interviews: {
      bsonType: "array",
      maxItems: 5,
      items: document_schema(
        ["type", "format", "scheduledAt", "durationMin", "interviewer", "result"],
        {
          type: { enum: ["hr", "technical", "final"] },
          format: { enum: ["online", "onsite"] },
          scheduledAt: date,
          durationMin: { bsonType: "number", multipleOf: 1, minimum: 15, maximum: 240 },
          interviewer: text,
          result: { enum: ["pending", "passed", "failed"] }
        }
      )
    },
    appliedAt: date,
    updatedAt: date
  }
);

// Use query expressions for rules that compare two fields in the same document.
const vacancy_rules = [
  { $or: [
    { status: { $ne: "open" } },
    { publishedAt: { $exists: true }, expiresAt: { $exists: true } }
  ] },
  { $or: [
    { salary: { $exists: false } },
    { $expr: { $lte: ["$salary.min", "$salary.max"] } }
  ] },
  { $expr: {
    $cond: [
      { $and: [
        { $eq: [{ $type: "$publishedAt" }, "date"] },
        { $eq: [{ $type: "$expiresAt" }, "date"] }
      ] },
      { $eq: [{ $subtract: ["$expiresAt", "$publishedAt"] }, 45 * 24 * 60 * 60 * 1000] },
      true
    ]
  } }
];

db.createCollection("companies", {
  validator: { $jsonSchema: companies, $expr: { $lte: ["$createdAt", "$$NOW"] } },
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("vacancies", {
  validator: { $jsonSchema: vacancies, $and: vacancy_rules },
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("candidates", {
  validator: { $jsonSchema: candidates, $expr: { $gte: ["$updatedAt", "$createdAt"] } },
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("applications", {
  validator: { $jsonSchema: applications, $expr: { $gte: ["$updatedAt", "$appliedAt"] } },
  validationLevel: "strict",
  validationAction: "error"
});

// Keep business keys unique even if two requests arrive at the same time.
db.candidates.createIndex({ email: 1 }, { unique: true });
db.applications.createIndex({ "vacancy._id": 1, "candidate._id": 1 }, { unique: true });
