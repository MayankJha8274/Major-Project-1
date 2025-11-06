const express = require('express');
const router = express.Router({mergeParams : true} ) ;
const wrapAsync = require('../utils/wrapAsync.js');
const ExpressError = require('../utils/ExpressError.js');
const listing = require('../models/listing.js');
const { validateReview, isLoggedIn, isReviewAuthor } = require("../middleware.js");

const reviewController = require('../controllers/reviews.js');
const review = require('../models/review.js');


// Post reviewRoute
router.post("/", isLoggedIn, validateReview, wrapAsync(reviewController.createReview) );

// delete review route
router.delete("/:reviewId" , isLoggedIn, isReviewAuthor, wrapAsync(reviewController.destroyReview) );

module.exports = router ;