const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const Admin = require("../models/Admin");
const bcrypt = require("bcrypt");

passport.use(
  "admin-local",
  new LocalStrategy(
    {
      usernameField: "email",
    },
    async function (email, password, done) {
      try {
        let admin = await Admin.findOne({ email: email });

        if (!admin) {
          console.log("Incorrect Email");
          return done(null, false, { message: "Incorrect email." });
        }

        const isMatch = await bcrypt.compare(password, admin.password);
        if (!isMatch) {
          console.log("Incorrect Password");
          return done(null, false, { message: "Incorrect password." });
        }

        return done(null, admin);
      } catch (err) {
        console.log("Error in finding admin ---> Passport");
        return done(err);
      }
    }
  )
);

passport.serializeUser(function (user, done) {
  if (user.email && user.firstName) {
    done(null, { id: user.id, type: "admin" });
  } else {
    done(null, { id: user.id, type: "user" });
  }
});

passport.deserializeUser(async function (obj, done) {
  try {
    if (obj.type === "admin") {
      let admin = await Admin.findById(obj.id);
      return done(null, admin);
    } else if (obj.type === "user") {
      const User = require("../models/User");
      let user = await User.findById(obj.id);
      return done(null, user);
    } else {
      return done(null, false);
    }
  } catch (err) {
    console.log("Error in finding user ---> Passport");
    return done(err);
  }
});

passport.checkAuthentication = function (req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.redirect("/login");
};

passport.setAuthenticatedUser = function (req, res, next) {
  if (req.isAuthenticated()) {
    if (req.user && req.user.firstName) {
      res.locals.admin = req.user;
    } else if (req.user && req.user.name) {
      res.locals.user = req.user;
    }
  }

  next();
};

module.exports = passport;
