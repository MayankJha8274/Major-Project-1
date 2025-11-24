if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config();
}

const express = require('express');
const app = express();
// (debug wrappers removed) normal route registration follows
const mongoose = require('mongoose');
const listing = require('./models/listing.js');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require("ejs-mate");
const wrapAsync = require('./utils/wrapAsync.js');
const ExpressError = require('./utils/ExpressError.js');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');

const listings = require('./routes/listing.js');
const reviews = require('./routes/review.js');
const userRouter = require('./routes/user.js');

const dbUrl = process.env.ATLASDB_URL;

if (!dbUrl) {
    console.error("❌ ERROR: ATLASDB_URL is not defined in .env file!");
    process.exit(1);
}

console.log("🔄 Connecting to MongoDB Atlas...");

main()
 .then(() => { 
    console.log("✅ Successfully connected to MongoDB Atlas!") ;
 })
 .catch((err) => {
    console.error("\n❌ MongoDB Atlas connection error:");
    console.error("   Error:", err.message);
    console.error("\n🔧 Possible solutions:");
    console.error("   1. Go to https://cloud.mongodb.com");
    console.error("   2. Click 'Network Access' in left sidebar");
    console.error("   3. Click 'Add IP Address'");
    console.error("   4. Choose 'Allow Access from Anywhere' (for development)");
    console.error("   5. Click 'Confirm' and wait 1-2 minutes\n");
    // Don't exit - let server continue running
 });

async function main() {
    await mongoose.connect(dbUrl) ;
}

app.set("view engine" , "ejs") ;
app.set("views" , path.join(__dirname , "/views")) ;
app.use(express.json()) ;
app.use(express.urlencoded({ extended: true })) ;
app.use(methodOverride('_method')) ;
app.engine('ejs' , ejsMate) ;
app.use(express.static(path.join(__dirname, "/public"))) ;

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600 // time period in seconds
});

store.on("error" , (err) => {
    console.log("Session store error" , err) ;
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000 ,
        maxAge: 7 * 24 * 60 * 60 * 1000 ,
        httpOnly: true ,
    }
}

//home route
// app.get( "/" , (req, res) => {
//     console.log("Home route accessed");
//     res.send("Hi, I am root") ;
// });

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currentUser = req.user;
    next();
});

// Home route - redirect to listings
app.get("/", (req, res) => {
    res.redirect("/listings");
});

// API route to test from Postman - returns JSON
app.get("/api/listings" , wrapAsync(async (req , res) => {
    const alllistings = await listing.find({}) ;
    res.json({ success: true, data: alllistings }); 
}));

// const validateListing = (req, res, next) => {
//         let {error} = listingSchema.validate(req.body) ;
//         if (error) {
//             let errMsg = error.details.map(el => el.message).join(',') ;
//             throw new ExpressError(400, errMsg) ;
//         } else {
//             next() ;
//         }
// };


// Use the listings router for all /listings routes
app.use("/listings", listings);

// Reviews
app.use("/listings/:id/reviews" , reviews) ; 

// User routes
app.use("/", userRouter); 

// app.get( "/testlisting" , async (req , res) => {
//     let samplelisting = new listing({
//         title: "Beautiful Beach House",
//         description: "A lovely beach house with stunning ocean views.",
//         price: 1200,
//         location: "calangute, Goa",
//         country: "India",
//     });

//     await samplelisting.save();
//     console.log("sample was saved") ;
//     res.send("successful testing") ;
// });

// catch-all 404 handler
app.use((req, res, next) => {
    next(new ExpressError(404, "page Not Found!"));
});

app.use( (err, req, res, next) => {
    let {statusCode = 500 , message = "something went wrong!"} = err ;
    res.status(statusCode).render("error" , {message}) ;
   // res.status(statusCode).send(message) ;
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.log('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.log('Uncaught Exception:', error);
});

app.listen(8080 , () => {
    console.log("Server is running on port 8080");
});