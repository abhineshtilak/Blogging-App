function checkLogin (req,res,next){
     if(req.session.user){
          next()
    } else {
        res.redirect("/loginPage");
    }
}

function isguest(req,res,next){
    if(req.session.user){
        res.redirect("/");
    } else {
        next();
    }
}


function checkUser (req,res,next) {
if(!req.session.user){
    res.redirect("/loginPage");
} else {
    next();
}
}

module.exports = { checkLogin, isguest, checkUser}