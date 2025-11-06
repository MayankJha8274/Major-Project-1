const express = require('express');
const router = express.Router();
const listing = require('../models/listing.js');
const wrapAsync = require('../utils/wrapAsync.js');
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const multer = require('multer');
const { storage } = require('../cloudConfig.js');
const upload = multer({ storage });

const listingController = require('../controllers/listing.js');

// Search route
router.get("/search", wrapAsync(listingController.searchListings));

router.route("/")
.get( wrapAsync(listingController.index))
.post(isLoggedIn, upload.single('listing[image]'), wrapAsync(listingController.createNewListing));

// new route
router.get("/new" , isLoggedIn , listingController.renderNewForm );

router.route("/:id")
.get(wrapAsync(listingController.showListing))
.put(isLoggedIn, isOwner, upload.single('listing[image]'), wrapAsync(listingController.updateListing))
.delete(isLoggedIn , isOwner, wrapAsync(listingController.destroyListing));


// INDEX ROUTE - GET /listings
// router.get("/", wrapAsync(listingController.index));

// show route
// router.get("/:id" , wrapAsync(listingController.showListing));

//create route
// router.post("/", isLoggedIn , validateListing, wrapAsync(listingController.createNewListing));

// // API route for creating listings via JSON (better for Postman)
// router.post("/api/listings", wrapAsync(async (req, res) => {
//     let result = listingSchema.validate(req.body) ;
//     console.log("Validation result:", result) ; 
//     if (result.error) {
//         return res.status(400).json({ 
//             success: false, 
//             error: result.error.details.map(detail => detail.message).join(', ') 
//         });
//     }
//     if (!req.body.listing) {
//         return res.status(400).json({ success: false, error: "Invalid listing data" });
//     }
    
//     const newlisting = new listing(req.body.listing) ;
//     await newlisting.save() ; 
//     res.status(201).json({ success: true, data: newlisting });
// }));

//edit route
router.get("/:id/edit" , isLoggedIn , isOwner, wrapAsync(listingController.renderEditForm) ) ;

//update route
// router.put("/:id", isLoggedIn , isOwner, validateListing, wrapAsync(listingController.updateListing) );

//delete route
// router.delete("/:id" , isLoggedIn , isOwner,  wrapAsync(listingController.destroyListing) );

module.exports = router ;
