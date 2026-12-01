import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  useStartEstateRegistration,
  useVerifyRegistrationOtp,
  useCompleteEstateRegistration,
  type EstateRegistrationPayload,
} from "@/api/api_controllers/selfServiceController";

type RegistrationStep = 1 | 2 | 3 | 4;

const initialForm: EstateRegistrationPayload = {
  estateName: "",
  estateEmail: "",
  estateManagerFirstName: "",
  estateManagerLastName: "",
  estateManagerEmail: "",
  estateManagerPhoneNumber: "",
  address: "",
};

const inputClass =
  "w-full h-12 px-4 rounded-lg border border-[#e3e3e3] bg-white text-sm text-[#393939] outline-none transition focus:border-[#f30100] focus:ring-2 focus:ring-[#f30100]/10 placeholder:text-gray-400";

const labelClass = "block mb-2 text-sm font-medium text-[#4c4c4c]";

const EstateRegistration = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState<RegistrationStep>(1);
  const [formData, setFormData] =
    useState<EstateRegistrationPayload>(initialForm);
  const [registrationId, setRegistrationId] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { register, isLoading: isRegistering } = useStartEstateRegistration();

  const { verifyOtp, isLoading: isVerifying } = useVerifyRegistrationOtp();

  const { completeRegistration, isLoading: isCompleting } =
    useCompleteEstateRegistration();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const response = await register(formData);

      const id = response?.data?.registrationId;

      if (!id) {
        throw new Error("Registration ID was not returned by the server.");
      }

      setRegistrationId(id);
      setStep(2);
    } catch (error) {
      // useApiManager already displays the API error toast.
      console.error("Estate registration failed:", error);
    }
  };

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!registrationId) return;

    try {
      await verifyOtp({
        registrationId,
        otp: otp.trim(),
      });

      setStep(3);
    } catch (error) {
      console.error("OTP verification failed:", error);
    }
  };

  const handleCompleteRegistration = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!registrationId) return;

    if (password !== confirmPassword) {
      return;
    }

    try {
      await completeRegistration({
        registrationId,
        password,
        confirmPassword,
      });

      setStep(4);
    } catch (error) {
      console.error("Registration completion failed:", error);
    }
  };

  const steps = [
    { number: 1, label: "Estate details" },
    { number: 2, label: "Verify email" },
    { number: 3, label: "Create password" },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: "url(/assets/bgauthimg.png)",
        fontFamily: "Poppins",
      }}
    >
      <div
        className="w-full max-w-[748px] bg-white rounded-2xl p-6 sm:p-8 shadow-2xl"
        style={{ borderRadius: "24px" }}
      >
        <div className="mb-7">
          <img
            src="/assets/spacesl.png"
            alt="Revocube Spaces Logo"
            className="h-12 w-auto"
          />
        </div>

        {step !== 4 && (
          <>
            <h2 className="text-2xl font-semibold mb-2 text-[#393939]">
              {step === 1 && "Create your estate account"}
              {step === 2 && "Verify your email"}
              {step === 3 && "Create your password"}
            </h2>

            <p className="text-sm text-[#777777] mb-7">
              {step === 1 &&
                "Enter your estate and manager information to get started."}
              {step === 2 &&
                `We've sent a verification code to ${formData.estateEmail}.`}
              {step === 3 &&
                "Your email has been verified. Set a password to secure your account."}
            </p>

            {/* Progress indicator */}
            <div className="flex items-center mb-8">
              {steps.map((item, index) => {
                const isActive = step >= item.number;

                return (
                  <div
                    key={item.number}
                    className={`flex items-center ${
                      index !== steps.length - 1 ? "flex-1" : ""
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold ${
                          isActive
                            ? "bg-[#f30100] text-white"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {item.number}
                      </div>

                      <span
                        className={`text-[10px] sm:text-xs whitespace-nowrap ${
                          isActive
                            ? "text-[#393939] font-medium"
                            : "text-gray-400"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>

                    {index !== steps.length - 1 && (
                      <div
                        className={`h-[2px] flex-1 mx-2 mb-6 ${
                          step > item.number ? "bg-[#f30100]" : "bg-gray-200"
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* STEP 1: Estate details */}
        {step === 1 && (
          <form onSubmit={handleRegister} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Estate Name</label>
                <input
                  name="estateName"
                  value={formData.estateName}
                  onChange={handleChange}
                  placeholder="Enter estate name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Estate Address</label>
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter full estate address"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Estate Email Address</label>
                <input
                  type="email"
                  name="estateEmail"
                  value={formData.estateEmail}
                  onChange={handleChange}
                  placeholder="estate@example.com"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Manager First Name</label>
                <input
                  name="estateManagerFirstName"
                  value={formData.estateManagerFirstName}
                  onChange={handleChange}
                  placeholder="First name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Manager Last Name</label>
                <input
                  name="estateManagerLastName"
                  value={formData.estateManagerLastName}
                  onChange={handleChange}
                  placeholder="Last name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Manager Email Address</label>
                <input
                  type="email"
                  name="estateManagerEmail"
                  value={formData.estateManagerEmail}
                  onChange={handleChange}
                  placeholder="manager@example.com"
                  className={inputClass}
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass}>Manager Phone Number</label>
                <input
                  type="tel"
                  name="estateManagerPhoneNumber"
                  value={formData.estateManagerPhoneNumber}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isRegistering}
              className="w-full h-12 rounded-xl bg-[#f30100] text-white font-medium text-sm transition hover:bg-[#d90000] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isRegistering ? "Submitting..." : "Continue"}
            </button>
          </form>
        )}

        {/* STEP 2: OTP verification */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <label className={labelClass}>Verification Code</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="Enter your verification code"
                className={`${inputClass} text-center tracking-[0.5em] text-lg`}
                required
              />
              <p className="text-xs text-gray-500 mt-2">
                Check your estate email for the verification code. The code
                expires in 10 minutes.
              </p>
            </div>

            <button
              type="submit"
              disabled={isVerifying || otp.length === 0}
              className="w-full h-12 rounded-xl bg-[#f30100] text-white font-medium text-sm transition hover:bg-[#d90000] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isVerifying ? "Verifying..." : "Verify email"}
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full text-sm text-gray-500 hover:text-[#f30100]"
            >
              Back to estate details
            </button>
          </form>
        )}

        {/* STEP 3: Password creation */}
        {step === 3 && (
          <form onSubmit={handleCompleteRegistration} className="space-y-5">
            <div>
              <label className={labelClass}>Password</label>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create a password"
                className={inputClass}
                minLength={8}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Confirm Password</label>
              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm your password"
                className={inputClass}
                minLength={8}
                required
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-500">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
                className="accent-[#f30100]"
              />
              Show password
            </label>

            {confirmPassword && password !== confirmPassword && (
              <p className="text-sm text-red-600">Passwords do not match.</p>
            )}

            <button
              type="submit"
              disabled={
                isCompleting || !password || password !== confirmPassword
              }
              className="w-full h-12 rounded-xl bg-[#f30100] text-white font-medium text-sm transition hover:bg-[#d90000] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isCompleting ? "Creating account..." : "Complete registration"}
            </button>
          </form>
        )}

        {/* SUCCESS */}
        {step === 4 && (
          <div className="text-center py-8">
            <div className="mx-auto mb-5 w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-8 h-8 text-green-600"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M5 12.5l4.5 4.5L19 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h2 className="text-2xl font-semibold text-[#393939] mb-2">
              Registration successful!
            </h2>

            <p className="text-sm text-[#777777] mb-7">
              Your estate account has been created successfully. You can now
              sign in to your account.
            </p>

            <button
              type="button"
              onClick={() => navigate("/login")}
              className="w-full h-12 rounded-xl bg-[#f30100] text-white font-medium text-sm transition hover:bg-[#d90000]"
            >
              Proceed to login
            </button>
          </div>
        )}

        {step !== 4 && (
          <p className="mt-7 text-center text-sm text-[#777777]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-[#f30100] hover:underline"
            >
              Log in
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default EstateRegistration;
