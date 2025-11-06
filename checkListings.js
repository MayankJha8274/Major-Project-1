// Check listing data
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const mongoose = require('mongoose');
const Listing = require('./models/listing.js');

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function checkListings() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log("Connected to DB");

        const listings = await Listing.find({}).limit(5);
        
        listings.forEach(listing => {
            console.log('\n---');
            console.log('Title:', listing.title);
            console.log('Location:', listing.location, ',', listing.country);
            console.log('Geometry:', JSON.stringify(listing.geometry, null, 2));
        });

        mongoose.connection.close();
    } catch (err) {
        console.error("Error:", err);
        mongoose.connection.close();
    }
}

checkListings();
