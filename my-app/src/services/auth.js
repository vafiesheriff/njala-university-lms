import { postApiData } from "./apiClient";

export const loginUser = ({ email, password, role }) =>
  postApiData("/auth/login", {
    email: email.trim(),
    password,
    role,
  });

export const logoutUser = () => postApiData("/auth/logout", {});

export const registerLecturer = (formData) =>
  postApiData("/auth/register-lecturer", {
    fullName: formData.fullName.trim(),
    email: formData.email.trim(),
    phone: formData.phone.trim(),
    department: formData.department.trim(),
    password: formData.password,
    confirmPassword: formData.confirmPassword,
    registrationCode: formData.registrationCode,
  });

export const registerStudent = (formData) =>
  postApiData("/auth/register", {
    fullName: formData.fullName.trim(),
    studentId: formData.studentId.trim(),
    email: formData.email.trim(),
    phone: formData.phone.trim(),
    programme: formData.programme.trim(),
    academicLevel: formData.level,
    password: formData.password,
  });
