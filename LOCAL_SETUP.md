# Run UELCARE with MongoDB

Install Node.js 22 and start MongoDB Community Server locally. Obtain the coursework CSV separately and put it in the repository root as `UKHospitalData.csv`.

From the repository root, install the frontend and backend packages and build the frontend:

```sh
npm ci
npm run build
npm --prefix backend ci
```

In Windows PowerShell, use `npm.cmd` in place of `npm`. Copy `backend/.env.example` to `backend/.env` and adjust the local MongoDB connection string if needed. Then import the coursework data:

```sh
npm --prefix backend run import:patients -- "./UKHospitalData.csv"
npm --prefix backend start
```

After the first import, run only the start command on subsequent launches. Open [http://127.0.0.1:3001](http://127.0.0.1:3001) and select **Open coursework demo**. Patients and Reports use the MongoDB database. The other screens show the original sample data.

Run `npm --prefix backend test` for unit checks or `npm --prefix backend run verify:backend` with the application running and the coursework data imported.
