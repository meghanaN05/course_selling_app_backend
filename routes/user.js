const { Router } = require("express");
const router = Router();
const userMiddleware = require("../middleware/user");
const { User, Course } = require("../db/index");

// User Signup
router.post("/signup", async (req, res) => {
  const { username, password } = req.body;

  // check if user already exists
  const existingUser = await User.findOne({ username });
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  const newUser = await User.create({
    username,
    password,
    purchasedCourses: []
  });

  res.json({ message: "User created successfully" });
});

// List all available courses (published only)
router.get("/courses", async (req, res) => {
  const courses = await Course.find({ published: true });
  res.json({ courses });
});

// Purchase a course
router.post("/courses/:courseId", userMiddleware, async (req, res) => {
  const courseId = req.params.courseId;

  try {
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    req.user.purchasedCourses.push(course._id);
    await req.user.save();

    res.json({ message: "Course purchased successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error purchasing course", error: err.message });
  }
});

// Fetch purchased courses
router.get("/purchasedCourses", userMiddleware, async (req, res) => {
  const user = await User.findById(req.user._id).populate("purchasedCourses");
  res.json({ purchasedCourses: user.purchasedCourses || [] });
});

module.exports = router;
