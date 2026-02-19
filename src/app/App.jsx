import React from "react";
import AppRoutes from "@/routes/AppRoutes";
import { AuthProvider } from "@/features/auth/context/AuthContext";

const App = () => {
  return (
    <AuthProvider> 
      <AppRoutes /> 
    </AuthProvider>
  );
};

export default App;
