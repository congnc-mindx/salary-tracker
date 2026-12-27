export default function HubView({ page, children }) {
  return (
    <div className="hub-view min-w-0" data-screen={page}>
      {children}
    </div>
  );
}
