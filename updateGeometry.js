// Run this script to add coordinates to existing listings
// Usage: node updateGeometry.js

if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const mongoose = require('mongoose');
const Listing = require('./models/listing.js');
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function updateListings() {
    try {
        await mongoose.connect(MONGO_URL);
        console.log("Connected to DB");

        const listings = await Listing.find({});
        console.log(`Found ${listings.length} listings`);

        for (let listing of listings) {
            if (!listing.geometry || !listing.geometry.coordinates || listing.geometry.coordinates.length === 0) {
                console.log(`\nUpdating: ${listing.title}`);
                
                try {
                    let response = await geocodingClient.forwardGeocode({
                        query: `${listing.location}, ${listing.country}`,
                        limit: 1
                    }).send();

                    if (response.body.features.length > 0) {
                        listing.geometry = response.body.features[0].geometry;
                        await listing.save();
                        console.log(`✅ Updated ${listing.title} with coordinates:`, listing.geometry.coordinates);
                    } else {
                        console.log(`❌ No coordinates found for ${listing.title}`);
                    }
                } catch (err) {
                    console.log(`❌ Error geocoding ${listing.title}:`, err.message);
                }
            } else {
                console.log(`✓ ${listing.title} already has coordinates`);
            }
        }

        console.log("\n✅ All listings updated!");
        mongoose.connection.close();
    } catch (err) {
        console.error("Error:", err);
        mongoose.connection.close();
    }
}

updateListings();
