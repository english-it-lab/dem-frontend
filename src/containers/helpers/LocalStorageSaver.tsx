import { useEffect } from "react";

import { authEnabled } from "@/config/app-config";
import { useAppDispatch } from "@/hooks/redux_hooks";
import { getCurrentPerson } from "@/services/authorizationService";
import { userSlice } from "@/slices/userSlice";

const LocalStorageSaver = () => {
  const { clearSession, setAuthChecked, setUser, setIsLogin } =
    userSlice.actions;
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!authEnabled) {
      dispatch(
        setUser({
          id: "local-admin",
          firstname: "Local",
          lastname: "Admin",
          email: "local-admin@example.test",
          phone: "",
          currentRole: "Администратор",
        }),
      );
      dispatch(setIsLogin(true));
      dispatch(setAuthChecked(true));
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      dispatch(setAuthChecked(true));
      return;
    }

    getCurrentPerson()
      .then((user) => {
        dispatch(setUser(user));
        dispatch(setIsLogin(true));
      })
      .catch((err) => {
        console.error(err);
        localStorage.removeItem("token");
        dispatch(clearSession());
      })
      .finally(() => {
        dispatch(setAuthChecked(true));
      });
  }, [clearSession, dispatch, setAuthChecked, setIsLogin, setUser]);

  return null;
};

export default LocalStorageSaver;
