import { useContext } from "react";
import { ToastContext } from "../context/toastContext";

// const toast = useToast();  toast("Request submitted", "RSV-0003 · Pending approval");
export const useToast = () => useContext(ToastContext);
