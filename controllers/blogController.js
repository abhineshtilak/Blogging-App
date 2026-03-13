const db = require("../db");


exports.home = (req,res)=>{
    
    let sql = 'SELECT * FROM Blog';

    db.query(sql, (err, result) => {
        if (err) {
            console.log("Kuch to error hai");
        } else {
            res.render("home.ejs", { blogs: result })
        }
    })
}


exports.addPage = (req,res) => {
    if(req.session.user){
          res.render("add.ejs");
    } else {
        res.redirect("/loginPage");
    }
  
}




exports.addpost = (req,res) => {
    const { title, content } = req.body;

    console.log(title, content);
    let sql = "INSERT INTO blog (Title, Content) VALUES (?,?)";

    // db.query(SQL_STRING, VALUES, CALLBACK)
    db.query(sql, [title, content], (err) => {
        if (err) {
            console.log("Data save nhi hua", err)
            res.send("Data not submitted!")
        } else {
            console.log("Data Submitted!");
            res.redirect("/");
        }
    })
}



exports.deleteBlog =(req,res)=>{
    const id = req.params.BlogId;

    let sql = 'DELETE FROM Blog Where BlogId = ?';

    db.query(sql, id, (err) => {
        if (err) {
            console.log("item not deleted");
        } else {
            console.log("item deleted");
            res.redirect("/");
        }
    })
    console.log("item to be deleted!", id);

}


exports.readMore = (req,res)=>{
    let BlogId = req.params.BlogId;
    
    
    let sql = "SELECT * FROM Blog WHERE BlogId = ? "
    db.query(sql,[BlogId],(err,result)=>{
        if(err){
            console.log("err fetching blog", err)
        } else{ 
            res.render("viewBlog", {blogs:result})
        }
    })
}

exports.update = (req,res) => {
    let BlogId = req.params.BlogId;

let sql = "SELECT * FROM Blog WHERE BlogId = ? "

db.query(sql,[BlogId],(err,result)=>{
    if(err){
        console.log("data not found")
    } else{
        console.log("data sent to update page")
        res.render("Update", {Blogs:result, BlogId:BlogId})
    }
})
}


exports.updateBlog = (req,res) => {
     console.log("req received in update post route");
    let BlogId = req.params.BlogId;
    let {Title, Content}  = req.body;

    console.log("blogid, title, content: ", BlogId,Title,Content);
   

   let sql = "UPDATE Blog SET Title = ?, Content = ? WHERE BlogId = ?";

    db.query(sql,[Title,Content,BlogId], (err,result)=>{

    if (err) {
      console.log("Error updating blog:", err);
      res.status(500).send("Update failed");
    } else {
      console.log("Blog updated successfully");
      res.redirect(`/readMore/${BlogId}`)
    }
    })
}


exports.myBlogs = (req,res)=>{
    res.render("myblog")
}