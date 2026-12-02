
const Application = require("../models/Application");
const Job = require("../models/Job");

// APPLY FOR JOB
const applyForJob = async (req, res) => {
  try {
    const {
      jobId,
      candidateName,
      email,
      portfolio,
      resume,
      coverLetter,
    } = req.body;

    if (!jobId || !candidateName || !email) {
      return res.status(400).json({
        success: false,
        message: "Job ID, candidate name and email are required",
      });
    }

    const job = await Job.findById(jobId);

const existingApplication = await Application.findOne({
  job: jobId,
  email: email.toLowerCase().trim(),
});

if (existingApplication) {
  return res.status(400).json({
    success: false,
    message: "You have already applied for this job",
  });
}


    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const application = await Application.create({
      job: jobId,
      candidateName,
      email,
      portfolio,
      resume,
      coverLetter,
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL APPLICATIONS
const getApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("job", "title company")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Reviewed",
      "Shortlisted",
      "Rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid application status",
      });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    res.status(200).json({
      message: "Application status updated",
      application,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
module.exports = {
  applyForJob,
  getApplications,
    updateApplicationStatus,
};
