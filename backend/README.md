# UELCARE backend

CN5006 Hospital Management System. This folder can sit beside the existing React source in the UELCARE repository.

## Run on a development machine

Use Node.js 20.19 or later and a running MongoDB instance. From this folder:

```sh
npm install
cp .env.example .env
npm run import:patients -- "$HOME/Downloads/UKHospitalData.csv"
npm start
```

On other machines, pass the local path to the coursework CSV. The default database is `uelcare` and the collection is `PatientData`. For an authorized MongoDB deployment, set its URI in `.env`. The API listens on the local loopback interface. Keep the source CSV and database credentials outside the repository. `npm test` runs the input validation tests.

The importer checks the header, all patient records, and duplicate IDs before connecting. UK dates are interpreted as day, month, year. Running the import again adds missing records and preserves records already in the selected collection. Use a separate test database to verify deletion and update workflows.

## API routes

| Brief task | Method | Route | Input |
| --- | --- | --- | --- |
| Connection check | GET | `/api/health` | None |
| Department selector | GET | `/api/departments` | None |
| 1.5 | POST | `/api/patients` | JSON object with all 12 CSV fields |
| 1.6 | POST | `/api/patients/:patientId/update` | One or more editable patient fields as JSON |
| 1.7 | POST | `/api/patients/delete` | JSON with `City` and `Status` |
| 1.8 | GET | `/api/reports/department` | `department` query parameter |
| 1.9 | GET | `/api/reports/long-stays` | `department` and `minimumDays` query parameters |
| 1.10 | GET | `/api/reports/treatment-cost` | `department` and `threshold` query parameters |
| 1.11 | GET | `/api/reports/departments` | None |

The delete route uses both filters and deletes one matching record in PatientID order, following frontend task 2.4. Both threshold reports use a strict greater-than comparison. The treatment cost report compares the department average with the threshold, then returns all 12 fields for all records in that department if the average qualifies. The long stay report orders by PatientID before limiting the result to ten.

## Verify the database and API

Run `npm run verify:backend` after importing the CSV. It checks the collection, BSON field types, unique PatientID index and department totals. It exercises all seven required routes with an isolated temporary record. It removes only that test record and checks that the coursework record count is restored.

For the Intel Mac setup with the official MongoDB 7.0.24 archive in Downloads, run `bash scripts/run-local-macos.sh` from this folder in Terminal. The script starts a dedicated local MongoDB instance on port 27018, validates and imports the CSV, runs verification and starts the API. Database files and logs are kept in the ignored `.local-mongodb` directory. Quit the API with Control+C. To stop the dedicated MongoDB process from this folder, run `kill -TERM "$(cat .local-mongodb/mongod.pid)"` while it is running.
