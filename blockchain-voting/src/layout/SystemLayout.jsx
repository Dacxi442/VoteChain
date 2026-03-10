import { Outlet } from "react-router-dom";
import SystemNavbar from "../components/system/navbar/SystemNavbar";

const SystemLayout = () => {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <SystemNavbar />
      <main style={{ flex: 1, overflowY: "auto" }}>
        <Outlet />
      </main>
    </div>
  );
};

export default SystemLayout;


// import { Outlet } from 'react-router-dom';
// import SystemNavbar from "../components/system/navbar/SystemNavbar";

// const SystemLayout = () => {
//   return (
//     <div className="main-wrapper">
//       <SystemNavbar />
//       <main className="main-content p-4">
//         <Outlet />
//       </main>
//     </div>
//   );
// };

// export default SystemLayout;
// MainLayout.jsx
// import { Outlet } from 'react-router-dom';
// import SystemNavbar from "../components/system/navbar/SystemNavbar";

// const MainLayout = () => {
//   return (
//     <div className="main-wrapper">
//       <SystemNavbar />
//       <main className="main-content p-4">
//         {/* Optional header */}
//         <div className="content-header mb-4">
//           <h1>Page Title</h1>
//         </div>
//         <Outlet />
//       </main>
//     </div>
//   );
// };

// export default MainLayout;