
const express = require("express");
const router = express.Router();

const {
  createJob,
  getJobs,
    updateJob,
    deleteJob,
} = require("../controllers/jobController");

// POST - Create Job
router.post("/", createJob);

// GET - All Jobs
router.get("/", getJobs);
router.delete("/:id", deleteJob);
router.put("/:id", updateJob);
module.exports = router;
