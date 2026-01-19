import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthAPI } from "../../api/services/auth";

function Login() {
  const navigate = useNavigate();

  const [phoneInput, setPhoneInput] = useState(""); // Stores only the 9 digits after +998
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ phone: "", password: "", global: "" });
  const [touched, setTouched] = useState({ phone: false, password: false });
  const [isLoading, setIsLoading] = useState(false);

  // Robustly extract 9 digits from any input string
  const handlePhoneChange = (e) => {
    let val = e.target.value;
    let digits = val.replace(/\D/g, "");

    // Only strip 998 if it looks like a full international number (12 digits total)
    if (digits.startsWith("998") && digits.length > 9) {
      digits = digits.slice(3);
    }

    // Limit to 9 digits for the "local" part
    if (digits.length <= 9) {
      setPhoneInput(digits);
      if (errors.phone) setErrors(prev => ({ ...prev, phone: "" }));
    }
  };

  const validatePhone = () => {
    if (!phoneInput.trim()) return "Введите номер телефона";
    if (phoneInput.length !== 9)
      return "Введите 9 цифр номера";
    return "";
  };

  const validatePassword = (pass) => {
    if (!pass) return "Пароль обязателен";
    return "";
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "phone") {
      setErrors((prev) => ({ ...prev, phone: validatePhone() }));
    } else if (field === "password") {
      setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
    }
  };

  const handleSubmit = async () => {
    const phoneError = validatePhone();
    const passwordError = validatePassword(password);

    setErrors({ phone: phoneError, password: passwordError, global: "" });
    setTouched({ phone: true, password: true });

    if (phoneError || passwordError) return;

    setIsLoading(true);

    const fullPhone = "+998" + phoneInput;
    console.log(fullPhone, password);

    try {
      const res = await AuthAPI.login(fullPhone, password);
      console.log(res); // Debug

      if (res?.success === true) {
        // Redirect based on role
        // Note: verify if 'role' is in res or stored in localStorage by AuthAPI. 
        // Assuming AuthAPI stores token/role in localStorage, we can check localStorage or the response.
        const role = localStorage.getItem("role") || res.role;

        if (role === 'tenant') {
          navigate("/tenant/dashboard");
        } else {
          navigate("/");
        }

        // Ensure to reload or trigger context update if needed so App.jsx picks up the new role to load data
        window.location.reload();
      }

    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        global: err.message || "Ошибка сервера. Попробуйте позже.",
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !isLoading) handleSubmit();
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-10">
          {errors.global && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-center font-medium">
              {errors.global}
            </div>
          )}

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-tr from-brand to-brand-light rounded-2xl mb-6 shadow-xl shadow-brand/30 transform hover:scale-105 transition-transform duration-300">
              <svg
                className="w-10 h-10 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">
              Sklad CRM
            </h1>
            <p className="text-gray-500 font-medium">Управление складами и арендаторами</p>
          </div>

          <div className="space-y-6">
            {/* Простое поле телефона */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Номер телефона
              </label>
              <div className="relative">
                <div className="flex items-center w-full rounded-lg border border-gray-300 transition-all focus-within:ring-2 focus-within:ring-brand/20 focus-within:border-brand overflow-hidden">
                  <div className="bg-gray-50 px-4 py-3 text-gray-500 font-bold border-r border-gray-200 select-none">
                    +998
                  </div>
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={handlePhoneChange}
                    onBlur={() => handleBlur("phone")}
                    onKeyPress={handleKeyPress}
                    disabled={isLoading}
                    placeholder="90 123 45 67"
                    className={`flex-1 px-4 py-3 outline-none transition-all ${errors.phone && touched.phone ? "text-red-600" : "text-gray-900"}`}
                  />
                </div>
              </div>
              {errors.phone && touched.phone && (
                <p className="mt-2 text-sm text-red-600">{errors.phone}</p>
              )}
            </div>

            {/* Пароль */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Пароль
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => handleBlur("password")}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  placeholder="••••••••"
                  className={`w-full pr-12 pl-4 py-3 rounded-lg border transition-all outline-none focus:ring-2 focus:ring-brand/20 ${errors.password && touched.password
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-300 focus:border-brand"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && touched.password && (
                <p className="mt-2 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-brand rounded"
                  disabled={isLoading}
                />
                <span className="ml-2 text-sm text-gray-600">
                  Запомнить меня
                </span>
              </label>
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-sm text-brand hover:underline"
                disabled={isLoading}
              >
                Забыли пароль?
              </button>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className={`w-full py-3 rounded-lg font-medium text-white transition ${isLoading
                ? "bg-brand/70 cursor-not-allowed"
                : "bg-brand hover:bg-brand-dark active:scale-95"
                } flex items-center justify-center`}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Вход...
                </>
              ) : (
                "Войти"
              )}
            </button>
          </div>
        </div>

        <p className="text-center text-sm text-gray-500 mt-8">
          © 2025 Warehouse Management System. Все права защищены.
        </p>
      </div>
    </div>
  );
}

export default Login;
