
const Job = require("../models/Job");
const Application = require("../models/Application");
// CREATE JOB
const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      locationType,
      salaryMin,
      salaryMax,
      tags,
      description,
    } = req.body;

    const job = await Job.create({
      title,
      company,
      location,
      locationType,
      salaryMin,
      salaryMax,
      tags,
      description,
    });

    res.status(201).json({
      success: true,
      message: "Job posted successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL JOBS
const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    // Delete all applications associated with this job
    await Application.deleteMany({ job: job._id });

    // Delete the job
    await job.deleteOne();

    return res.status(200).json({
      message: "Job and related applications deleted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};
const updateJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    res.status(200).json({
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
module.exports = {
  createJob,
  getJobs,
  updateJob,
    deleteJob,
};
