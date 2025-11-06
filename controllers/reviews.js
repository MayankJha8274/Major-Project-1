const listing = require('../models/listing.js') ;
const Review = require('../models/review.js');

module.exports.createReview = async ( req , res ) => {
    let foundListing = await listing.findById(req.params.id) ;
    let newReview = new Review(req.body.review) ;
    newReview.author = req.user._id ;
    foundListing.reviews.push(newReview) ;
    console.log(newReview) ;
    await newReview.save() ;
    await foundListing.save() ;

    console.log("new review saved") ;
    req.flash("success", "New Review created!");
    res.redirect(`/listings/${foundListing._id}`) ;
};

module.exports.destroyReview = async (req , res) => {
    let { id , reviewId } = req.params ;

    await listing.findByIdAndUpdate(id , { $pull: { reviews: reviewId } } ) ;
    await Review.findByIdAndDelete(reviewId) ;
    req.flash("success", "Review Deleted!");
    res.redirect(`/listings/${id}`) ;

};