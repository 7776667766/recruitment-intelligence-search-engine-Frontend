import useUIStore from "../store/useUIStore";

const statusStyles = {
  error: {
    bg: "bg-red-100",
    border: "border-red-400",
    text: "text-red-700",
    label: "Error",
  },
  success: {
    bg: "bg-green-100",
    border: "border-green-400",
    text: "text-green-700",
    label: "Success",
  },
  warning: {
    bg: "bg-yellow-100",
    border: "border-yellow-400",
    text: "text-yellow-700",
    label: "Warning",
  },
};

export default function StatusMessage() {
  const { error, success, warning, clearError, clearSuccess, clearWarning } = useUIStore();

  const getMessage = () => {
    if (error) return { type: "error", msg: error, onClose: clearError };
    if (success) return { type: "success", msg: success, onClose: clearSuccess };
    if (warning) return { type: "warning", msg: warning, onClose: clearWarning };
    return null;
  };

  const status = getMessage();
  if (!status) return null;

  const { type, msg, onClose } = status;
  const styles = statusStyles[type];

  return (
    <div className={`m-4 px-4 py-3 rounded relative border ${styles.bg} ${styles.border} ${styles.text}`}>
      <strong className="font-bold">{styles.label}: </strong>
      <span className="block sm:inline">{msg}</span>
      <button onClick={onClose} className={`absolute top-0 right-0 mt-2 mr-4 font-bold ${styles.text}`}>
        ✕
      </button>
    </div>
  );
}
