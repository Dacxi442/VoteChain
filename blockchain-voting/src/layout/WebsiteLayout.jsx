import { Outlet } from "react-router-dom";
import Navbar from "../components/website/navbar/Navbar";
import Footer from "../components/website/footer/Footer";

const WebsiteLayout = () => {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />
      <main style={{ flex: 1, overflowY: "auto" }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default WebsiteLayout;
