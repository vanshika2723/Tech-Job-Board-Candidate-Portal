
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  MapPin,
  BriefcaseBusiness,
  Code2,
  Plus,
  X,
  Users,
  Trash2,
  Pencil,
  RefreshCw,
  ArrowUpRight,
  Sparkles,
  Building2,
  Globe2,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Rocket,
} from "lucide-react";

import Applications from "./Applications";

const API = `${import.meta.env.VITE_API_URL}/api/jobs`;
const APPLICATION_API = `${import.meta.env.VITE_API_URL}/api/applications`;
const initialForm = {
  title: "",
  company: "",
  location: "",
  locationType: "Remote",
  salaryMin: "",
  salaryMax: "",
  tags: "",
  description: "",
};

const initialApplicationForm = {
  candidateName: "",
  email: "",
  portfolio: "",
  resume: "",
  coverLetter: "",
};

const inputStyle =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100";

const labelStyle =
  "mb-2 block text-sm font-semibold text-slate-700";

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [locationType, setLocationType] = useState("All");
  const [currentPage, setCurrentPage] = useState("jobs");

  const [sortBy, setSortBy] = useState("newest");

  const [jobsPerPage] = useState(6);
  const [currentPageNumber, setCurrentPageNumber] = useState(1);

  const [loadingJobs, setLoadingJobs] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const [selectedJob, setSelectedJob] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [updating, setUpdating] = useState(false);

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applicationForm, setApplicationForm] = useState(
    initialApplicationForm
  );
  const [applying, setApplying] = useState(false);

  // FETCH JOBS
  const fetchJobs = async () => {
    setLoadingJobs(true);

    try {
      const res = await axios.get(API);
      setJobs(Array.isArray(res.data) ? res.data : res.data.jobs || []);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
      alert("Unable to load jobs. Please try again.");
    } finally {
      setLoadingJobs(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  useEffect(() => {
    setCurrentPageNumber(1);
  }, [search, locationType, sortBy]);

  // POST FORM
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !form.title.trim() ||
      !form.company.trim() ||
      !form.location.trim() ||
      !form.description.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (
      Number(form.salaryMin) < 0 ||
      Number(form.salaryMax) < 0
    ) {
      alert("Salary cannot be negative.");
      return;
    }

    if (
      form.salaryMin &&
      form.salaryMax &&
      Number(form.salaryMin) > Number(form.salaryMax)
    ) {
      alert("Minimum salary cannot be greater than maximum salary.");
      return;
    }

    setLoading(true);

    try {
      await axios.post(API, {
        ...form,
        salaryMin: Number(form.salaryMin),
        salaryMax: Number(form.salaryMax),
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      });

      alert("Job posted successfully!");

      setForm(initialForm);
      setShowModal(false);
      setCurrentPageNumber(1);

      await fetchJobs();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to post job");
    } finally {
      setLoading(false);
    }
  };

  // EDIT JOB
  const openEditModal = (job) => {
    setEditingJob(job);

    setEditForm({
      title: job.title || "",
      company: job.company || "",
      location: job.location || "",
      locationType: job.locationType || "Remote",
      salaryMin: job.salaryMin ?? "",
      salaryMax: job.salaryMax ?? "",
      tags: job.tags?.join(", ") || "",
      description: job.description || "",
    });

    setSelectedJob(null);
    setShowEditModal(true);
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateJob = async (e) => {
    e.preventDefault();

    if (!editingJob) return;

    if (
      !editForm.title.trim() ||
      !editForm.company.trim() ||
      !editForm.location.trim() ||
      !editForm.description.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (
      Number(editForm.salaryMin) < 0 ||
      Number(editForm.salaryMax) < 0
    ) {
      alert("Salary cannot be negative.");
      return;
    }

    if (
      Number(editForm.salaryMin) > Number(editForm.salaryMax)
    ) {
      alert("Minimum salary cannot exceed maximum salary.");
      return;
    }

    setUpdating(true);

    try {
      const updatedData = {
        ...editForm,
        salaryMin: Number(editForm.salaryMin),
        salaryMax: Number(editForm.salaryMax),
        tags: editForm.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      const response = await axios.put(
        `${API}/${editingJob._id}`,
        updatedData
      );

      const updatedJob = response.data.job || response.data;

      setJobs((prev) =>
        prev.map((job) =>
          job._id === editingJob._id ? updatedJob : job
        )
      );

      setShowEditModal(false);
      setEditingJob(null);
      setEditForm(initialForm);

      alert("Job updated successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message || "Failed to update job"
      );
    } finally {
      setUpdating(false);
    }
  };

  // DELETE JOB
  const handleDeleteJob = async (jobId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job? All associated applications will also be deleted."
    );

    if (!confirmed) return;

    setDeleting(true);

    try {
      await axios.delete(`${API}/${jobId}`);

      setJobs((prev) => prev.filter((job) => job._id !== jobId));

      setSelectedJob(null);
      setShowApplyModal(false);

      alert("Job deleted successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message || "Failed to delete job"
      );
    } finally {
      setDeleting(false);
    }
  };

  // APPLICATION
  const handleApplicationChange = (e) => {
    setApplicationForm({
      ...applicationForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleApply = async (e) => {
    e.preventDefault();

    if (!selectedJob) return;

    if (
      !applicationForm.candidateName.trim() ||
      !applicationForm.email.trim()
    ) {
      alert("Please enter your name and email.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(applicationForm.email.trim())) {
      alert("Please enter a valid email address.");
      return;
    }

    setApplying(true);

    try {
      await axios.post(APPLICATION_API, {
        jobId: selectedJob._id,
        ...applicationForm,
        candidateName: applicationForm.candidateName.trim(),
        email: applicationForm.email.trim(),
      });

      alert("Application submitted successfully!");

      setApplicationForm(initialApplicationForm);
      setShowApplyModal(false);
      setSelectedJob(null);
    } catch (error) {
      alert(
        error.response?.data?.message || "Application failed"
      );
    } finally {
      setApplying(false);
    }
  };

  // SEARCH AND FILTER
  const filteredJobs = jobs.filter((job) => {
    const query = search.toLowerCase().trim();

    const matchesSearch =
      job.title?.toLowerCase().includes(query) ||
      job.company?.toLowerCase().includes(query) ||
      job.tags?.some((tag) =>
        tag.toLowerCase().includes(query)
      );

    return (
      matchesSearch &&
      (locationType === "All" ||
        job.locationType === locationType)
    );
  });

  // SORT JOBS
  const sortedJobs = [...filteredJobs].sort((a, b) => {
    if (sortBy === "newest") {
      return (
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
      );
    }

    if (sortBy === "salaryLow") {
      return (a.salaryMin || 0) - (b.salaryMin || 0);
    }

    if (sortBy === "salaryHigh") {
      return (b.salaryMax || 0) - (a.salaryMax || 0);
    }

    return 0;
  });

  // PAGINATION
  const indexOfLastJob = currentPageNumber * jobsPerPage;
  const indexOfFirstJob = indexOfLastJob - jobsPerPage;

  const currentJobs = sortedJobs.slice(
    indexOfFirstJob,
    indexOfLastJob
  );

  const totalPages = Math.ceil(sortedJobs.length / jobsPerPage);

  const clearFilters = () => {
    setSearch("");
    setLocationType("All");
    setSortBy("newest");
    setCurrentPageNumber(1);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingJob(null);
  };

  // REUSABLE FORM FIELDS
  const renderJobFields = (values, onChange) => (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelStyle}>Job Title *</label>
          <input
            required
            name="title"
            value={values.title}
            onChange={onChange}
            placeholder="e.g. React Developer"
            className={inputStyle}
          />
        </div>

        <div>
          <label className={labelStyle}>Company Name *</label>
          <input
            required
            name="company"
            value={values.company}
            onChange={onChange}
            placeholder="Company name"
            className={inputStyle}
          />
        </div>
      </div>

      <div>
        <label className={labelStyle}>Location *</label>
        <input
          required
          name="location"
          value={values.location}
          onChange={onChange}
          placeholder="e.g. India / New Delhi"
          className={inputStyle}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelStyle}>Work Type</label>
          <select
            name="locationType"
            value={values.locationType}
            onChange={onChange}
            className={inputStyle}
          >
            <option>Remote</option>
            <option>Hybrid</option>
            <option>Onsite</option>
          </select>
        </div>

        <div>
          <label className={labelStyle}>Minimum Salary (₹) *</label>
          <input
            required
            type="number"
            min="0"
            name="salaryMin"
            value={values.salaryMin}
            onChange={onChange}
            placeholder="300000"
            className={inputStyle}
          />
        </div>
      </div>

      <div>
        <label className={labelStyle}>Maximum Salary (₹) *</label>
        <input
          required
          type="number"
          min="0"
          name="salaryMax"
          value={values.salaryMax}
          onChange={onChange}
          placeholder="600000"
          className={inputStyle}
        />
      </div>

      <div>
        <label className={labelStyle}>Skills / Tags *</label>
        <input
          required
          name="tags"
          value={values.tags}
          onChange={onChange}
          placeholder="React, Node.js, MongoDB"
          className={inputStyle}
        />
        <p className="mt-1.5 text-xs text-slate-400">
          Separate skills using commas.
        </p>
      </div>

      <div>
        <label className={labelStyle}>Job Description *</label>
        <textarea
          required
          name="description"
          value={values.description}
          onChange={onChange}
          rows="4"
          placeholder="Describe the role and responsibilities..."
          className={`${inputStyle} resize-none`}
        />
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f7f7ff] text-slate-800">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-40 border-b border-violet-100 bg-white/90 backdrop-blur-xl">
        <div className="w-full flex flex-wrap items-center justify-between gap-4 px-3 md:px-5 py-4">
          <button
            onClick={() => setCurrentPage("jobs")}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-500 text-white shadow-lg shadow-violet-200">
              <Code2 size={23} />
            </div>

            <div className="text-left">
              <h1 className="text-xl font-black tracking-tight text-slate-900">
                Dev<span className="text-violet-600">Jobs</span>
                <span className="ml-1 text-fuchsia-500">.</span>
              </h1>
              <p className="text-[10px] font-semibold tracking-[2px] text-slate-400">
                CAREER STARTS HERE
              </p>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setCurrentPage("jobs")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                currentPage === "jobs"
                  ? "bg-violet-100 text-violet-700"
                  : "text-slate-500 hover:bg-violet-50 hover:text-violet-700"
              }`}
            >
              <BriefcaseBusiness size={17} />
              Jobs
            </button>

            <button
              onClick={() => setCurrentPage("applications")}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                currentPage === "applications"
                  ? "bg-violet-100 text-violet-700"
                  : "text-slate-500 hover:bg-violet-50 hover:text-violet-700"
              }`}
            >
              <Users size={17} />
              Applications
            </button>

            <button
              onClick={() => {
                setCurrentPage("jobs");
                setShowModal(true);
              }}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <Plus size={18} />
              Post a Job
            </button>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="w-full max-w-none px-3 md:px-5 py-6">
        {currentPage === "applications" ? (
          <Applications onBack={() => setCurrentPage("jobs")} />
        ) : (
          <>
            {/* CREATIVE HERO */}
            <section className="relative mb-8 overflow-hidden rounded-[30px] bg-gradient-to-br from-[#4f32b9] via-[#7139d8] to-[#c13cc7] px-6 py-12 text-white shadow-xl shadow-violet-200 md:px-12 md:py-16">
              <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border-[45px] border-white/10" />
              <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-fuchsia-300/20 blur-3xl" />
              <div className="pointer-events-none absolute right-12 top-10 hidden rotate-12 rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm lg:block">
                <Rocket size={42} />
              </div>

              <div className="relative z-10 max-w-2xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold tracking-wider text-violet-100">
                  <Sparkles size={15} />
                  YOUR NEXT BIG OPPORTUNITY
                </div>

                <h2 className="mb-5 text-4xl font-black leading-tight tracking-tight md:text-6xl">
                  Find Work.
                  <br />
                  Build Your <span className="text-yellow-300">Future.</span>
                </h2>

                <p className="max-w-xl text-sm leading-7 text-violet-100 md:text-base">
                  Discover exciting tech opportunities, connect with
                  innovative companies and take the next step in your
                  developer journey.
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    onClick={() =>
                      document
                        .getElementById("job-list")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-violet-700 shadow-lg transition hover:-translate-y-1 hover:bg-violet-50"
                  >
                    Explore Jobs
                    <ArrowUpRight size={18} />
                  </button>

                  <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 font-bold text-white transition hover:bg-white/20"
                  >
                    <Plus size={18} />
                    Post a Job
                  </button>
                </div>
              </div>

              <div className="relative z-10 mt-10 flex flex-wrap gap-6 border-t border-white/20 pt-6 md:gap-12">
                <div>
                  <p className="text-2xl font-black">{jobs.length}+</p>
                  <p className="mt-1 text-xs text-violet-200">Job Listings</p>
                </div>
                <div>
                  <p className="text-2xl font-black">3</p>
                  <p className="mt-1 text-xs text-violet-200">Work Modes</p>
                </div>
                <div>
                  <p className="text-2xl font-black">∞</p>
                  <p className="mt-1 text-xs text-violet-200">Possibilities</p>
                </div>
              </div>
            </section>

            {/* SEARCH AND FILTER */}
            <section className="mb-9 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm md:p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-700">
                <SlidersHorizontal size={17} className="text-violet-600" />
                Find your perfect opportunity
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_190px_210px]">
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-violet-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100">
                  <Search size={19} className="shrink-0 text-violet-500" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search jobs, companies, skills..."
                    className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      className="text-slate-400 hover:text-violet-600"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                <select
                  value={locationType}
                  onChange={(e) => setLocationType(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                >
                  <option value="All">All Work Types</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Onsite">Onsite</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                >
                  <option value="newest">Newest First</option>
                  <option value="salaryLow">Salary: Low to High</option>
                  <option value="salaryHigh">Salary: High to Low</option>
                </select>
              </div>
            </section>

            {/* JOB SECTION HEADER */}
            <section id="job-list">
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-violet-600 to-fuchsia-500" />
                    <p className="text-xs font-bold uppercase tracking-[2px] text-violet-600">
                      Explore opportunities
                    </p>
                  </div>

                  <h3 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
                    Latest <span className="text-violet-600">Jobs</span>
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {filteredJobs.length} opportunities found for you
                  </p>
                </div>

                <button
                  onClick={fetchJobs}
                  disabled={loadingJobs}
                  className="flex items-center justify-center gap-2 self-start rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50 disabled:opacity-50 sm:self-auto"
                >
                  <RefreshCw
                    size={16}
                    className={loadingJobs ? "animate-spin" : ""}
                  />
                  {loadingJobs ? "Refreshing..." : "Refresh Jobs"}
                </button>
              </div>

              {/* LOADING */}
              {loadingJobs ? (
                <div className="rounded-3xl border border-violet-100 bg-white py-20 text-center shadow-sm">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100">
                    <RefreshCw
                      size={28}
                      className="animate-spin text-violet-600"
                    />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">
                    Finding opportunities...
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Please wait while we load the latest jobs.
                  </p>
                </div>
              ) : filteredJobs.length > 0 ? (
                <>
                  {/* JOB CARDS */}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {currentJobs.map((job, index) => (
                      <div
                        key={job._id}
                        onClick={() => setSelectedJob(job)}
                        className="group relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-violet-300 hover:shadow-xl hover:shadow-violet-100/70"
                      >
                        <div
                          className={`absolute left-0 top-0 h-1 w-full ${
                            index % 3 === 0
                              ? "bg-gradient-to-r from-violet-500 to-fuchsia-500"
                              : index % 3 === 1
                              ? "bg-gradient-to-r from-cyan-400 to-blue-500"
                              : "bg-gradient-to-r from-orange-400 to-pink-500"
                          }`}
                        />

                        <div className="mb-5 flex items-start justify-between">
                          <div
                            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                              index % 3 === 0
                                ? "bg-violet-100 text-violet-600"
                                : index % 3 === 1
                                ? "bg-cyan-100 text-cyan-600"
                                : "bg-orange-100 text-orange-600"
                            }`}
                          >
                            <Code2 size={24} />
                          </div>

                          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
                            Open Position
                          </span>
                        </div>

                        <h4 className="mb-2 line-clamp-2 text-lg font-extrabold text-slate-900 transition group-hover:text-violet-700">
                          {job.title}
                        </h4>

                        <p className="mb-4 flex items-center gap-2 text-sm font-medium text-slate-500">
                          <Building2 size={15} className="text-violet-500" />
                          {job.company}
                        </p>

                        <div className="mb-4 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                            <MapPin size={13} />
                            {job.location}
                          </span>

                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
                            <Globe2 size={13} />
                            {job.locationType}
                          </span>
                        </div>

                        <div className="mb-5 flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 p-3">
                          <Wallet size={19} className="text-violet-600" />
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Annual Salary
                            </p>
                            <p className="text-sm font-extrabold text-slate-800">
                              ₹{Number(job.salaryMin || 0).toLocaleString("en-IN")}
                              {" – "}
                              ₹{Number(job.salaryMax || 0).toLocaleString("en-IN")}
                            </p>
                          </div>
                        </div>

                        <div className="mb-5 flex min-h-7 flex-wrap gap-2">
                          {job.tags?.slice(0, 4).map((tag, tagIndex) => (
                            <span
                              key={tagIndex}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                                tagIndex % 3 === 0
                                  ? "bg-violet-100 text-violet-700"
                                  : tagIndex % 3 === 1
                                  ? "bg-pink-100 text-pink-700"
                                  : "bg-cyan-100 text-cyan-700"
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                          {job.tags?.length > 4 && (
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">
                              +{job.tags.length - 4}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                          <span className="text-sm font-bold text-violet-600">
                            View Details
                          </span>
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-50 text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white">
                            <ArrowUpRight size={18} />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* PAGINATION */}
                  {totalPages > 1 && (
                    <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                      <button
                        onClick={() =>
                          setCurrentPageNumber((prev) =>
                            Math.max(prev - 1, 1)
                          )
                        }
                        disabled={currentPageNumber === 1}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-violet-300 hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <ChevronLeft size={17} />
                        Previous
                      </button>

                      <div className="rounded-xl bg-violet-100 px-5 py-2.5 text-sm font-bold text-violet-700">
                        Page {currentPageNumber} of {totalPages}
                      </div>

                      <button
                        onClick={() =>
                          setCurrentPageNumber((prev) =>
                            Math.min(prev + 1, totalPages)
                          )
                        }
                        disabled={currentPageNumber === totalPages}
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Next
                        <ChevronRight size={17} />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                /* EMPTY STATE */
                <div className="rounded-3xl border border-violet-100 bg-white px-5 py-16 text-center shadow-sm">
                  <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-600">
                    <Search size={34} />
                  </div>

                  <h3 className="text-2xl font-black text-slate-900">
                    No Jobs Found
                  </h3>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                    We couldn't find any jobs matching your search.
                    Try changing your keywords or work type.
                  </p>

                  <button
                    onClick={clearFilters}
                    className="mt-6 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-violet-100 bg-white">
        <div className="w-full flex flex-col items-center justify-between gap-3 px-3 md:px-5 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-sm font-bold text-slate-700">
            Dev<span className="text-violet-600">Jobs</span>.
          </p>
          <p className="text-xs text-slate-400">
            Discover opportunities. Create your future.
          </p>
        </div>
      </footer>

      {/* POST JOB MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-5 text-white">
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-violet-200">
                  Create opportunity
                </p>
                <h2 className="text-2xl font-black">Post a New Job</h2>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-xl bg-white/15 p-2 transition hover:bg-white/25"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {renderJobFields(form, handleChange)}

              <button
                disabled={loading}
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3.5 font-bold text-white shadow-lg shadow-violet-200 transition hover:brightness-110 disabled:opacity-60"
              >
                <Plus size={18} />
                {loading ? "Publishing..." : "Publish Job"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* JOB DETAILS MODAL */}
      {selectedJob && !showApplyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative overflow-hidden bg-gradient-to-br from-violet-700 via-purple-600 to-fuchsia-600 p-7 text-white">
              <div className="absolute -right-8 -top-12 h-40 w-40 rounded-full border-[25px] border-white/10" />

              <div className="relative flex items-start justify-between">
                <div>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                    <Code2 size={29} />
                  </div>
                  <h2 className="max-w-sm text-2xl font-black">
                    {selectedJob.title}
                  </h2>
                  <p className="mt-2 flex items-center gap-2 text-sm text-violet-100">
                    <Building2 size={16} />
                    {selectedJob.company}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedJob(null)}
                  className="rounded-xl bg-white/15 p-2 transition hover:bg-white/25"
                >
                  <X size={21} />
                </button>
              </div>
            </div>

            <div className="space-y-6 p-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <MapPin size={19} className="mb-2 text-violet-600" />
                  <p className="text-xs font-semibold text-slate-400">
                    Location
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {selectedJob.location}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <Globe2 size={19} className="mb-2 text-violet-600" />
                  <p className="text-xs font-semibold text-slate-400">
                    Work Type
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {selectedJob.locationType}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-gradient-to-r from-violet-50 to-fuchsia-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-violet-600">
                  <Wallet size={19} />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Annual Salary
                  </span>
                </div>
                <p className="text-xl font-black text-slate-900">
                  ₹{Number(selectedJob.salaryMin || 0).toLocaleString("en-IN")}
                  {" – "}
                  ₹{Number(selectedJob.salaryMax || 0).toLocaleString("en-IN")}
                </p>
              </div>

              <div>
                <h3 className="mb-3 text-lg font-extrabold text-slate-900">
                  Required Skills
                </h3>

                <div className="flex flex-wrap gap-2">
                  {selectedJob.tags?.map((tag, index) => (
                    <span
                      key={index}
                      className="rounded-lg bg-violet-100 px-3 py-2 text-xs font-bold text-violet-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-lg font-extrabold text-slate-900">
                  Job Description
                </h3>
                <p className="whitespace-pre-line text-sm leading-7 text-slate-600">
                  {selectedJob.description}
                </p>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-5">
                <button
                  onClick={() => setShowApplyModal(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3.5 font-bold text-white shadow-lg shadow-violet-200 transition hover:brightness-110"
                >
                  Apply Now
                  <ArrowUpRight size={18} />
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => openEditModal(selectedJob)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-blue-50 py-3 text-sm font-bold text-blue-600 transition hover:bg-blue-100"
                  >
                    <Pencil size={17} />
                    Edit Job
                  </button>

                  <button
                    disabled={deleting}
                    onClick={() => handleDeleteJob(selectedJob._id)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                  >
                    <Trash2 size={17} />
                    {deleting ? "Deleting..." : "Delete"}
                  </button>
                </div>

                <button
                  onClick={() => setSelectedJob(null)}
                  className="w-full rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT JOB MODAL */}
      {showEditModal && editingJob && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-5 text-white">
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-100">
                  Manage opportunity
                </p>
                <h2 className="text-2xl font-black">Edit Job Details</h2>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-xl bg-white/15 p-2 transition hover:bg-white/25"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleUpdateJob} className="space-y-4 p-6">
              {renderJobFields(editForm, handleEditChange)}

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 rounded-xl border border-slate-200 py-3 font-bold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={updating}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 py-3 font-bold text-white shadow-lg shadow-blue-100 transition hover:brightness-110 disabled:opacity-60"
                >
                  <Pencil size={17} />
                  {updating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* APPLY JOB MODAL */}
      {showApplyModal && selectedJob && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setShowApplyModal(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-5 text-white">
              <div>
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-violet-200">
                  Take the next step
                </p>
                <h2 className="text-2xl font-black">Apply for Job</h2>
                <p className="mt-1 text-sm text-violet-100">
                  {selectedJob.title} at {selectedJob.company}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="rounded-xl bg-white/15 p-2 transition hover:bg-white/25"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4 p-6">
              <div>
                <label className={labelStyle}>Full Name *</label>
                <input
                  required
                  name="candidateName"
                  value={applicationForm.candidateName}
                  onChange={handleApplicationChange}
                  placeholder="Enter your full name"
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>Email Address *</label>
                <input
                  required
                  type="email"
                  name="email"
                  value={applicationForm.email}
                  onChange={handleApplicationChange}
                  placeholder="your@email.com"
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>Portfolio Link</label>
                <input
                  type="url"
                  name="portfolio"
                  value={applicationForm.portfolio}
                  onChange={handleApplicationChange}
                  placeholder="https://yourportfolio.com"
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>Resume Link</label>
                <input
                  type="url"
                  name="resume"
                  value={applicationForm.resume}
                  onChange={handleApplicationChange}
                  placeholder="https://your-resume-link.com"
                  className={inputStyle}
                />
              </div>

              <div>
                <label className={labelStyle}>Cover Letter</label>
                <textarea
                  name="coverLetter"
                  rows="4"
                  value={applicationForm.coverLetter}
                  onChange={handleApplicationChange}
                  placeholder="Tell us why you are suitable for this role..."
                  className={`${inputStyle} resize-none`}
                />
              </div>

              <button
                type="submit"
                disabled={applying}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3.5 font-bold text-white shadow-lg shadow-violet-200 transition hover:brightness-110 disabled:opacity-60"
              >
                <Rocket size={18} />
                {applying ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
