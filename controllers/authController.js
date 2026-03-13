const session = require("express-session");
const db = require("../db");
const bcrypt = require("bcrypt");   

exports.loginPage = (req,res) =>{
    res.render("loginPage", {already:false});

}

exports.login = async (req,res) =>{
     let {email, password} = req.body;
   
    
    let sql = "SELECT * FROM users where email = ?";

    db.query(sql,[email],async (err, result)=>{

        if(result.length > 0){
            console.log("email exits");

           let match = await bcrypt.compare(password, result[0].password);

            console.log(match);

            if(match){
                req.session.user = result[0].email;
                req.session.password = result[0].password;
                console.log(session.sessionID);
                res.redirect("/");
            } else {
                console.log("Incorrect password");
                res.render("loginPage",{already:true});
            }
        } else {
            res.redirect("/RegisterPage");
        }

    })

}


exports.RegisterPage =(req,res)=>{
    res.render("RegisterPage",{already: false})

}

exports.register = async(req,res)=>{
    let {username, contact, useremail, password} = req.body;
   console.log(username, contact, useremail, password);

   const salt = await bcrypt.genSalt(10);

   const hashedPassword = await bcrypt.hash(password, salt);

    // let sql = "INSERT INTO blog (Title, Content) VALUES (?,?)";

     let sql = "SELECT * FROM users where email = ?";
     db.query(sql,[useremail],(err,result)=>{
 
        if(result.length > 0){
            console.log("this email already exists");
            res.render("RegisterPage", {already: true})
        } else {
        let sql =  "INSERT INTO users (name, contact_no, email, password) VALUES (?,?,?,?)"
        db.query(sql,[username, contact, useremail, hashedPassword ], (err)=>{
        if(err){
            console.log("there is error", err);
            res.send("error");
        } else {
            console.log("Data stored in DB"); 
            req.session.user = useremail;
            req.session.password = password;
            res.redirect("/");
        }
    })

            }

     })
}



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
