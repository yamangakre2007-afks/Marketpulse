import { useState } from "react";

import { useAuth } from "../../context/AuthContext";

import Login from "../../pages/Login";
import Register from "../../pages/Register";


export default function ProtectedRoute({ children }) {
  const { isAuthenticated, clearError } = useAuth();

  const [page, setPage] = useState("login");

  const [successMessage, setSuccessMessage] =
    useState("");


  function switchPage(nextPage) {
    clearError();
    setSuccessMessage("");
    setPage(nextPage);
  }


  if (isAuthenticated) {
    return children;
  }


  if (page === "register") {
    return (
      <Register
        onSwitch={() => switchPage("login")}
        onRegistered={() => {
          clearError();

          setSuccessMessage(
            "Account created successfully. Please sign in."
          );

          setPage("login");
        }}
      />
    );
  }


  return (
    <Login
      onSwitch={() => switchPage("register")}
      successMessage={successMessage}
    />
  );
}