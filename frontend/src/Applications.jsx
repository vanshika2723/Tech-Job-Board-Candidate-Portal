
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  BriefcaseBusiness,
  Mail,
  ExternalLink,
  FileText,
  ArrowLeft,
  Loader2,
  UserCheck,
  Search,
  Clock,
  XCircle,
  Eye,
  Filter,
  Download,
  X,
  Sparkles,
  TrendingUp,
  CalendarDays,
  Building2,
  ArrowUpRight,
  CheckCircle2,
  UserRound,
} from "lucide-react";

const API = `${import.meta.env.VITE_API_URL}/api/applications`;

const Applications = ({ onBack }) => {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);

  // FETCH APPLICATIONS
  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);

      const response = await axios.get(API);

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.applications || [];

      setApplications(data);
    } catch (error) {
      console.error("Error fetching applications:", error);
      alert("Unable to load applications. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  // UPDATE STATUS
  const updateStatus = async (applicationId, status) => {
    if (status === "Rejected" || status === "Shortlisted") {
      const action = status === "Rejected" ? "reject" : "shortlist";

      const confirmed = window.confirm(
        `Are you sure you want to ${action} this candidate?`
      );

      if (!confirmed) return;
    }

    try {
      setUpdatingId(applicationId);

      await axios.put(`${API}/${applicationId}/status`, {
        status,
      });

      setApplications((prev) =>
        prev.map((application) =>
          application._id === applicationId
            ? { ...application, status }
            : application
        )
      );

      setSelectedApplication((prev) =>
        prev?._id === applicationId
          ? { ...prev, status }
          : prev
      );

      alert("Application status updated!");
    } catch (error) {
      console.error("Status update error:", error);

      alert(
        error.response?.data?.message ||
          "Failed to update application status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // EXPORT CSV
  const exportApplications = () => {
    if (applications.length === 0) {
      alert("No applications available to export.");
      return;
    }

    const headers = [
      "Candidate Name",
      "Email",
      "Job Title",
      "Company",
      "Status",
      "Applied Date",
    ];

    const rows = applications.map((app) => [
      app.candidateName,
      app.email,
      app.job?.title || app.jobTitle || "",
      app.job?.company || app.company || "",
      app.status || "Pending",
      app.createdAt
        ? new Date(app.createdAt).toLocaleDateString("en-IN")
        : "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "applications.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // STATUS COLORS
  const getStatusColor = (status) => {
    const colors = {
      Pending: "bg-amber-50 text-amber-700 border-amber-100",
      Reviewed: "bg-blue-50 text-blue-700 border-blue-100",
      Shortlisted: "bg-emerald-50 text-emerald-700 border-emerald-100",
      Rejected: "bg-red-50 text-red-700 border-red-100",
    };

    return colors[status] || "bg-slate-100 text-slate-700 border-slate-200";
  };

  // FILTER AND SORT
  const filteredApplications = applications
    .filter((application) => {
      const query = search.toLowerCase().trim();

      const matchesSearch =
        application.candidateName?.toLowerCase().includes(query) ||
        application.email?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        (application.status || "Pending") === statusFilter;

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

  // STATISTICS
  const totalApplications = applications.length;

  const pendingCount = applications.filter(
    (app) => (app.status || "Pending") === "Pending"
  ).length;

  const reviewedCount = applications.filter(
    (app) => app.status === "Reviewed"
  ).length;

  const shortlistedCount = applications.filter(
    (app) => app.status === "Shortlisted"
  ).length;

  const rejectedCount = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setSortOrder("newest");
  };

  const stats = [
    {
      label: "Total Applications",
      value: totalApplications,
      icon: Users,
      color: "text-violet-600",
      bg: "bg-violet-100",
      gradient: "from-violet-500 to-fuchsia-500",
    },
    {
      label: "Pending",
      value: pendingCount,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-100",
      gradient: "from-amber-400 to-orange-500",
    },
    {
      label: "Reviewed",
      value: reviewedCount,
      icon: Eye,
      color: "text-blue-600",
      bg: "bg-blue-100",
      gradient: "from-blue-400 to-cyan-500",
    },
    {
      label: "Shortlisted",
      value: shortlistedCount,
      icon: UserCheck,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
      gradient: "from-emerald-400 to-teal-500",
    },
    {
      label: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-100",
      gradient: "from-red-400 to-pink-500",
    },
  ];

  // LOADING
  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100">
            <Loader2
              size={32}
              className="animate-spin text-violet-600"
            />
          </div>

          <h3 className="font-bold text-slate-800">
            Loading Applications...
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Please wait while we prepare your dashboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f7ff]">
      <div className="w-full max-w-none mx-0 px-3 md:px-5 py-6">

        {/* BACK BUTTON */}
        <button
          onClick={onBack}
          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-violet-100 bg-white px-4 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50"
        >
          <ArrowLeft size={17} />
          Back to Jobs
        </button>

        {/* CREATIVE HEADER */}
        <section className="relative mb-7 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#4f32b9] via-[#7139d8] to-[#c13cc7] p-7 text-white shadow-xl shadow-violet-200 md:p-10">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute bottom-[-100px] right-1/3 h-60 w-60 rounded-full bg-fuchsia-300/20 blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-violet-100">
                <Sparkles size={14} />
                TALENT MANAGEMENT
              </div>

              <h1 className="text-3xl font-black tracking-tight md:text-4xl">
                Applications <span className="text-yellow-300">Hub</span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-7 text-violet-100 md:text-base">
                Discover talented candidates, review applications
                and find the right people for your team.
              </p>
            </div>

            <button
              onClick={exportApplications}
              className="relative flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-violet-700 shadow-lg transition hover:-translate-y-1 hover:bg-violet-50"
            >
              <Download size={18} />
              Export Applications
            </button>
          </div>

          <div className="relative z-10 mt-8 flex flex-wrap items-center gap-6 border-t border-white/20 pt-6">
            <div>
              <p className="text-2xl font-black">{totalApplications}</p>
              <p className="mt-1 text-xs text-violet-200">
                Total Candidates
              </p>
            </div>

            <div className="h-10 w-px bg-white/20" />

            <div>
              <p className="text-2xl font-black">{shortlistedCount}</p>
              <p className="mt-1 text-xs text-violet-200">
                Shortlisted
              </p>
            </div>

            <div className="h-10 w-px bg-white/20" />

            <div>
              <p className="text-2xl font-black">{pendingCount}</p>
              <p className="mt-1 text-xs text-violet-200">
                Awaiting Review
              </p>
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className={`absolute left-0 top-0 h-1 w-full bg-gradient-to-r ${stat.gradient}`}
                />

                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      {stat.label}
                    </p>

                    <h2 className={`mt-3 text-3xl font-black ${stat.color}`}>
                      {stat.value}
                    </h2>
                  </div>

                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.bg} ${stat.color} transition group-hover:scale-110`}
                  >
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* CANDIDATES TOOLBAR */}
        <section className="mb-6 rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-6 w-1.5 rounded-full bg-gradient-to-b from-violet-600 to-fuchsia-500" />
                <h2 className="text-xl font-black text-slate-900">
                  All Candidates
                </h2>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Showing {filteredApplications.length} of{" "}
                {applications.length} applications
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-violet-600">
              <TrendingUp size={16} />
              Candidate Overview
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_190px_180px_auto]">
            {/* SEARCH */}
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-violet-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-violet-100">
              <Search size={18} className="shrink-0 text-violet-500" />

              <input
                type="text"
                placeholder="Search name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-slate-400"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-slate-400 hover:text-violet-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* STATUS FILTER */}
            <div className="relative">
              <Filter
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-violet-500"
              />

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-9 pr-3 text-sm font-medium text-slate-700 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              >
                <option value="All">All Applications</option>
                <option value="Pending">Pending</option>
                <option value="Reviewed">Reviewed</option>
                <option value="Shortlisted">Shortlisted</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            {/* SORT */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            {/* CLEAR */}
            <button
              onClick={clearFilters}
              className="rounded-xl bg-violet-50 px-5 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-100"
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* APPLICATIONS LIST */}
        <section className="space-y-4">
          {filteredApplications.length > 0 ? (
            filteredApplications.map((application, index) => {
              const currentStatus = application.status || "Pending";

              return (
                <div
                  key={application._id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/50"
                >
                  <div className="h-1 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-400" />

                  <div className="p-5 md:p-6">
                    {/* CANDIDATE HEADER */}
                    <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                      <div className="flex items-start gap-4">
                        <div
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-black ${
                            index % 3 === 0
                              ? "bg-violet-100 text-violet-700"
                              : index % 3 === 1
                              ? "bg-pink-100 text-pink-700"
                              : "bg-cyan-100 text-cyan-700"
                          }`}
                        >
                          {application.candidateName
                            ?.charAt(0)
                            ?.toUpperCase() || "C"}
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-lg font-black text-slate-900">
                            {application.candidateName || "Unknown Candidate"}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-3 py-1 text-[11px] font-bold ${getStatusColor(currentStatus)}`}
                            >
                              {currentStatus}
                            </span>

                            <span className="text-xs text-slate-400">
                              Candidate Application
                            </span>
                          </div>

                          <div className="mt-3 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:flex-wrap sm:gap-4">
                            <span className="flex items-center gap-2 break-all">
                              <Mail size={15} className="shrink-0 text-violet-500" />
                              {application.email || "No email provided"}
                            </span>

                            <span className="flex items-center gap-2">
                              <BriefcaseBusiness size={15} className="shrink-0 text-violet-500" />
                              {application.jobTitle ||
                                application.job?.title ||
                                "Job Position"}
                            </span>
                          </div>

                          <button
                            onClick={() =>
                              setSelectedApplication(application)
                            }
                            className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-violet-600 transition hover:text-fuchsia-600"
                          >
                            View Full Details
                            <ArrowUpRight size={15} />
                          </button>
                        </div>
                      </div>

                      {/* STATUS UPDATE */}
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <label className="text-xs font-bold text-slate-500">
                          UPDATE STATUS
                        </label>

                        <select
                          value={currentStatus}
                          disabled={updatingId === application._id}
                          onChange={(e) =>
                            updateStatus(application._id, e.target.value)
                          }
                          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 disabled:opacity-50"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Reviewed">Reviewed</option>
                          <option value="Shortlisted">Shortlisted</option>
                          <option value="Rejected">Rejected</option>
                        </select>

                        {updatingId === application._id && (
                          <Loader2
                            size={18}
                            className="animate-spin text-violet-600"
                          />
                        )}
                      </div>
                    </div>

                    {/* DIVIDER */}
                    <div className="my-5 border-t border-slate-100" />

                    {/* LINKS */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-xl bg-slate-50 p-4">
                        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                          <ExternalLink size={15} />
                          Portfolio
                        </div>

                        {application.portfolio ? (
                          <a
                            href={application.portfolio}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 break-all text-sm font-bold text-violet-600 hover:text-fuchsia-600"
                          >
                            View Portfolio
                            <ArrowUpRight size={15} />
                          </a>
                        ) : (
                          <p className="text-sm text-slate-400">
                            Not provided
                          </p>
                        )}
                      </div>

                      <div className="rounded-xl bg-slate-50 p-4">
                        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                          <FileText size={15} />
                          Resume
                        </div>

                        {application.resume ? (
                          <a
                            href={application.resume}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 break-all text-sm font-bold text-violet-600 hover:text-fuchsia-600"
                          >
                            View Resume
                            <ArrowUpRight size={15} />
                          </a>
                        ) : (
                          <p className="text-sm text-slate-400">
                            Not provided
                          </p>
                        )}
                      </div>
                    </div>

                    {/* COVER LETTER */}
                    {application.coverLetter && (
                      <div className="mt-4 rounded-xl border border-violet-100 bg-gradient-to-r from-violet-50/70 to-fuchsia-50/50 p-4">
                        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-600">
                          Cover Letter
                        </p>

                        <p className="line-clamp-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                          {application.coverLetter}
                        </p>
                      </div>
                    )}

                    {/* APPLIED DATE */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
                        <CalendarDays size={15} />
                        Applied on:{" "}
                        {application.createdAt
                          ? new Date(application.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Date not available"}
                      </p>

                      <button
                        onClick={() =>
                          setSelectedApplication(application)
                        }
                        className="text-xs font-bold text-violet-600 hover:text-fuchsia-600"
                      >
                        See Details →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : applications.length === 0 ? (
            /* NO APPLICATIONS */
            <div className="rounded-3xl border border-violet-100 bg-white px-5 py-16 text-center shadow-sm">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-600">
                <Users size={35} />
              </div>

              <h3 className="text-2xl font-black text-slate-900">
                No Applications Yet
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Applications submitted by candidates will appear here.
                Share your job listings to start receiving applications.
              </p>

              <button
                onClick={onBack}
                className="mt-6 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5"
              >
                Explore Jobs
              </button>
            </div>
          ) : (
            /* NO SEARCH RESULTS */
            <div className="rounded-3xl border border-violet-100 bg-white px-5 py-16 text-center shadow-sm">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-100 text-violet-600">
                <Search size={34} />
              </div>

              <h3 className="text-xl font-black text-slate-900">
                No Candidates Found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try changing your search keywords or status filter.
              </p>

              <button
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-violet-700"
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>

        {/* APPLICATION DETAILS MODAL */}
        {selectedApplication && (
          <div
            onClick={() => setSelectedApplication(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl"
            >
              {/* MODAL HEADER */}
              <div className="flex items-center justify-between bg-gradient-to-r from-violet-700 to-fuchsia-600 p-6 text-white">
                <div>
                  <p className="mb-1 text-xs font-bold uppercase tracking-wider text-violet-200">
                    Candidate Profile
                  </p>
                  <h2 className="text-xl font-black">
                    Application Details
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedApplication(null)}
                  className="rounded-xl bg-white/15 p-2 transition hover:bg-white/25"
                  aria-label="Close details"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-5 p-6">
                {/* CANDIDATE PROFILE */}
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-xl font-black text-violet-700">
                    {selectedApplication.candidateName
                      ?.charAt(0)
                      ?.toUpperCase() || "C"}
                  </div>

                  <div>
                    <h3 className="text-lg font-black text-slate-900">
                      {selectedApplication.candidateName || "Unknown Candidate"}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {selectedApplication.email || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    <BriefcaseBusiness size={15} />
                    Job Information
                  </div>

                  <p className="font-bold text-slate-800">
                    {selectedApplication.job?.title ||
                      selectedApplication.jobTitle ||
                      "Not provided"}
                  </p>

                  <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                    <Building2 size={14} />
                    {selectedApplication.job?.company ||
                      selectedApplication.company ||
                      "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Application Status
                  </p>

                  <span
                    className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusColor(selectedApplication.status || "Pending")}`}
                  >
                    {selectedApplication.status || "Pending"}
                  </span>
                </div>

                <div>
                  <h4 className="mb-2 text-sm font-bold text-slate-800">
                    Cover Letter
                  </h4>

                  <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                    {selectedApplication.coverLetter ||
                      "No cover letter provided."}
                  </p>
                </div>

                {/* DOCUMENT LINKS */}
                <div className="flex flex-wrap gap-3">
                  {selectedApplication.resume && (
                    <a
                      href={selectedApplication.resume}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-violet-100 px-4 py-3 text-sm font-bold text-violet-700 transition hover:bg-violet-200"
                    >
                      <FileText size={17} />
                      View Resume
                      <ArrowUpRight size={15} />
                    </a>
                  )}

                  {selectedApplication.portfolio && (
                    <a
                      href={selectedApplication.portfolio}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-pink-100 px-4 py-3 text-sm font-bold text-pink-700 transition hover:bg-pink-200"
                    >
                      <ExternalLink size={17} />
                      Portfolio
                      <ArrowUpRight size={15} />
                    </a>
                  )}
                </div>

                <button
                  onClick={() => setSelectedApplication(null)}
                  className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 py-3 font-bold text-white transition hover:brightness-110"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Applications;
