
const express = require("express");
const router = express.Router();

const {
  applyForJob,
  getApplications,
    updateApplicationStatus,
} = require("../controllers/applicationController");

// POST - Submit Application
router.post("/", applyForJob);

// GET - All Applications
router.get("/", getApplications);
router.put("/:id/status", updateApplicationStatus);
module.exports = router;
