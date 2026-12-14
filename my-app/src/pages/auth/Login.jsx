
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, registerLecturer } from "../../services/auth";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  BookOpen,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";

const Login = () => {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isLecturerRegistration, setIsLecturerRegistration] = useState(false);
  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [lecturerForm, setLecturerForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    department: "School of Nursing and Midwifery",
    registrationCode: "",
    password: "",
    confirmPassword: "",
  });

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "student",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLecturerChange = (e) => {
    setLecturerForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const handleLecturerRegistration = async (e) => {
    e.preventDefault();
    setMessage("");
    if (lecturerForm.password !== lecturerForm.confirmPassword) {
      setMessageType("error");
      setMessage("Passwords do not match.");
      return;
    }

    setRegistrationLoading(true);
    try {
      const response = await registerLecturer(lecturerForm);
      setFormData((current) => ({
        ...current,
        email: lecturerForm.email.trim(),
        password: "",
        role: "lecturer",
      }));
      setLecturerForm((current) => ({
        ...current,
        password: "",
        confirmPassword: "",
        registrationCode: "",
      }));
      setIsLecturerRegistration(false);
      setMessageType("success");
      setMessage(response.message || "Lecturer account created. You can sign in.");
    } catch (error) {
      console.error("Lecturer registration failed.", error);
      setMessageType("error");
      setMessage(error.message || "Could not register lecturer account.");
    } finally {
      setRegistrationLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setMessageType("error");
    setLoading(true);

    const dashboards = {
      student: "/student/dashboard",
      lecturer: "/lecturer/dashboard",
      admin: "/admin/dashboard",
    };

    try {
      const response = await loginUser(formData);
      const authenticatedUser = response.user;
      if (!response.token || !authenticatedUser?.id) {
        throw new Error("The server returned an incomplete login response.");
      }
      if (authenticatedUser.role !== formData.role) {
        throw new Error(
          `This account is registered as ${authenticatedUser.role}. Select that account type and try again.`
        );
      }

      const email = authenticatedUser.email.trim().toLowerCase();
      let existingUser = null;
      try {
        existingUser = JSON.parse(localStorage.getItem("user") || "null");
      } catch (error) {
        console.error("Could not read the saved user profile.", error);
      }
      const savedProfile =
        existingUser?.role === authenticatedUser.role &&
        String(existingUser?.email || "").trim().toLowerCase() === email
          ? existingUser
          : {};
      const user = {
        ...savedProfile,
        ...authenticatedUser,
        name: authenticatedUser.fullName,
        level: authenticatedUser.academicLevel || "",
      };

      localStorage.setItem("token", response.token);
      localStorage.setItem(
        "user",
        JSON.stringify(user)
      );
      navigate(dashboards[authenticatedUser.role]);
    } catch (error) {
      console.error("Sign in failed.", error);
      setMessage(error.message || "Could not sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f4f7fb] lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(420px,0.92fr)]">
      <section className="relative hidden overflow-hidden bg-[#102a43] px-12 py-10 text-white lg:flex lg:min-h-screen lg:flex-col xl:px-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(57,139,202,0.22),transparent_28%),radial-gradient(circle_at_15%_85%,rgba(212,160,23,0.12),transparent_24%)]" />
        <div className="absolute right-[-8rem] top-[18%] h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute right-[-3rem] top-[24%] h-44 w-44 rounded-full border border-[#d4a017]/20" />

        <header className="relative z-10 flex items-center gap-4">
          <div className="rounded-full bg-white p-1.5 shadow-lg">
            <img src="/images/njala-logo.jpg" alt="Njala University" className="h-14 w-14 rounded-full object-contain" />
          </div>
          <div>
            <p className="text-base font-bold tracking-[0.14em]">Department of public Health Nursing</p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.24em] text-[#a9c6dc]">School of Nursing &amp; Midwifery</p>
          </div>
        </header>

        <div className="relative z-10 my-auto max-w-xl py-12">
          <div className="mb-7 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-[#d8b44e]">
            <span className="h-px w-10 bg-[#d4a017]" />
           Department public Health Nursing Learning Management System
          </div>
          <h1 className="max-w-lg text-5xl font-bold leading-[1.08] tracking-tight xl:text-[3.5rem]">
            Promoting Health Preventing Disease .
            <span className="mt-2 block text-[#e1b94a]">And Tranforming Community.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[#c2d2df]">
             College of Medical Sciences And Njala University.
          </p>

          <div className="mt-10 grid max-w-lg grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-sm">
              <BookOpen size={20} className="text-[#e1b94a]" />
              <p className="mt-4 text-sm font-bold">Course resources</p>
              <p className="mt-1 text-xs leading-5 text-[#acc0d1]">Notes, modules and materials</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-sm">
              <ShieldCheck size={20} className="text-[#e1b94a]" />
              <p className="mt-4 text-sm font-bold">Academic services</p>
              <p className="mt-1 text-xs leading-5 text-[#acc0d1]">Assignments and results</p>
            </div>
          </div>
        </div>

        <footer className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-[#91abc0]">
          <span>Department of Public Health Nursing</span>
          <span>© 2026</span>
        </footer>
      </section>

      <section className="relative flex min-h-screen items-center justify-center px-5 py-8 sm:px-8 lg:px-12">
        <div className="absolute right-8 top-8 hidden items-center gap-2 text-xs font-semibold text-slate-500 sm:flex">
          <CalendarDays size={15} className="text-blue-700" />
          Academic Portal
        </div>

        <div className="w-full max-w-[430px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <img src="/images/njala-logo.jpg" alt="Njala University" className="h-12 w-12 rounded-full border border-slate-200 bg-white object-contain p-1" />
            <div>
              <p className="text-sm font-bold text-[#102a43]">NJALA UNIVERSITY</p>
              <p className="mt-0.5 text-[10px] font-semibold tracking-widest text-slate-500">PUBLIC HEALTH NURSING LMS</p>
            </div>
          </div>

          <div className="mb-7">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#9a7410]">Welcome back</p>
            <h2 className="text-[32px] font-bold leading-tight tracking-tight text-[#102a43]">
              {isLecturerRegistration ? "Lecturer registration" : "Sign in to your account"}
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              {isLecturerRegistration
                ? "Create your lecturer account using the registration code provided by your administrator."
                : "Use your university credentials to continue."}
            </p>
          </div>

          {isLecturerRegistration ? (
            <form onSubmit={handleLecturerRegistration} className="space-y-4">
              <label className="block text-sm font-semibold text-slate-700">
                Full name
                <input
                  name="fullName"
                  value={lecturerForm.fullName}
                  onChange={handleLecturerChange}
                  autoComplete="name"
                  maxLength={120}
                  required
                  className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-4 font-normal outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                University email
                <input
                  type="email"
                  name="email"
                  value={lecturerForm.email}
                  onChange={handleLecturerChange}
                  autoComplete="email"
                  required
                  className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-4 font-normal outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Phone number
                <input
                  type="tel"
                  name="phone"
                  value={lecturerForm.phone}
                  onChange={handleLecturerChange}
                  autoComplete="tel"
                  maxLength={40}
                  required
                  className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-4 font-normal outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Department
                <input
                  name="department"
                  value={lecturerForm.department}
                  onChange={handleLecturerChange}
                  maxLength={120}
                  className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-4 font-normal outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Lecturer registration code
                <input
                  type="password"
                  name="registrationCode"
                  value={lecturerForm.registrationCode}
                  onChange={handleLecturerChange}
                  autoComplete="off"
                  required
                  className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-4 font-normal outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Password
                <input
                  type="password"
                  name="password"
                  value={lecturerForm.password}
                  onChange={handleLecturerChange}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                  className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-4 font-normal outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Confirm password
                <input
                  type="password"
                  name="confirmPassword"
                  value={lecturerForm.confirmPassword}
                  onChange={handleLecturerChange}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                  className="mt-2 h-12 w-full rounded-lg border border-slate-200 px-4 font-normal outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              </label>

              {message && (
                <div
                  role={messageType === "error" ? "alert" : "status"}
                  className={`rounded-lg border px-4 py-3 text-sm ${
                    messageType === "success"
                      ? "border-green-200 bg-green-50 text-green-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={registrationLoading}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#102a43] px-5 text-sm font-bold text-white transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {registrationLoading ? "Creating account..." : "Create lecturer account"}
              </button>
            </form>
          ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Account type</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="h-12 w-full rounded-lg border border-slate-200 bg-white px-4 text-sm text-slate-800 shadow-sm outline-none transition focus:border-[#1d4ed8] focus:ring-4 focus:ring-blue-100"
              >
                <option value="lecturer">Lecturer</option>
                <option value="admin">Administrator</option>
                <option value="student">Student</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">University email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@njala.edu.sl"
                  required
                  autoComplete="email"
                  className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-12 pr-4 text-sm outline-none shadow-sm transition placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">Password</label>
                <Link to="/forgot-password" className="text-xs font-bold text-[#1d4ed8] hover:text-[#1e3a8a]">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-12 pr-12 text-sm outline-none shadow-sm transition placeholder:text-slate-400 focus:border-[#1d4ed8] focus:ring-4 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#102a43]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {message && (
              <div
                role={messageType === "error" ? "alert" : "status"}
                className={`rounded-lg border px-4 py-3 text-sm ${
                  messageType === "success"
                    ? "border-green-200 bg-green-50 text-green-800"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#102a43] px-5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,42,67,0.16)] transition hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
          )}

          <div className="mt-6 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
            {isLecturerRegistration ? (
              <button
                type="button"
                onClick={() => {
                  setIsLecturerRegistration(false);
                  setMessage("");
                }}
                className="font-bold text-[#1d4ed8] hover:text-[#102a43]"
              >
                Back to sign in
              </button>
            ) : (
              <>
                <div>
                  New to the LMS?{" "}
                  <Link to="/register" className="font-bold text-[#1d4ed8] hover:text-[#102a43]">
                    Create student account
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFormData((current) => ({
                      ...current,
                      role: "lecturer",
                    }));
                    setIsLecturerRegistration(true);
                    setMessage("");
                  }}
                  className="mt-3 font-bold text-[#1d4ed8] hover:text-[#102a43]"
                >
                  Register as a lecturer
                </button>
              </>
            )}
          </div>

          <p className="mt-8 text-center text-[11px] leading-5 text-slate-400">
            School of Nursing and Midwifery<br />Department of Public Health Nursing
          </p>
        </div>
      </section>
    </main>
  );
};

export default Login;
