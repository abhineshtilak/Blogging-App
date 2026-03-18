const session = require("express-session");
const db = require("../db");
const bcrypt = require("bcrypt");   
const generateOTP = require("../utils/otp");
const sendOTP = require("../utils/mailer");



exports.loginPage = (req,res) =>{
    res.render("loginPage", {already:false});

}
exports.login = async (req, res) => {
  let { email, password } = req.body;

  let sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, result) => {

    if (err) {
      console.log(err);
      return res.send("Database error");
    }

    // ❌ User not found
    if (result.length === 0) {
      return res.redirect("/RegisterPage");
    }

    const user = result[0];

    // 🔐 Check password first
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      console.log("Incorrect password");
      return res.render("loginPage", { already: true });
    }

    // 🚫 Check verification AFTER password match
// 🚫 If not verified → generate & send OTP
if (!user.isVerified) {
  console.log("User not verified → sending OTP");

  const generateOTP = require("../utils/otp");
  const sendOTP = require("../utils/mailer");

  const otp = generateOTP();
  const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 min

  // 🔄 Update OTP in DB
  db.query(
    "UPDATE users SET otp = ?, otp_expiry = ? WHERE email = ?",
    [otp, expiry, user.email],
    async (err) => {
      if (err) {
        console.log(err);
        return res.send("Error generating OTP");
      }

      try {
        // 📧 Send OTP
        await sendOTP(user.email, otp);

        // 👉 Show OTP page
        return res.render("verifyOtp", { email: user.email });

      } catch (error) {
        console.log(error);
        return res.send("Error sending OTP");
      }
    }
  );

  return; // 🔥 VERY IMPORTANT
}

    // ✅ Login success
    req.session.user = user.email;

    console.log(req.session.id);

    return res.redirect("/");
  });
};


exports.RegisterPage =(req,res)=>{
    res.render("RegisterPage",{already: false})

}

exports.register = async(req,res)=>{

   let {username, contact, useremail, password} = req.body;
   
   const salt = await bcrypt.genSalt(10);

   const hashedPassword = await bcrypt.hash(password, salt);

    // let sql = "INSERT INTO blog (Title, Content) VALUES (?,?)";

     let checkSql = "SELECT * FROM users where email = ?";

     db.query(checkSql,[useremail],(err,result)=>{
 
        if(result.length > 0){
            console.log("this email already exists");
            res.render("RegisterPage", {already: true});
        } 

        //otp generate
         const otp = generateOTP();
         const expiry = new Date(Date.now() + 5 * 60 * 1000); // 5 min

        let insertSql = `
        INSERT INTO users 
        (name, contact_no, email, password, otp, otp_expiry, isVerified) 
         VALUES (?, ?, ?, ?, ?, ?, ?)
         `; 
    
     db.query(
      insertSql,
      [username, contact, useremail, hashedPassword, otp, expiry, 0],
      async (err) => {
        if (err) {
          console.log(err);
          return res.send("Error");
        }

        // 📧 Send OTP
        await sendOTP(useremail, otp);

        // 🚫 DO NOT LOGIN HERE
        // Instead go to OTP page
        res.render("verifyOtp", { email: useremail });
      }
    );

     })
}

// otp verify controller

exports.verifyOtp = (req, res) => {
  const { email, otp } = req.body;

  let sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], (err, result) => {
    if (err || result.length === 0) {
      return res.send("User not found");
    }

    const user = result[0];

    // ❌ Check expiry
    if (new Date() > new Date(user.otp_expiry)) {
      return res.send("OTP expired");
    }

    // ❌ Check OTP
    if (user.otp !== otp) {
      return res.send("Invalid OTP");
    }

    // ✅ Mark verified
    let updateSql = "UPDATE users SET isVerified = 1, otp = NULL, otp_expiry = NULL WHERE email = ?";

    db.query(updateSql, [email], (err) => {
      if (err) return res.send("Error updating");

      // ✅ Now login
      req.session.user = email;

      res.redirect("/");
    });
  });
};



exports.logout = (req,res)=>{
    res.clearCookie('connect.sid'); 
    req.session.destroy((err)=>{
        if(err){
            res.send("error in logout")
        } else{
           res.redirect("/");
        }
    })
}
