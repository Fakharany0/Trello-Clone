# How to Run the Project

## 1. Prerequisites

- Node.js
- npm
- Git
- MongoDB Atlas connection string


## 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and add:

```env
MONGO_URI=your_connection_string
```

Test the database connection:

```bash
node testDB.js
```

If the connection is successful, the script will display
the number of documents in each collection as follows:

MongoDB connected successfully
Database: trelloDB
users: 3 documents
boards: 1 documents
lists: 3 documents
cards: 4 documents
comments: 3 documents
invitations: 1 documents
Database read test passed successfully

## 4. Frontend Setup

Navigate to the frontend folder:

```bash
cd ../frontend
npm install
npm run dev
```

Open the localhost URL displayed in the terminal.

## Notes

- Do not upload the `.env` file to GitHub.
- MongoDB does not need to be installed locally.
- The database is hosted on MongoDB Atlas and shared
  between all team members.
