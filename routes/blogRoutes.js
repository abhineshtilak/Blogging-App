const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");

const {checkLogin} = require("../middleware/authMiddleware");


router.get("/", blogController.home);
router.get("/addBlog", checkLogin, blogController.addPage);
router.get("/delete/:BlogId", blogController.deleteBlog);
router.get("/readMore/:BlogId", blogController.readMore);
router.get("/update/:BlogId", blogController.update);
router.get("/myBlogs", checkLogin, blogController.myBlogs);


router.post("/addpost", blogController.addpost);
router.post("/update/:BlogId", blogController.updateBlog);



module.exports = router;