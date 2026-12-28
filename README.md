# Job Portal: MongoDB data model

Semester project for Advanced Databases (NoSQL), topic 11.

**Team:** Merey Kuatbay, Maxim Samarin, Timur Naumov  
**Group:** SE-2537

## Assignment 3

- `docs/a3/` - ERD and CRD (PNG and editable draw.io files)
- `data/samples/` - one sample document per collection, in Extended JSON

Collections: `companies`, `vacancies`, `candidates`, `applications`.

### Try the sample queries

With MongoDB Community Server 8.x running locally, create the validated collections
and import the Assignment 3 samples into a fresh database. The commands use
`mongosh` and `mongoimport` from MongoDB Database Tools.

```sh
mongosh job_portal_a3 --file schema/create_collections.js

for collection in companies vacancies candidates applications; do
  mongoimport --db job_portal_a3 --collection "$collection" \
    --file "data/samples/$collection.json"
done

mongosh job_portal_a3 --file docs/a3/queries.js
```

The queries show the Astana vacancy search in KZT, the sample vacancy page,
and Aliya Serikova's application history. The sample already includes Aliya's
application for that vacancy. With the planned unique index on
`vacancy._id` and `candidate._id`, repeating that application would test
duplicate rejection. Use a different candidate to demonstrate a successful insert.

## Midterm data and Node.js demo

Tested with MongoDB Community Server 8.0.40, mongosh 2.14.3, MongoDB Database
Tools 100.16.1 and Node.js 25.8.1. Start MongoDB and use an empty
`job_portal_midterm` database.

```sh
npm ci
cp .env.example .env
set -a
. ./.env
set +a

mongosh "$MONGODB_URI/job_portal_midterm" --file schema/create_collections.js
npm run generate

for collection in companies vacancies; do
  mongoimport --uri "$MONGODB_URI" --db job_portal_midterm --collection "$collection" \
    --file "data/generated/$collection.json" --jsonArray --stopOnError
done

npm run seed
mongosh "$MONGODB_URI/job_portal_midterm" --file data/verify_references.js
npm run demo
```

The local URI in `.env.example` is a server URI without a database name.
The generator always creates the same fictional data: 24 companies, 60
candidates, 144 vacancies and 372 applications. Activity spans several months,
and a few vacancies attract more applications than the rest. Companies and
vacancies load through `mongoimport`; candidates and applications load through
`insertMany`. The reference check uses `$lookup` and fails if a target is missing.

The Node.js demo selects an open vacancy, reads its latest submitted application
(operation 4) and marks it viewed (operation 6). It updates the status and history
in one write. The demo changes the database, so use the local seed database.

### Run the ten CRUD queries

Run these in order on the freshly seeded local database. The commands create
one application, update its status, rename one sample company and delete two
unpublished demo drafts.

```sh
for file in queries/midterm/q*.js; do
  mongosh "$MONGODB_URI/job_portal_midterm" --file "$file" || break
done
mongosh "$MONGODB_URI/job_portal_midterm" --file data/verify_references.js
```

Q08 uses the same company ID to update the source document and both copies.
If a later write fails, they can temporarily disagree. Run Q08 again to finish
the rename. The same `$set` operations can safely run more than once.
