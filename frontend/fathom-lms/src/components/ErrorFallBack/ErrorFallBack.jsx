import styles from "./ErrorFallBack.module.css";

export default function ErrorFallBack({ error, resetErrorBoundary }) {
  return (
    <div className={styles.mainContainer} role="alert">
      <h3>Something went wrong:</h3>
      <pre>{error?.message ?? String(error)}</pre>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  );
}
