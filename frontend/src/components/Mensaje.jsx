export default function Mensaje({ tipo = "info", children }) {
  return (
    <p
      className={`mensaje mensaje--${tipo}`}
      role={tipo === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}
