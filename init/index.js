const mongoose = require("mongoose");
const initdata = require("./data.js");
const listing = require("../models/listing.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust"

async function main() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log("connected to DB");

        // seed DB after successful connection
        await initDB();
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

const initDB = async () => {
    await listing.deleteMany({});
    
    // map incoming sample data to the schema expected by the listing model
    const docs = initdata.data.map(item => ({
        title: item.title,
        description: item.description,
        image: item.image && item.image.url ? { url: item.image.url, filename: item.image.filename } : undefined,
        price: item.price,
        location: item.location,
        country: item.country,
        owner: '6900d93581a4a4d2b3871a96'
    }));

    await listing.insertMany(docs);
    console.log("data was initialized");
};

main();