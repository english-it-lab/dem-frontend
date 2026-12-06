import { useState } from "react";
import { Button } from "@mui/material";
import { useForm } from "react-hook-form";

import { useAppDispatch } from "@/hooks/redux_hooks";
import {
  authService,
  getAuthErrorMessage,
  getCurrentPerson,
  requestCodeService,
} from "@/services/authorizationService";
import { userSlice } from "@/slices/userSlice";
import styles from "@/styles/AuthForm.module.scss";
import type { authData } from "@/types/authorizationTypes";

const AuthForm = () => {
  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<authData>();
  const [submitError, setSubmitError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isRequestingCode, setIsRequestingCode] = useState(false);
  const [codeRequestMessage, setCodeRequestMessage] = useState("");
  const [codeRequestError, setCodeRequestError] = useState("");

  const { setUser, setIsLogin } = userSlice.actions;
  const dispatch = useAppDispatch();

  const handleRequestCode = async () => {
    if (isRequestingCode) return;

    setCodeRequestError("");
    setCodeRequestMessage("");
    setIsRequestingCode(true);

    try {
      const isEmailValid = await trigger("email");

      if (!isEmailValid) return;

      await requestCodeService({
        email: getValues("email").trim(),
      });

      setCodeRequestMessage("Код отправлен на указанную почту.");
    } catch (error) {
      setCodeRequestError(getAuthErrorMessage(error));
    } finally {
      setIsRequestingCode(false);
    }
  };

  const handleSubmitEvent = async (data: authData) => {
    setSubmitError("");
    setIsSubmitting(true);

    try {
      const { access_token } = await authService({
        email: data.email.trim(),
        code: data.code.trim(),
      });

      localStorage.setItem("token", access_token);

      const user = await getCurrentPerson();

      dispatch(setUser(user));
      dispatch(setIsLogin(true));
    } catch (error) {
      console.error(error);
      localStorage.removeItem("token");
      setSubmitError(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className={styles.authContainer}
      onSubmit={handleSubmit(handleSubmitEvent)}
    >
      <h1>Вход в аккаунт</h1>
      <p>Введите почту, получите код и используйте его для входа</p>

      <div className={styles.authFormFields}>
        <div>
          <p>Адрес электронной почты</p>
          {errors.email && (
            <span className={styles.authErrorMessage}>
              {errors.email.message as string}
            </span>
          )}
          <input
            id="email"
            type="email"
            placeholder="IvanIvanov@mail.ru"
            {...register("email", {
              required: {
                value: true,
                message: "Введите адрес электронной почты",
              },
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Введите корректный email",
              },
            })}
          />
        </div>

        <Button
          type="button"
          variant="contained"
          color="success"
          disabled={isRequestingCode || isSubmitting}
          onClick={handleRequestCode}
        >
          {isRequestingCode ? "Отправляем код..." : "Получить код"}
        </Button>

        {codeRequestError && (
          <span role="alert" className={styles.authErrorMessage}>
            {codeRequestError}
          </span>
        )}

        {codeRequestMessage && <p role="status">{codeRequestMessage}</p>}

        <div>
          <p>Код из письма</p>
          {errors.code && (
            <span className={styles.authErrorMessage}>
              {errors.code.message as string}
            </span>
          )}
          <input
            id="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="123456"
            {...register("code", {
              required: {
                value: true,
                message: "Введите код из письма",
              },
              pattern: {
                value: /^\d{6}$/,
                message: "Код состоит из 6 цифр",
              },
            })}
          />
        </div>
      </div>

      <div className={styles.authAgreementForm}>
        {submitError && (
          <span className={styles.authErrorMessage}>{submitError}</span>
        )}
        <Button
          type="submit"
          disabled={isSubmitting}
          variant="contained"
          color="success"
          className={styles.authButton}
        >
          {isSubmitting ? "Входим..." : "Войти"}
        </Button>
      </div>
    </form>
  );
};

export default AuthForm;
