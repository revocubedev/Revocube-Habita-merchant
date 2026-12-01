import useApiManager from "../useApiManager";

export interface EstateRegistrationPayload {
  estateName: string;
  estateEmail: string;
  estateManagerFirstName: string;
  estateManagerLastName: string;
  estateManagerEmail: string;
  estateManagerPhoneNumber: string;
  address: string;
}

export interface RegistrationResponse {
  success: boolean;
  message: string;
  data: {
    registrationId: string;
    message: string;
    expiresInMinutes: number;
  };
}

export interface VerifyRegistrationPayload {
  registrationId: string;
  otp: string;
}

export interface CompleteRegistrationPayload {
  registrationId: string;
  password: string;
  confirmPassword: string;
}

export const useStartEstateRegistration = () => {
  const { callApi, isLoading } = useApiManager({
    endpoint: "self-service/register",
    method: "POST",
    isAuth: false,
    isCode: false,
  });

  const register = (payload: EstateRegistrationPayload) =>
    callApi(payload) as Promise<RegistrationResponse>;

  return { register, isLoading };
};

export const useVerifyRegistrationOtp = () => {
  const { callApi, isLoading } = useApiManager({
    endpoint: "self-service/verify-otp",
    method: "POST",
    isAuth: false,
    isCode: false,
  });

  const verifyOtp = (payload: VerifyRegistrationPayload) => callApi(payload);

  return { verifyOtp, isLoading };
};

export const useCompleteEstateRegistration = () => {
  const { callApi, isLoading } = useApiManager({
    endpoint: "self-service/complete",
    method: "POST",
    isAuth: false,
    isCode: false,
  });

  const completeRegistration = (payload: CompleteRegistrationPayload) =>
    callApi(payload);

  return { completeRegistration, isLoading };
};
