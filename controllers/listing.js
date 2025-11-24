const listing = require('../models/listing.js');
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;

// Only create geocoding client if MAP_TOKEN is provided and valid
let geocodingClient = null;
if (mapToken && mapToken !== 'your_mapbox_access_token_here') {
    try {
        geocodingClient = mbxGeocoding({ accessToken: mapToken });
    } catch (error) {
        console.warn('⚠️  Warning: Invalid Mapbox token. Geocoding features will be disabled.');
    }
}

module.exports.index = async (req, res) => {
    const alllistings = await listing.find({});
    const sampleData = require('../init/data.js').data;
    res.render("listings/index", { alllistings, sampleData });
};

module.exports.renderNewForm = (req , res) => {
    res.render("listings/new.ejs") ;        
};

module.exports.showListing = async (req , res) => {
    let { id } = req.params ;
    const alllisting = await listing.findById(id).populate({path: "reviews" , populate: {path: "author"}}).populate("owner") ;

    if (!alllisting) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }
    
    console.log(alllisting) ;
    res.render("listings/show" , { alllisting, mapToken: process.env.MAP_TOKEN }) ;

}

module.exports.createNewListing = async (req, res, next) => {
        let listingData = req.body.listing;
        
        const newlisting = new listing(listingData);
        
        // Handle uploaded file
        if (req.file) {
            let url = req.file.path;
            let filename = req.file.filename;
            newlisting.image = { url, filename };
        }
        
        newlisting.owner = req.user._id; // set the owner to the logged-in user
        
        // Only attempt geocoding if client is available
        if (geocodingClient) {
            try {
                let response = await geocodingClient.forwardGeocode({
                    query: `${listingData.location}, ${listingData.country}`,
                    limit: 1
                }).send();
                
                if (response.body.features && response.body.features.length > 0) {
                    newlisting.geometry = response.body.features[0].geometry;
                }
            } catch (error) {
                console.warn('⚠️  Geocoding failed:', error.message);
            }
        }
        
        await newlisting.save();
        req.flash("success", "New Listing created successfully!");
        res.redirect("/listings");
}

module.exports.renderEditForm = async (req , res) => {
    let { id } = req.params ;
    const listingData = await listing.findById(id) ;

     if (!listingData) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    res.render("listings/edit.ejs" , { listing: listingData }) ;
}

module.exports.updateListing = async ( req , res ) => {
    let {id} = req.params ;
    let listingData = req.body.listing;
    
    // Handle uploaded file (only update image if new file is uploaded)
    if (req.file) {
        listingData.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    }
    
    // Update geocoding if location changed and geocoding client is available
    if (geocodingClient && (listingData.location || listingData.country)) {
        try {
            let response = await geocodingClient.forwardGeocode({
                query: `${listingData.location}, ${listingData.country}`,
                limit: 1
            }).send();
            
            if (response.body.features && response.body.features.length > 0) {
                listingData.geometry = response.body.features[0].geometry;
            }
        } catch (error) {
            console.warn('⚠️  Geocoding failed:', error.message);
        }
    }
    
    await listing.findByIdAndUpdate(id, listingData);
    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
}

module.exports.destroyListing = async (req , res) => {
    let {id} = req.params ;
    let deletedlisting = await listing.findByIdAndDelete(id) ;
    console.log(deletedlisting) ;
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings") ;
}

module.exports.searchListings = async (req, res) => {
    const searchQuery = req.query.q || "";
    
    if (!searchQuery.trim()) {
        req.flash("error", "Please enter a search term!");
        return res.redirect("/listings");
    }
    
    // Search in title, description, location, and country fields
    const alllistings = await listing.find({
        $or: [
            { title: { $regex: searchQuery, $options: 'i' } },
            { description: { $regex: searchQuery, $options: 'i' } },
            { location: { $regex: searchQuery, $options: 'i' } },
            { country: { $regex: searchQuery, $options: 'i' } }
        ]
    });
    
    const sampleData = require('../init/data.js').data;
    
    if (alllistings.length === 0) {
        req.flash("error", `No listings found for "${searchQuery}"`);
        return res.redirect("/listings");
    }
    
    req.flash("success", `Found ${alllistings.length} listing(s) for "${searchQuery}"`);
    res.render("listings/index", { alllistings, sampleData });
}
