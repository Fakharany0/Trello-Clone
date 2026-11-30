require("dotenv").config();
const mongoose = require("mongoose");

async function testDatabase() {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("Set MONGO_URI in your .env file first.");
        }

        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
            autoCreate: false,
            autoIndex: false
        });

        console.log("MongoDB connected successfully");

        const db = mongoose.connection.db;
        console.log("Database:", db.databaseName);

        if (db.databaseName !== "trelloDB") {
            throw new Error("Expected trelloDB. Check your connection string.");
        }

        const collections = [
            "users",
            "boards",
            "lists",
            "cards",
            "comments",
            "invitations"
        ];

        const existing = await db.listCollections(
            {}, { nameOnly: true }
        ).toArray();

        const names = existing.map(collection => collection.name);

        for (const name of collections) {
            if (!names.includes(name)) {
                throw new Error(`Collection not found: ${name}`);
            }

            const count = await db.collection(name).countDocuments();
            console.log(`${name}: ${count} documents`);
        }

        console.log("Database read test passed successfully");

    } catch (error) {
        console.error("Database test failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

testDatabase();