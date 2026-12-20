import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { Alert, Button, IconButton } from "@mui/material";

import RoleChoiceModal from "@/components/RoleChoiceModal";
import { useAppSelector, useAppDispatch } from "@/hooks/redux_hooks";
import type { IUser } from "@/interfaces/userInterface";
import {
  getPersonErrorMessage,
  updateCurrentPerson,
} from "@/services/authorizationService";
import { userSlice } from "@/slices/userSlice";
import styles from "@/styles/ProfileBar.module.scss";

type EditableField = "firstname" | "lastname" | "phone" | "email";

const ProfileBar = () => {
  const [editFirstname, setEditFirstname] = useState<boolean>(false);
  const [editLastname, setEditLastname] = useState<boolean>(false);
  const [editPhone, setEditPhone] = useState<boolean>(false);
  const [editEmail, setEditEmail] = useState<boolean>(false);
  const [editRole, setEditRole] = useState<boolean>(false);
  const [savingField, setSavingField] = useState<EditableField | null>(null);
  const [saveError, setSaveError] = useState<string>("");

  const { clearSession, setUser } = userSlice.actions;
  const initialUser = useAppSelector((state) => state.userReducer.user);
  const dispatch = useAppDispatch();

  const [user, setUser1] = useState<IUser>({
    firstname: initialUser?.firstname ?? "",
    lastname: initialUser?.lastname ?? "",
    phone: initialUser?.phone ?? "",
    email: initialUser?.email ?? "",
    id: initialUser?.id ?? "",
    currentRole: initialUser?.currentRole ?? "",
  } as IUser);

  useEffect(() => {
    if (initialUser) {
      setUser1(initialUser);
    }
  }, [initialUser]);

  const handleFirstnameChange = (event: ChangeEvent) => {
    event.preventDefault();
    setUser1({ ...user, firstname: (event.target as HTMLInputElement).value });
  };

  const handleLastnameChange = (event: ChangeEvent) => {
    event.preventDefault();
    setUser1({ ...user, lastname: (event.target as HTMLInputElement).value });
  };

  const handlePhoneChange = (event: ChangeEvent) => {
    event.preventDefault();
    setUser1({ ...user, phone: (event.target as HTMLInputElement).value });
  };

  const handleEmailChange = (event: ChangeEvent) => {
    event.preventDefault();
    setUser1({ ...user, email: (event.target as HTMLInputElement).value });
  };

  const saveField = async (field: EditableField) => {
    const setters: Record<EditableField, (value: boolean) => void> = {
      firstname: setEditFirstname,
      lastname: setEditLastname,
      phone: setEditPhone,
      email: setEditEmail,
    };

    if (savingField) return;

    setSaveError("");
    setSavingField(field);

    try {
      const updatedUser = await updateCurrentPerson({
        first_name: user.firstname.trim(),
        last_name: user.lastname.trim(),
        email: user.email.trim(),
      });

      // Объединяем ответ сервера с локальными полями, которые пока не
      // поддерживаются основной схемой людей (телефон).
      const mergedUser: IUser = {
        ...user,
        ...updatedUser,
        phone: user.phone,
      };

      setUser1(mergedUser);
      dispatch(setUser(mergedUser));
      setters[field](false);
    } catch (error) {
      setSaveError(getPersonErrorMessage(error));
    } finally {
      setSavingField(null);
    }
  };

  const toggleField = (field: EditableField) => {
    const setters: Record<EditableField, (value: boolean) => void> = {
      firstname: setEditFirstname,
      lastname: setEditLastname,
      phone: setEditPhone,
      email: setEditEmail,
    };
    const values: Record<EditableField, boolean> = {
      firstname: editFirstname,
      lastname: editLastname,
      phone: editPhone,
      email: editEmail,
    };

    if (values[field]) {
      void saveField(field);
      return;
    }

    setEditFirstname(field === "firstname");
    setEditLastname(field === "lastname");
    setEditPhone(field === "phone");
    setEditEmail(field === "email");
    setters[field](true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    dispatch(clearSession());
  };

  return (
    <div className={styles.profileBarContainer}>
      <h1>Добро пожаловать, {initialUser?.firstname}!</h1>

      {saveError && (
        <Alert severity="error" onClose={() => setSaveError("")}>
          {saveError}
        </Alert>
      )}

      <div className={styles.profileInfoContainer}>
        <div>
          <p>Имя</p>
          <div>
            <input
              disabled={!editFirstname || savingField !== null}
              value={user.firstname}
              onChange={handleFirstnameChange}
            />
            <IconButton
              size="small"
              disabled={savingField !== null}
              onClick={() => toggleField("firstname")}
            >
              {editFirstname ? (
                <CheckCircleOutlineOutlinedIcon />
              ) : (
                <EditOutlinedIcon />
              )}
            </IconButton>
          </div>
        </div>

        <div>
          <p>Фамилия</p>
          <div>
            <input
              disabled={!editLastname || savingField !== null}
              value={user.lastname}
              onChange={handleLastnameChange}
            />
            <IconButton
              size="small"
              disabled={savingField !== null}
              onClick={() => toggleField("lastname")}
            >
              {editLastname ? (
                <CheckCircleOutlineOutlinedIcon />
              ) : (
                <EditOutlinedIcon />
              )}
            </IconButton>
          </div>
        </div>

        <div>
          <p>Телефон</p>
          <div>
            <input
              disabled={!editPhone || savingField !== null}
              type="tel"
              value={user.phone}
              onChange={handlePhoneChange}
            />
            <IconButton
              size="small"
              disabled={savingField !== null}
              onClick={() => toggleField("phone")}
            >
              {editPhone ? (
                <CheckCircleOutlineOutlinedIcon />
              ) : (
                <EditOutlinedIcon />
              )}
            </IconButton>
          </div>
        </div>

        <div>
          <p>Адрес электронной почты</p>
          <div>
            <input
              disabled={!editEmail || savingField !== null}
              value={user.email}
              type="email"
              onChange={handleEmailChange}
            />
            <IconButton
              size="small"
              disabled={savingField !== null}
              onClick={() => toggleField("email")}
            >
              {editEmail ? (
                <CheckCircleOutlineOutlinedIcon />
              ) : (
                <EditOutlinedIcon />
              )}
            </IconButton>
          </div>
        </div>

        <div>
          <p>Текущая роль</p>
          <div>
            <input disabled value={user.currentRole} />
            <IconButton size="small" onClick={() => setEditRole(!editRole)}>
              {editRole ? (
                <CheckCircleOutlineOutlinedIcon />
              ) : (
                <EditOutlinedIcon />
              )}
            </IconButton>
          </div>
        </div>
      </div>

      <div className={styles.logoutButtonContainer}>
        <Button color="error" variant="contained" onClick={handleLogout}>
          Выйти
        </Button>
      </div>

      <RoleChoiceModal editRole={editRole} setEditRole={setEditRole} />
    </div>
  );
};

export default ProfileBar;
