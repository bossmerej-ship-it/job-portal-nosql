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
