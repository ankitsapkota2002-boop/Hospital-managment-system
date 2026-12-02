# UELCARE – Smart Hospital Management System

A React and Vite hospital management dashboard with a responsive sign-in page and 13 operational modules. The app runs entirely in the browser with bundled sample data; newly added records are saved in local storage.

## Run locally

```bash
npm install
npm run dev
```

Vite prints the local URL after startup. To create a production build:

```bash
npm run build
npm run preview
```

## Features

- Login screen and dashboard for hospital operations
- Patient, doctor, appointment, staff, beds and wards, pharmacy, laboratory, billing, emergency, reporting, notifications, permissions, and settings modules
- Search and add-record workflows
- Browser local storage for sign-in state and added records

This repository contains the frontend only. Sample data is in `src/data/hms.json`.
